import { useState, type CSSProperties } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import { useFeedback } from '../../../app/feedback';
import { formatRupiah, localDateOf } from '../../../shared/domain';
import { BTN_PRIMARY, BTN_SECONDARY, CARD, INPUT, invalid, LABEL, MONO } from '../../../shared/ui/controls';
import { ErrorBanner } from '../../../shared/ui/ErrorBanner';
import { FieldError } from '../../../shared/ui/FieldError';
import { useSubmit } from '../../../shared/ui/use-submit';
import { useAccounts, useActiveItems } from '../../master-data';
import {
  blankGlLine,
  blankStockLine,
  glTotals,
  stockLineValue,
  stockTotal,
  type OpeningGlForm,
  type OpeningGlLine,
  type OpeningStockForm,
  type OpeningStockLine,
  type OpeningStockResult,
  validateOpeningGl,
  validateOpeningStock,
} from '../domain/opening-balances';
import { BRANCH_OPTIONS } from '../domain/users';
import { Icon } from '../../../shared/ui/Icon';

/** Every key a go-live import moves: stock, movements, items' cost, journals and reports. */
const OPENING_EFFECTS = [['stock'], ['stock-movements'], ['items'], ['journals'], ['reports'], ['dashboard']] as const;

const CELL: CSSProperties = { ...INPUT, padding: '8px 8px', fontSize: 13 };
const NUM_CELL: CSSProperties = {
  ...CELL,
  textAlign: 'right',
  fontFamily: MONO,
};
const TH: CSSProperties = {
  textAlign: 'left',
  padding: '8px 8px',
  fontSize: 11,
  fontWeight: 600,
  color: '#64748B',
};
const tab = (on: boolean): CSSProperties => ({
  border: 'none',
  fontFamily: 'inherit',
  fontSize: 13,
  fontWeight: 600,
  padding: '8px 16px',
  borderRadius: 8,
  cursor: 'pointer',
  background: on ? '#3B5BF6' : 'transparent',
  color: on ? '#fff' : '#64748B',
});

/** Go-live opening balances (Admin): stock per item/warehouse and the GL per branch. */
export function OpeningBalancePage() {
  const [kind, setKind] = useState<'stock' | 'gl'>('stock');
  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 16,
          marginBottom: 16,
        }}
      >
        <div>
          <h1
            style={{
              margin: 0,
              fontSize: 24,
              fontWeight: 600,
            }}
          >
            Saldo Awal (Go-live)
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: '#64748B' }}>
            Impor sekali saat mulai memakai sistem · langsung diposting tanpa approval · tidak bisa dibatalkan dari layar ini
          </p>
        </div>
        <div
          style={{
            display: 'flex',
            gap: 4,
            background: '#fff',
            border: '1px solid #E2E8F0',
            borderRadius: 8,
            padding: 4,
            maxWidth: '100%',
            overflowX: 'auto',
          }}
        >
          <button style={tab(kind === 'stock')} onClick={() => setKind('stock')}>
            Stok
          </button>
          <button style={tab(kind === 'gl')} onClick={() => setKind('gl')}>
            Buku Besar
          </button>
        </div>
      </div>
      <div
        style={{
          background: '#FFFBEB',
          border: '1px solid #FDE68A',
          borderRadius: 10,
          padding: '10px 16px',
          marginBottom: 16,
          fontSize: 13,
          color: '#92400E',
          lineHeight: 1.5,
        }}
      >
        Urutan disarankan: impor <b>stok</b> dulu (jurnal Persediaan / Saldo Awal Ekuitas dibuat otomatis per cabang), lalu <b>buku besar</b> untuk akun lain. Jangan masukkan akun
        Persediaan lagi di saldo awal buku besar, nanti tercatat dua kali. Tanggal harus berada di periode yang masih terbuka.
      </div>
      {kind === 'stock' ? <StockOpening /> : <GlOpening />}
    </div>
  );
}

function useConfirm() {
  const { logic } = useApp();
  return (title: string, lines: string[], onConfirm: () => void) =>
    logic.setState({
      modal: {
        icon: '⚠',
        tone: 'primary',
        title,
        intro: 'Saldo awal langsung diposting ke stok dan buku besar. Pastikan data sudah benar:',
        lines: lines.map((text) => ({ text })),
        confirmLabel: 'Posting',
        onConfirm: () => {
          logic.closeModal();
          onConfirm();
        },
      },
    });
}

function StockOpening() {
  const { services } = useApp();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const confirm = useConfirm();
  const items = useActiveItems();
  const warehouses = useQuery({
    queryKey: ['warehouses'],
    queryFn: () => services.inventory.warehouses(),
    staleTime: 30 * 60_000,
  });
  const firstWh = warehouses.data?.[0]?.code ?? '';
  const [form, setForm] = useState<OpeningStockForm>(() => ({
    date: localDateOf(new Date()),
    lines: [blankStockLine(), blankStockLine()],
  }));
  const [result, setResult] = useState<OpeningStockResult | null>(null);
  const save = useSubmit((f: OpeningStockForm) => services.opening.importStock(f), {
    feedback,
    values: form,
    onSuccess: (r) => {
      for (const key of OPENING_EFFECTS) void qc.invalidateQueries({ queryKey: key });
      setResult(r);
      setForm({ date: form.date, lines: [blankStockLine(firstWh)] });
      feedback.toast('Saldo awal stok diposting: ' + r.documents.length + ' dokumen, jurnal ' + r.journals.join(', '), 'success');
    },
  });
  const err = save.errors;
  const lines = form.lines.map((l) => (l.warehouse || !firstWh ? l : { ...l, warehouse: firstWh }));
  const view: OpeningStockForm = { ...form, lines };
  const setLine = (i: number, patch: Partial<OpeningStockLine>) =>
    setForm({
      ...view,
      lines: lines.map((l, j) => (j === i ? { ...l, ...patch } : l)),
    });
  const pickItem = (i: number, code: string) => {
    const it = items.data?.find((x) => x.code === code);
    // Default the cost to the item's current average (usually 0 before go-live).
    setLine(i, {
      itemCode: code,
      unitCost: lines[i].unitCost || (it && it.avgCost !== '0' && it.avgCost !== '0.00' ? it.avgCost : ''),
    });
  };
  const filled = lines.filter((l) => l.itemCode).length;

  return (
    <>
      <ErrorBanner error={save.banner ?? warehouses.error ?? items.error} onClose={save.clearBanner} />
      {result && (
        <div
          style={{
            ...CARD,
            borderColor: '#BBF7D0',
            background: '#F0FDF4',
            fontSize: 13,
            color: '#166534',
          }}
        >
          <Icon name="check" size={14} stroke={2} style={{ display: 'inline-block', verticalAlign: '-2px', marginRight: 6 }} />Diposting · dokumen {result.documents.join(', ')} · jurnal {result.journals.join(', ') || '—'}
        </div>
      )}
      <div style={CARD}>
        <div
          style={{
            display: 'flex',
            gap: 16,
            alignItems: 'flex-end',
            marginBottom: 16,
          }}
        >
          <label style={{ width: 200 }}>
            <span style={LABEL}>Tanggal Saldo Awal</span>
            <input type="date" value={form.date} onChange={(e) => setForm({ ...view, date: e.target.value })} style={invalid(INPUT, !!err.date)} />
            <FieldError msg={err.date} />
          </label>
          <div style={{ flex: 1 }} />
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 12, color: '#64748B' }}>Total nilai persediaan</div>
            <div style={{ fontFamily: MONO, fontSize: 18, fontWeight: 600 }}>{formatRupiah(stockTotal(view).toString())}</div>
          </div>
        </div>
        <table className="line-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#F8FAFC' }}>
              <th style={TH}>Item</th>
              <th style={{ ...TH, width: 190 }}>Gudang</th>
              <th style={{ ...TH, width: 110, textAlign: 'right' }}>Qty</th>
              <th style={{ ...TH, width: 170, textAlign: 'right' }}>HPP / Unit</th>
              <th style={{ ...TH, width: 160, textAlign: 'right' }}>Nilai</th>
              <th style={{ ...TH, width: 36 }} />
            </tr>
          </thead>
          <tbody>
            {lines.map((l, i) => (
              <tr key={i} style={{ borderTop: '1px solid #F1F5F9' }}>
                <td data-label="Item" style={{ padding: 6 }}>
                  <select value={l.itemCode} onChange={(e) => pickItem(i, e.target.value)} style={invalid(CELL, !!err[`lines[${i}].itemCode`])}>
                    <option value="">Pilih item…</option>
                    {(items.data ?? []).map((it) => (
                      <option key={it.code} value={it.code}>
                        {it.code} · {it.name}
                      </option>
                    ))}
                  </select>
                  <FieldError msg={err[`lines[${i}].itemCode`]} />
                </td>
                <td data-label="Gudang" style={{ padding: 6 }}>
                  <select value={l.warehouse} onChange={(e) => setLine(i, { warehouse: e.target.value })} style={invalid(CELL, !!err[`lines[${i}].warehouse`])}>
                    {(warehouses.data ?? []).map((w) => (
                      <option key={w.code} value={w.code}>
                        {w.name}
                      </option>
                    ))}
                  </select>
                  <FieldError msg={err[`lines[${i}].warehouse`]} />
                </td>
                <td data-label="Qty" style={{ padding: 6 }}>
                  <input inputMode="decimal" value={l.qty} onChange={(e) => setLine(i, { qty: e.target.value })} style={invalid(NUM_CELL, !!err[`lines[${i}].qty`])} />
                  <FieldError msg={err[`lines[${i}].qty`]} />
                </td>
                <td data-label="HPP / Unit" style={{ padding: 6 }}>
                  <input
                    inputMode="decimal"
                    value={l.unitCost}
                    onChange={(e) => setLine(i, { unitCost: e.target.value })}
                    style={invalid(NUM_CELL, !!err[`lines[${i}].unitCost`])}
                  />
                  <FieldError msg={err[`lines[${i}].unitCost`]} />
                </td>
                <td data-label="Nilai"
                  style={{
                    padding: '6px 8px',
                    textAlign: 'right',
                    fontFamily: MONO,
                    fontSize: 13,
                  }}
                >
                  {formatRupiah(stockLineValue(l).toString())}
                </td>
                <td data-label="" style={{ padding: 6, textAlign: 'center' }}>
                  {lines.length > 1 && (
                    <button
                      aria-label="Hapus baris"
                      onClick={() =>
                        setForm({
                          ...view,
                          lines: lines.filter((_, j) => j !== i),
                        })
                      }
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#94A3B8',
                        cursor: 'pointer',
                        fontSize: 15,
                      }}
                    >
                      <Icon name="x" size={14} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <FieldError msg={err.lines} />
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: 12,
          }}
        >
          <button onClick={() => setForm({ ...view, lines: [...lines, blankStockLine(firstWh)] })} style={BTN_SECONDARY}>
            + Tambah Baris
          </button>
          <button
            disabled={save.busy}
            onClick={() =>
              // Invalid input shows its field errors straight away; only a valid form asks to confirm.
              Object.keys(validateOpeningStock(view)).length
                ? void save.run(view)
                : confirm('Posting saldo awal stok?', [filled + ' baris item per ' + form.date, 'Total ' + formatRupiah(stockTotal(view).toString())], () => {
                    // The form shown (with defaulted warehouses) is what gets posted.
                    setForm(view);
                    void save.run(view);
                  })
            }
            style={{ ...BTN_PRIMARY, opacity: save.busy ? 0.6 : 1 }}
          >
            Posting Saldo Awal Stok
          </button>
        </div>
      </div>
    </>
  );
}

function GlOpening() {
  const { logic, services } = useApp();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const confirm = useConfirm();
  const accounts = useAccounts();
  const [form, setForm] = useState<OpeningGlForm>(() => ({
    date: localDateOf(new Date()),
    branch: '',
    description: '',
    lines: [blankGlLine(), blankGlLine()],
  }));
  const [posted, setPosted] = useState<string | null>(null);
  const save = useSubmit(() => services.opening.importGl(form), {
    feedback,
    values: form,
    onSuccess: (j) => {
      for (const key of OPENING_EFFECTS) void qc.invalidateQueries({ queryKey: key });
      setPosted(j.code);
      setForm({
        ...form,
        description: '',
        lines: [blankGlLine(), blankGlLine()],
      });
      feedback.toast('Saldo awal buku besar diposting: ' + j.code, 'success');
    },
  });
  const err = save.errors;
  const t = glTotals(form);
  const setLine = (i: number, patch: Partial<OpeningGlLine>) =>
    setForm({
      ...form,
      lines: form.lines.map((l, j) => (j === i ? { ...l, ...patch } : l)),
    });
  const active = (accounts.data ?? []).filter((a) => a.isActive);

  return (
    <>
      <ErrorBanner error={save.banner ?? accounts.error} onClose={save.clearBanner} />
      {posted && (
        <div
          style={{
            ...CARD,
            borderColor: '#BBF7D0',
            background: '#F0FDF4',
            fontSize: 13,
            color: '#166534',
            display: 'flex',
            gap: 10,
            alignItems: 'center',
          }}
        >
          <Icon name="check" size={14} stroke={2} style={{ display: 'inline-block', verticalAlign: '-2px', marginRight: 6 }} />Jurnal saldo awal {posted} diposting.
          <button
            onClick={() => logic.navigate('jurnal_detail', { jeSelected: posted })}
            style={{
              background: 'none',
              border: 'none',
              color: '#3B5BF6',
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: 'inherit',
              fontSize: 13,
            }}
          >
            Lihat jurnal →
          </button>
        </div>
      )}
      <div style={CARD}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'var(--stack-sm, 200px 200px 1fr)',
            gap: 16,
            marginBottom: 16,
          }}
        >
          <label>
            <span style={LABEL}>Tanggal Saldo Awal</span>
            <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} style={invalid(INPUT, !!err.date)} />
            <FieldError msg={err.date} />
          </label>
          <label>
            <span style={LABEL}>Cabang</span>
            <select value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })} style={invalid(INPUT, !!err.branch)}>
              <option value="">Pilih cabang…</option>
              {BRANCH_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <FieldError msg={err.branch} />
          </label>
          <label>
            <span style={LABEL}>Keterangan (opsional)</span>
            <input value={form.description} placeholder="Saldo awal buku besar …" onChange={(e) => setForm({ ...form, description: e.target.value })} style={INPUT} />
          </label>
        </div>
        <table className="line-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#F8FAFC' }}>
              <th style={TH}>Akun</th>
              <th style={{ ...TH, width: 170, textAlign: 'right' }}>Debit</th>
              <th style={{ ...TH, width: 170, textAlign: 'right' }}>Kredit</th>
              <th style={{ ...TH, width: 220 }}>Memo</th>
              <th style={{ ...TH, width: 36 }} />
            </tr>
          </thead>
          <tbody>
            {form.lines.map((l, i) => (
              <tr key={i} style={{ borderTop: '1px solid #F1F5F9' }}>
                <td data-label="Akun" style={{ padding: 6 }}>
                  <select value={l.accountCode} onChange={(e) => setLine(i, { accountCode: e.target.value })} style={invalid(CELL, !!err[`lines[${i}].accountCode`])}>
                    <option value="">Pilih akun…</option>
                    {active.map((a) => (
                      <option key={a.code} value={a.code}>
                        {a.code} · {a.name}
                      </option>
                    ))}
                  </select>
                  <FieldError msg={err[`lines[${i}].accountCode`]} />
                </td>
                <td data-label="Debit" style={{ padding: 6 }}>
                  <input inputMode="decimal" value={l.debit} onChange={(e) => setLine(i, { debit: e.target.value })} style={invalid(NUM_CELL, !!err[`lines[${i}].debit`])} />
                  <FieldError msg={err[`lines[${i}].debit`]} />
                </td>
                <td data-label="Kredit" style={{ padding: 6 }}>
                  <input inputMode="decimal" value={l.credit} onChange={(e) => setLine(i, { credit: e.target.value })} style={invalid(NUM_CELL, !!err[`lines[${i}].credit`])} />
                  <FieldError msg={err[`lines[${i}].credit`]} />
                </td>
                <td data-label="Memo" style={{ padding: 6 }}>
                  <input value={l.memo} onChange={(e) => setLine(i, { memo: e.target.value })} style={CELL} />
                </td>
                <td data-label="" style={{ padding: 6, textAlign: 'center' }}>
                  {form.lines.length > 2 && (
                    <button
                      aria-label="Hapus baris"
                      onClick={() =>
                        setForm({
                          ...form,
                          lines: form.lines.filter((_, j) => j !== i),
                        })
                      }
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#94A3B8',
                        cursor: 'pointer',
                        fontSize: 15,
                      }}
                    >
                      <Icon name="x" size={14} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
            <tr
              style={{
                borderTop: '2px solid #E2E8F0',
                fontFamily: MONO,
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              <td style={{ padding: '10px 8px', fontFamily: 'inherit' }}>Total</td>
              <td style={{ padding: '10px 8px', textAlign: 'right' }}>{formatRupiah(t.debit.toString())}</td>
              <td style={{ padding: '10px 8px', textAlign: 'right' }}>{formatRupiah(t.credit.toString())}</td>
              <td
                colSpan={2}
                style={{
                  padding: '10px 8px',
                  color: t.balanced ? '#16A34A' : '#DC2626',
                }}
              >
                {t.balanced ? 'Seimbang' : 'Selisih ' + formatRupiah((t.diff.isNegative() ? t.diff.neg() : t.diff).toString())}
              </td>
            </tr>
          </tbody>
        </table>
        <FieldError msg={err.lines} />
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: 12,
          }}
        >
          <button onClick={() => setForm({ ...form, lines: [...form.lines, blankGlLine()] })} style={BTN_SECONDARY}>
            + Tambah Baris
          </button>
          <button
            disabled={save.busy}
            onClick={() =>
              Object.keys(validateOpeningGl(form)).length
                ? void save.run()
                : confirm(
                    'Posting saldo awal buku besar?',
                    ['Cabang ' + (form.branch || '—') + ' per ' + form.date, 'Debit ' + formatRupiah(t.debit.toString()) + ' = Kredit ' + formatRupiah(t.credit.toString())],
                    () => void save.run(),
                  )
            }
            style={{ ...BTN_PRIMARY, opacity: save.busy ? 0.6 : 1 }}
          >
            Posting Saldo Awal Buku Besar
          </button>
        </div>
      </div>
    </>
  );
}
