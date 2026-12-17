import { describe, expect, it } from 'vitest';
import {
  allowsReturnLines,
  balanceEffect,
  creditableTargets,
  creditNotePayload,
  creditNoteToForm,
  newCreditNoteForm,
  typeLabel,
  validateCreditNote,
  type CreditNote,
  type CreditNoteForm,
} from './credit-notes';

const form = (p: Partial<CreditNoteForm> = {}): CreditNoteForm => ({ ...newCreditNoteForm('2026-10-02'), ref: 'INV-2026-0001', amount: '1500000', ...p });

describe('credit note form', () => {
  it('validates reference, reason, amount against the remaining balance', () => {
    expect(validateCreditNote(form(), '9400550.00')).toEqual({});
    expect(validateCreditNote(form({ ref: '', reason: 'Diskon', amount: '0' }), null)).toEqual({
      ref: 'Pilih invoice',
      reason: 'Pilih alasan',
      amount: 'Jumlah koreksi harus lebih dari 0',
    });
    expect(validateCreditNote(form({ type: 'AP', ref: '' }), null).ref).toBe('Pilih account payable');
    expect(validateCreditNote(form({ amount: '9400550.01' }), '9400550.00')).toEqual({ amount: 'Jumlah koreksi melebihi sisa tagihan Rp 9400550.00' });
    // Unknown balance: the server is the one to check.
    expect(validateCreditNote(form({ amount: '99999999999' }), null)).toEqual({});
  });

  it('allows return lines only for AR "Retur Barang" and checks their qty', () => {
    expect(allowsReturnLines({ type: 'AR', reason: 'Retur Barang' })).toBe(true);
    expect(allowsReturnLines({ type: 'AR', reason: 'Kesalahan Qty' })).toBe(false);
    expect(allowsReturnLines({ type: 'AP', reason: 'Retur Barang' })).toBe(false);
    expect(validateCreditNote(form({ returns: { A: '-1', B: '', C: '2' } }), null)).toEqual({ 'returns.A': 'Qty retur harus lebih dari 0' });
  });

  it('builds the body: blank and zero returns dropped, no lines for other reasons', () => {
    expect(creditNotePayload(form({ note: '  cacat  ', returns: { A: '1', B: '', C: '0' } }), 2)).toEqual({
      type: 'AR',
      ref: 'INV-2026-0001',
      reason: 'Retur Barang',
      amount: '1500000.00',
      date: '2026-10-02',
      note: 'cacat',
      lines: [{ itemCode: 'A', qty: '1' }],
      version: 2,
    });
    expect(creditNotePayload(form({ reason: 'Kesalahan Harga', returns: { A: '1' } }))).not.toHaveProperty('lines');
  });

  it('shows the balance before/after for drafts and posted notes', () => {
    expect(balanceEffect({ status: 'draft', amount: '1500000.00' }, '9400550.00')).toEqual([
      { label: 'Sisa Sebelum NK', value: '9400550.00' },
      { label: 'Sisa Setelah NK', value: '7900550.00' },
    ]);
    expect(balanceEffect({ status: 'draft', amount: '9500000.00' }, '9400550.00')[1].value).toBe('0.00');
    // Posted: no reconstructed "before" balance, since later payments would distort it.
    expect(balanceEffect({ status: 'posted', amount: '10489500.00' }, '9400550.00')).toEqual([
      { label: 'Nilai Nota Kredit', value: '10489500.00' },
      { label: 'Sisa Tagihan Saat Ini', value: '9400550.00' },
    ]);
  });

  it('offers only approved documents with a balance left', () => {
    const t = (code: string, remaining: string, approvalStatus = 'approved') => ({ code, party: 'x', branch: 'JKT', total: '10.00', remaining, approvalStatus });
    expect(creditableTargets([t('A', '5.00'), t('B', '0.00'), t('C', '5.00', 'waiting_spv')]).map((x) => x.code)).toEqual(['A']);
  });

  it('round-trips a note into the form and labels types', () => {
    const cn = { type: 'AR', ref: 'INV-1', reason: 'Retur Barang', amount: '10489500.00', date: '2026-06-20', note: 'x', lines: [{ itemCode: 'BB', itemName: 'b', qty: '1.0000', unitCost: '1' }] } as CreditNote;
    expect(creditNoteToForm(cn)).toEqual({ type: 'AR', ref: 'INV-1', reason: 'Retur Barang', amount: '10489500', date: '2026-06-20', note: 'x', returns: { BB: '1' } });
    expect(typeLabel('AR')).toBe('Piutang');
    expect(typeLabel('AP', true)).toBe('Nota Kredit Pembelian (Utang)');
  });
});
