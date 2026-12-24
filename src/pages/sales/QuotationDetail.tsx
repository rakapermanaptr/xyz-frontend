import type { ReactNode } from 'react';
import { css } from '../../lib/css';
import { Glyph } from '../../shared/ui/Icon';
import { Totals } from './QuotationForm';
import { notice, S } from './qt-styles';

export interface QuotationDetailVals {
  qtD: {
    code: string;
    revLabel: string;
    statusLabel: string;
    badgeStyle: string;
    cust: string;
    date: string;
    actions: ReactNode;
    notices: { tone: 'warn' | 'danger' | 'info'; text: string; linkLabel?: string; onLink?: () => void }[];
    rejection: ReactNode;
    steps: { label: string; icon: string; hasConnector: boolean; wrapStyle: string; circleStyle: string; labelStyle: string; connectorStyle: string }[];
    fields: { label: string; value: string; onClick?: () => void }[];
    lines: { name: string; code: string; qty: string; price: string; disc: string; subtotal: string; stock: string }[];
    subFmt: string;
    ppnFmt: string;
    totalFmt: string;
    terms: string[];
    note: string;
    revisions: { label: string; meta: string; current: boolean; onOpen: () => void }[];
    log: { dotStyle: string; lineStyle: string; title: string; who: string; when: string }[];
  } | null;
  gotoQtList: () => void;
}

export function QuotationDetail({ v }: { v: QuotationDetailVals }) {
  const d = v.qtD;
  if (!d) return null;
  return (
    <div>
      <button onClick={v.gotoQtList} style={S.back}>
        ← Kembali ke daftar
      </button>
      <div style={S.head}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <h1 style={{ ...S.h1, ...S.mono, whiteSpace: 'nowrap' }}>{d.code}</h1>
            {d.revLabel && <span style={{ ...S.mono, fontSize: 13, fontWeight: 600, color: '#475569', background: '#F1F5F9', borderRadius: 6, padding: '3px 8px' }}>{d.revLabel}</span>}
            <span style={css(d.badgeStyle)}>{d.statusLabel}</span>
          </div>
          <p style={S.sub}>
            {d.cust} · {d.date}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'flex-end' }}>{d.actions}</div>
      </div>

      {d.notices.map((n, i) => (
        <div key={i} role={n.tone === 'info' ? 'status' : 'alert'} style={notice(n.tone)}>
          {n.text}
          {n.onLink && (
            <button onClick={n.onLink} style={{ ...S.link, color: 'inherit', textDecoration: 'underline', padding: '0 4px' }}>
              {n.linkLabel}
            </button>
          )}
        </div>
      ))}
      {d.rejection}

      <div style={{ ...S.card, padding: '24px 28px', marginBottom: 16 }}>
        <div className="stepper" style={{ display: 'flex', alignItems: 'center' }}>
          {d.steps.map((st, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', ...css(st.wrapStyle) }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={css(st.circleStyle)}>
                  <Glyph ch={st.icon} />
                </span>
                <span style={css(st.labelStyle)}>{st.label}</span>
              </div>
              {st.hasConnector && <div className="stepper-line" style={css(st.connectorStyle)} />}
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'var(--stack-md, 1.55fr 1fr)', gap: 16, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
          <div style={{ ...S.card, padding: '20px 24px', display: 'grid', gridTemplateColumns: 'var(--stack-sm, 1fr 1fr 1fr)', gap: '20px 24px' }}>
            {d.fields.map((f, i) => (
              <div key={i}>
                <div style={{ fontSize: 12, color: '#64748B', marginBottom: 4 }}>{f.label}</div>
                {f.onClick ? (
                  <button onClick={f.onClick} style={{ ...S.link, ...S.mono, padding: 0, fontSize: 14 }}>
                    {f.value}
                  </button>
                ) : (
                  <div style={{ fontSize: 14, fontWeight: 500, color: '#1E293B' }}>{f.value}</div>
                )}
              </div>
            ))}
          </div>

          <div style={{ ...S.card, overflow: 'hidden' }}>
            <div style={S.cardHead}>Item Penawaran</div>
            <table className="card-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#F8FAFC' }}>
                  <th style={S.th('left', '10px 20px')}>Item</th>
                  <th style={S.th('right', '10px 12px')}>Qty</th>
                  <th style={S.th('right', '10px 12px')}>Harga</th>
                  <th style={S.th('right', '10px 12px')}>Disc</th>
                  <th style={S.th('right', '10px 20px')}>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {d.lines.map((l, i) => (
                  <tr key={i} style={{ borderTop: '1px solid #F1F5F9' }}>
                    <td data-label="Item" style={{ padding: '12px 20px' }}>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{l.name}</div>
                      <div style={{ fontSize: 12, color: '#64748B', ...S.mono }}>
                        {l.code} · {l.stock}
                      </div>
                    </td>
                    <td data-label="Qty" style={{ padding: '12px 12px', textAlign: 'right', ...S.mono, fontSize: 13 }}>{l.qty}</td>
                    <td data-label="Harga" style={{ padding: '12px 12px', textAlign: 'right', ...S.mono, fontSize: 13, color: '#64748B' }}>{l.price}</td>
                    <td data-label="Disc" style={{ padding: '12px 12px', textAlign: 'right', ...S.mono, fontSize: 13, color: '#64748B' }}>{l.disc}</td>
                    <td data-label="Subtotal" style={{ padding: '12px 20px', textAlign: 'right', ...S.mono, fontSize: 13, fontWeight: 500 }}>{l.subtotal}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '16px 20px', background: '#F8FAFC', borderTop: '1px solid #EEF2F6' }}>
              <Totals sub={d.subFmt} ppn={d.ppnFmt} total={d.totalFmt} />
            </div>
          </div>

          <div style={{ ...S.card, padding: '20px 24px' }}>
            <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 10 }}>Syarat &amp; Ketentuan</div>
            {d.terms.length ? (
              <ol style={{ margin: 0, paddingLeft: 20, fontSize: 13, lineHeight: 1.6, color: '#334155' }}>
                {d.terms.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ol>
            ) : (
              <div style={{ fontSize: 13, color: '#64748B' }}>—</div>
            )}
            {d.note && (
              <div style={{ marginTop: 16, paddingTop: 12, borderTop: '1px solid #EEF2F6', fontSize: 13, color: '#475569' }}>
                <span style={{ fontWeight: 600 }}>Catatan internal: </span>
                {d.note}
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
          {d.revisions.length > 1 && (
            <div style={{ ...S.card, padding: '20px 20px' }}>
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Revisi</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {d.revisions.map((r, i) => (
                  <button
                    key={i}
                    onClick={r.onOpen}
                    aria-current={r.current ? 'true' : undefined}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 12,
                      textAlign: 'left',
                      fontFamily: 'inherit',
                      cursor: 'pointer',
                      borderRadius: 8,
                      padding: '10px 12px',
                      border: '1px solid ' + (r.current ? '#C7D2FE' : '#EEF2F6'),
                      background: r.current ? '#EEF2FF' : '#fff',
                    }}
                  >
                    <span style={{ ...S.mono, fontSize: 13, fontWeight: 600, color: '#1E293B' }}>{r.label}</span>
                    <span style={{ fontSize: 12, color: '#64748B' }}>{r.meta}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          <div style={{ ...S.card, padding: '20px 20px' }}>
            <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Riwayat Aktivitas</div>
            {d.log.map((e, i) => (
              <div key={i} style={{ display: 'flex', gap: 12 }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                  <span style={css(e.dotStyle)} />
                  <span style={css(e.lineStyle)} />
                </div>
                <div style={{ paddingBottom: 16 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: '#1E293B', lineHeight: '1.35' }}>{e.title}</div>
                  <div style={{ fontSize: 12, color: '#64748B', marginTop: 4 }}>
                    {e.who} · {e.when}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
