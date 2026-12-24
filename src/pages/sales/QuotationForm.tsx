import { css } from '../../lib/css';
import type { FieldEvent } from '../../logic/types';
import { S } from './qt-styles';

export interface QuotationFormVals {
  qfTitle: string;
  qfSubtitle: string;
  /** Edit of an existing draft/rejected quotation: customer stays, one Save button. */
  qfEditing: boolean;
  qfBusy: boolean;
  gotoQtBack: () => void;
  qfDraft: () => void;
  qfSubmit: () => void;
  qfCustomer: string;
  onQfCustomer: (e: FieldEvent) => void;
  customerOptions: { value: string; label: string }[];
  qfDate: string;
  onQfDate: (e: FieldEvent) => void;
  qfValidUntil: string;
  onQfValidUntil: (e: FieldEvent) => void;
  qfValidHint: string;
  qfValidStyle: string;
  branchLabel: string;
  qfPic: string;
  qfTerm: string;
  qfRows: {
    itemCode: string;
    qty: string;
    price: string;
    disc: string;
    subtotal: string;
    stockText: string;
    qtyStyle: string;
    priceStyle: string;
    discStyle: string;
    itemStyle: string;
    onItem: (e: FieldEvent) => void;
    onQty: (e: FieldEvent) => void;
    onPrice: (e: FieldEvent) => void;
    onDisc: (e: FieldEvent) => void;
    onRemove: () => void;
  }[];
  itemOptions: { value: string; label: string }[];
  addQfLine: () => void;
  qfTerms: string;
  onQfTerms: (e: FieldEvent) => void;
  qfNote: string;
  onQfNote: (e: FieldEvent) => void;
  qfSubFmt: string;
  qfPpnFmt: string;
  qfTotalFmt: string;
}

export function QuotationForm({ v }: { v: QuotationFormVals }) {
  return (
    <div>
      <button onClick={v.gotoQtBack} style={S.back}>
        ← Kembali
      </button>
      <div style={S.head}>
        <div>
          <h1 style={S.h1}>{v.qfTitle}</h1>
          <p style={S.sub}>{v.qfSubtitle}</p>
        </div>
        <div className="form-actions" style={{ display: 'flex', gap: 10 }}>
          {v.qfEditing ? (
            <button onClick={v.qfDraft} disabled={v.qfBusy} style={S.primary}>
              Simpan Perubahan
            </button>
          ) : (
            <>
              <button onClick={v.qfDraft} disabled={v.qfBusy} style={S.secondary}>
                Simpan Draft
              </button>
              <button onClick={v.qfSubmit} disabled={v.qfBusy} style={S.primary}>
                Submit ke SPV
              </button>
            </>
          )}
        </div>
      </div>

      <div style={{ ...S.card, padding: '20px 24px', marginBottom: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'var(--cols-4, 2fr 1fr 1fr 1fr)', gap: 16 }}>
          <div>
            <label htmlFor="qf-customer" style={S.label}>
              Customer <span style={S.req}>*</span>
            </label>
            {v.qfEditing ? (
              <div style={S.readonly}>{v.customerOptions.find((o) => o.value === v.qfCustomer)?.label ?? v.qfCustomer}</div>
            ) : (
              <select id="qf-customer" value={v.qfCustomer} onChange={v.onQfCustomer} style={{ ...S.field, cursor: 'pointer' }}>
                {v.customerOptions.map((o, i) => (
                  <option key={i} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            )}
            <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 4 }}>Customer baru didaftarkan dulu di Master Data.</div>
          </div>
          <div>
            <label htmlFor="qf-date" style={S.label}>
              Tanggal <span style={S.req}>*</span>
            </label>
            <input id="qf-date" type="date" value={v.qfDate} onChange={v.onQfDate} style={S.field} />
          </div>
          <div>
            <label htmlFor="qf-valid" style={S.label}>
              Berlaku s/d <span style={S.req}>*</span>
            </label>
            <input id="qf-valid" type="date" value={v.qfValidUntil} onChange={v.onQfValidUntil} style={{ ...S.field, ...css(v.qfValidStyle) }} />
            <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 4 }}>{v.qfValidHint}</div>
          </div>
          <div>
            <span style={S.label}>Branch · PIC · Termin</span>
            <div style={S.readonly}>
              {v.branchLabel} · {v.qfPic} · {v.qfTerm}
            </div>
          </div>
        </div>
      </div>

      <div style={{ ...S.card, overflow: 'hidden', marginBottom: 16 }}>
        <table className="line-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#F8FAFC' }}>
              <th style={{ ...S.th('left', '10px 20px'), width: '36%' }}>
                Item <span style={S.req}>*</span>
              </th>
              <th style={{ ...S.th('right', '10px 12px'), width: '12%' }}>
                Qty <span style={S.req}>*</span>
              </th>
              <th style={{ ...S.th('right', '10px 12px'), width: '18%' }}>Harga Jual</th>
              <th style={{ ...S.th('right', '10px 12px'), width: '11%' }}>Disc %</th>
              <th style={{ ...S.th('right', '10px 12px'), width: '18%' }}>Subtotal</th>
              <th style={{ width: 48 }} />
            </tr>
          </thead>
          <tbody>
            {v.qfRows.map((r, i) => (
              <tr key={i} style={{ borderTop: '1px solid #F1F5F9' }}>
                <td data-label="Item" style={{ padding: '8px 20px' }}>
                  <select value={r.itemCode} onChange={r.onItem} aria-label={`Item baris ${i + 1}`} style={{ ...S.field, padding: '8px 10px', borderRadius: 6, cursor: 'pointer', ...css(r.itemStyle) }}>
                    <option value="">Pilih item...</option>
                    {v.itemOptions.map((o, j) => (
                      <option key={j} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                  <div style={{ ...S.mono, fontSize: 12, color: '#94A3B8', marginTop: 4 }}>{r.stockText}</div>
                </td>
                <td data-label="Qty" style={{ padding: '8px 12px', verticalAlign: 'top' }}>
                  <input type="number" value={r.qty} onChange={r.onQty} aria-label={`Qty baris ${i + 1}`} style={css(r.qtyStyle)} />
                </td>
                <td data-label="Harga Jual" style={{ padding: '8px 12px', verticalAlign: 'top' }}>
                  <input type="number" value={r.price} onChange={r.onPrice} aria-label={`Harga baris ${i + 1}`} style={css(r.priceStyle)} />
                </td>
                <td data-label="Disc %" style={{ padding: '8px 12px', verticalAlign: 'top' }}>
                  <input type="number" value={r.disc} onChange={r.onDisc} aria-label={`Diskon baris ${i + 1}`} style={css(r.discStyle)} />
                </td>
                <td data-label="Subtotal" style={{ padding: '8px 12px', textAlign: 'right', verticalAlign: 'top', ...S.mono, fontSize: 13, fontWeight: 500 }}>
                  {r.subtotal}
                </td>
                <td data-label="" style={{ padding: '8px 12px', textAlign: 'center', verticalAlign: 'top' }}>
                  <button onClick={r.onRemove} aria-label={`Hapus baris ${i + 1}`} title="Hapus baris" style={{ background: 'none', border: 'none', color: '#94A3B8', fontSize: 18, cursor: 'pointer', lineHeight: '1', padding: '2px 6px' }}>
                    ×
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ padding: '12px 20px', borderTop: '1px solid #EEF2F6' }}>
          <button onClick={v.addQfLine} style={{ background: '#EEF2FF', color: '#3B5BF6', border: '1px dashed #C7D2FE', borderRadius: 8, padding: '8px 16px', fontFamily: 'inherit', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            + Tambah Baris
          </button>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '16px 20px', background: '#F8FAFC', borderTop: '1px solid #EEF2F6' }}>
          <Totals sub={v.qfSubFmt} ppn={v.qfPpnFmt} total={v.qfTotalFmt} />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'var(--stack-md, 1.55fr 1fr)', gap: 16 }}>
        <div style={{ ...S.card, padding: '20px 24px' }}>
          <label htmlFor="qf-terms" style={S.label}>
            Syarat &amp; Ketentuan <span style={{ fontWeight: 400, color: '#94A3B8' }}>(tercetak di penawaran, satu poin per baris)</span>
          </label>
          <textarea id="qf-terms" value={v.qfTerms} onChange={v.onQfTerms} rows={6} style={{ ...S.field, resize: 'vertical', lineHeight: 1.5 }} />
        </div>
        <div style={{ ...S.card, padding: '20px 24px' }}>
          <label htmlFor="qf-note" style={S.label}>
            Catatan internal
          </label>
          <textarea id="qf-note" value={v.qfNote} onChange={v.onQfNote} rows={6} placeholder="Tidak tercetak di penawaran" style={{ ...S.field, resize: 'vertical', lineHeight: 1.5 }} />
        </div>
      </div>
    </div>
  );
}

export function Totals({ sub, ppn, total, label = 'Total Penawaran' }: { sub: string; ppn: string; total: string; label?: string }) {
  return (
    <div style={{ width: 280, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#475569' }}>
        <span>Subtotal</span>
        <span style={{ ...S.mono, fontWeight: 500 }}>{sub}</span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#475569' }}>
        <span>PPN 11%</span>
        <span style={{ ...S.mono, fontWeight: 500 }}>{ppn}</span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, borderTop: '1px solid #E2E8F0' }}>
        <span style={{ fontSize: 14, fontWeight: 600 }}>{label}</span>
        <span style={{ ...S.mono, fontSize: 16, fontWeight: 600, color: '#3B5BF6' }}>{total}</span>
      </div>
    </div>
  );
}
