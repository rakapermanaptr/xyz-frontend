import { css } from '../../lib/css';
import type { FieldEvent } from '../../logic/types';
import { S } from './qt-styles';

export interface QuotationListVals {
  branchLabel: string;
  qtCanCreate: boolean;
  gotoQtNew: () => void;
  qtStats: { label: string; value: string; note: string }[];
  qtStatusPills: { label: string; count: number; style: string; countStyle: string; onClick: () => void }[];
  qtQuery: string;
  onQtQuery: (e: FieldEvent) => void;
  qtListRows: {
    code: string;
    rev: string;
    date: string;
    validUntil: string;
    cust: string;
    branch: string;
    total: string;
    statusLabel: string;
    soCode: string;
    rowStyle: string;
    badgeStyle: string;
    onDetail: () => void;
  }[];
  qtListEmpty: boolean;
}

export function QuotationList({ v }: { v: QuotationListVals }) {
  return (
    <div>
      <div style={S.head}>
        <div>
          <h1 style={S.h1}>Quotation</h1>
          <p style={S.sub}>Penawaran harga ke customer sebelum Sales Order · {v.branchLabel}</p>
        </div>
        {v.qtCanCreate && (
          <button onClick={v.gotoQtNew} style={{ ...S.primary, display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 16px' }}>
            <span style={{ fontSize: 16, lineHeight: '1' }}>+</span>
            Buat Quotation
          </button>
        )}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'var(--cols-4, repeat(4,1fr))', gap: 16, marginBottom: 20 }}>
        {v.qtStats.map((s, i) => (
          <div key={i} style={{ ...S.card, padding: '16px 20px' }}>
            <div style={{ fontSize: 13, color: '#64748B', fontWeight: 500 }}>{s.label}</div>
            <div style={{ ...S.mono, fontSize: 18, fontWeight: 600, marginTop: 8, color: '#1E293B', whiteSpace: 'nowrap' }}>{s.value}</div>
            <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 6 }}>{s.note}</div>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 16, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 4, background: '#fff', border: '1px solid #E2E8F0', borderRadius: 8, padding: 4, maxWidth: '100%', overflowX: 'auto' }}>
          {v.qtStatusPills.map((p, i) => (
            <button key={i} onClick={p.onClick} style={css(p.style)}>
              {p.label} <span style={css(p.countStyle)}>{p.count}</span>
            </button>
          ))}
        </div>
        <input
          value={v.qtQuery}
          onChange={v.onQtQuery}
          placeholder="Cari no quotation atau customer..."
          aria-label="Cari quotation"
          style={{ ...S.field, width: 'auto', marginLeft: 'auto', minWidth: 250 }}
        />
      </div>
      <div style={{ ...S.card, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="card-table" style={{ width: '100%', borderCollapse: 'collapse', minWidth: 960 }}>
            <thead>
              <tr style={{ background: '#F8FAFC' }}>
                <th style={S.th('left', '12px 20px')}>No Quotation</th>
                <th style={S.th()}>Tanggal</th>
                <th style={S.th()}>Berlaku s/d</th>
                <th style={S.th()}>Customer</th>
                <th style={S.th()}>Branch</th>
                <th style={S.th('right')}>Total</th>
                <th style={S.th()}>Status</th>
                <th style={S.th('right', '12px 20px')}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {v.qtListRows.map((r, i) => (
                <tr key={i} style={css(r.rowStyle)}>
                  <td data-label="No Quotation" style={{ padding: '12px 20px', ...S.mono, fontSize: 13, color: '#3B5BF6', fontWeight: 500, whiteSpace: 'nowrap' }}>
                    {r.code}
                    {r.rev && <span style={{ marginLeft: 6, fontSize: 11, color: '#64748B' }}>{r.rev}</span>}
                  </td>
                  <td data-label="Tanggal" style={{ padding: '12px 12px', fontSize: 13, color: '#64748B', whiteSpace: 'nowrap' }}>{r.date}</td>
                  <td data-label="Berlaku s/d" style={{ padding: '12px 12px', fontSize: 13, color: '#64748B', whiteSpace: 'nowrap' }}>{r.validUntil}</td>
                  <td data-label="Customer" style={{ padding: '12px 12px', fontSize: 13, fontWeight: 500 }}>{r.cust}</td>
                  <td data-label="Branch" style={{ padding: '12px 12px', fontSize: 13, color: '#64748B' }}>{r.branch}</td>
                  <td data-label="Total" style={{ padding: '12px 12px', textAlign: 'right', ...S.mono, fontSize: 13, fontWeight: 500 }}>{r.total}</td>
                  <td data-label="Status" style={{ padding: '12px 12px' }}>
                    <span style={css(r.badgeStyle)}>{r.statusLabel}</span>
                    {r.soCode && <div style={{ ...S.mono, fontSize: 11, color: '#64748B', marginTop: 4 }}>{r.soCode}</div>}
                  </td>
                  <td data-label="Aksi" style={{ padding: '8px 20px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <button onClick={r.onDetail} style={{ ...S.link, color: '#64748B' }}>
                      Detail
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {v.qtListEmpty && (
          <div style={{ padding: 48, textAlign: 'center', color: '#94A3B8' }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#64748B' }}>Tidak ada Quotation yang cocok</div>
            <div style={{ fontSize: 13, marginTop: 4 }}>Coba ubah filter status, kata kunci, atau branch.</div>
          </div>
        )}
      </div>
    </div>
  );
}
