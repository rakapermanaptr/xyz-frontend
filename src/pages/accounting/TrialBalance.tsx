import { css } from '../../lib/css';

export interface TrialBalanceVals {
  reportPeriodLabel: string;
  branchLabel: string;
  onExport: () => void;
  tbBalanced: boolean;
  tbUnbalancedNote: string;
  tbLaba: { nrCr: string; lrDr: string; val: string };
  tbRows: {
    code: string;
    name: string;
    awalDr: string;
    awalCr: string;
    mutDr: string;
    mutCr: string;
    nerDr: string;
    nerCr: string;
    nrDr: string;
    nrCr: string;
    lrDr: string;
    lrCr: string;
    rowStyle: string;
  }[];
  tbSub: {
    awalDr: string;
    awalCr: string;
    mutDr: string;
    mutCr: string;
    nerDr: string;
    nerCr: string;
    nrDr: string;
    nrCr: string;
    lrDr: string;
    lrCr: string;
  };
  tbTotal: { nrDr: string; nrCr: string; lrDr: string; lrCr: string };
}

export function TrialBalance({ v }: { v: TrialBalanceVals }) {
  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 16,
          marginBottom: 18,
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: 23, fontWeight: 700, letterSpacing: -0.3 }}>Trial Balance</h1>
          <p style={{ margin: '5px 0 0', fontSize: 13.5, color: '#94A3B8' }}>
            Neraca lajur · Periode {v.reportPeriodLabel} · {v.branchLabel}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={v.onExport}
            style={{
              background: '#fff',
              color: '#475569',
              border: '1px solid #E2E8F0',
              borderRadius: 7,
              padding: '10px 15px',
              fontFamily: 'inherit',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Export PDF
          </button>
          <button
            onClick={v.onExport}
            style={{
              background: '#fff',
              color: '#3B5BF6',
              border: '1px solid #C7D2FE',
              borderRadius: 7,
              padding: '10px 15px',
              fontFamily: 'inherit',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Export Excel
          </button>
        </div>
      </div>
      {!v.tbBalanced && v.tbUnbalancedNote && (
        <div
          style={{
            background: '#FEF2F2',
            border: '1px solid #FECACA',
            borderRadius: 9,
            padding: '10px 16px',
            marginBottom: 16,
            fontSize: 13,
            color: '#DC2626',
            fontWeight: 500,
          }}
        >
          {v.tbUnbalancedNote}
        </div>
      )}
      {v.tbBalanced && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 9,
            background: '#DCFCE7',
            border: '1px solid #86EFAC',
            borderRadius: 9,
            padding: '10px 16px',
            marginBottom: 16,
          }}
        >
          <span
            style={{
              width: 18,
              height: 18,
              borderRadius: '50%',
              background: '#16A34A',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 11,
              fontWeight: 700,
            }}
          >
            ✓
          </span>
          <span style={{ fontSize: 13, color: '#15803D', fontWeight: 500 }}>
            Neraca seimbang — total debit dan kredit balance. Laba bersih periode{' '}
            <strong>{v.tbLaba.val}</strong>.
          </span>
        </div>
      )}
      <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 1180 }}>
            <thead>
              <tr style={{ background: '#F8FAFC' }}>
                <th
                  rowSpan={2}
                  style={{
                    textAlign: 'left',
                    padding: '9px 16px',
                    fontSize: 11,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: 0.3,
                    color: '#64748B',
                    borderRight: '1px solid #EEF2F6',
                  }}
                >
                  Kode
                </th>
                <th
                  rowSpan={2}
                  style={{
                    textAlign: 'left',
                    padding: '9px 12px',
                    fontSize: 11,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: 0.3,
                    color: '#64748B',
                    borderRight: '1px solid #EEF2F6',
                  }}
                >
                  Nama Akun
                </th>
                <th
                  colSpan={2}
                  style={{
                    textAlign: 'center',
                    padding: '8px 12px',
                    fontSize: 10.5,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: 0.3,
                    color: '#64748B',
                    borderRight: '1px solid #EEF2F6',
                    borderBottom: '1px solid #EEF2F6',
                  }}
                >
                  Saldo Awal
                </th>
                <th
                  colSpan={2}
                  style={{
                    textAlign: 'center',
                    padding: '8px 12px',
                    fontSize: 10.5,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: 0.3,
                    color: '#64748B',
                    borderRight: '1px solid #EEF2F6',
                    borderBottom: '1px solid #EEF2F6',
                  }}
                >
                  Mutasi
                </th>
                <th
                  colSpan={2}
                  style={{
                    textAlign: 'center',
                    padding: '8px 12px',
                    fontSize: 10.5,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: 0.3,
                    color: '#64748B',
                    borderRight: '1px solid #EEF2F6',
                    borderBottom: '1px solid #EEF2F6',
                  }}
                >
                  Neraca Saldo
                </th>
                <th
                  colSpan={2}
                  style={{
                    textAlign: 'center',
                    padding: '8px 12px',
                    fontSize: 10.5,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: 0.3,
                    color: '#1D4ED8',
                    background: '#EEF2FF',
                    borderRight: '1px solid #E2E8F0',
                    borderBottom: '1px solid #E2E8F0',
                  }}
                >
                  Neraca (NR)
                </th>
                <th
                  colSpan={2}
                  style={{
                    textAlign: 'center',
                    padding: '8px 12px',
                    fontSize: 10.5,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: 0.3,
                    color: '#B45309',
                    background: '#FFF7ED',
                    borderBottom: '1px solid #FED7AA',
                  }}
                >
                  Laba Rugi (LR)
                </th>
              </tr>
              <tr style={{ background: '#F8FAFC' }}>
                <th
                  style={{
                    textAlign: 'right',
                    padding: '7px 12px',
                    fontSize: 10.5,
                    fontWeight: 600,
                    color: '#94A3B8',
                  }}
                >
                  Debit
                </th>
                <th
                  style={{
                    textAlign: 'right',
                    padding: '7px 12px',
                    fontSize: 10.5,
                    fontWeight: 600,
                    color: '#94A3B8',
                    borderRight: '1px solid #EEF2F6',
                  }}
                >
                  Kredit
                </th>
                <th
                  style={{
                    textAlign: 'right',
                    padding: '7px 12px',
                    fontSize: 10.5,
                    fontWeight: 600,
                    color: '#94A3B8',
                  }}
                >
                  Debit
                </th>
                <th
                  style={{
                    textAlign: 'right',
                    padding: '7px 12px',
                    fontSize: 10.5,
                    fontWeight: 600,
                    color: '#94A3B8',
                    borderRight: '1px solid #EEF2F6',
                  }}
                >
                  Kredit
                </th>
                <th
                  style={{
                    textAlign: 'right',
                    padding: '7px 12px',
                    fontSize: 10.5,
                    fontWeight: 600,
                    color: '#94A3B8',
                  }}
                >
                  Debit
                </th>
                <th
                  style={{
                    textAlign: 'right',
                    padding: '7px 12px',
                    fontSize: 10.5,
                    fontWeight: 600,
                    color: '#94A3B8',
                    borderRight: '1px solid #EEF2F6',
                  }}
                >
                  Kredit
                </th>
                <th
                  style={{
                    textAlign: 'right',
                    padding: '7px 12px',
                    fontSize: 10.5,
                    fontWeight: 600,
                    color: '#6366F1',
                    background: '#EEF2FF',
                  }}
                >
                  Debit
                </th>
                <th
                  style={{
                    textAlign: 'right',
                    padding: '7px 12px',
                    fontSize: 10.5,
                    fontWeight: 600,
                    color: '#6366F1',
                    background: '#EEF2FF',
                    borderRight: '1px solid #E2E8F0',
                  }}
                >
                  Kredit
                </th>
                <th
                  style={{
                    textAlign: 'right',
                    padding: '7px 12px',
                    fontSize: 10.5,
                    fontWeight: 600,
                    color: '#D97706',
                    background: '#FFF7ED',
                  }}
                >
                  Debit
                </th>
                <th
                  style={{
                    textAlign: 'right',
                    padding: '7px 16px',
                    fontSize: 10.5,
                    fontWeight: 600,
                    color: '#D97706',
                    background: '#FFF7ED',
                  }}
                >
                  Kredit
                </th>
              </tr>
            </thead>
            <tbody>
              {v.tbRows.map((r, i) => (
                <tr key={i} style={css(r.rowStyle)}>
                  <td
                    style={{
                      padding: '9px 16px',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 12,
                      color: '#3B5BF6',
                      fontWeight: 500,
                      borderRight: '1px solid #F1F5F9',
                    }}
                  >
                    {r.code}
                  </td>
                  <td
                    style={{
                      padding: '9px 12px',
                      fontSize: 12.5,
                      fontWeight: 500,
                      borderRight: '1px solid #F1F5F9',
                    }}
                  >
                    {r.name}
                  </td>
                  <td
                    style={{
                      padding: '9px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 11.5,
                      color: '#475569',
                    }}
                  >
                    {r.awalDr}
                  </td>
                  <td
                    style={{
                      padding: '9px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 11.5,
                      color: '#475569',
                      borderRight: '1px solid #F1F5F9',
                    }}
                  >
                    {r.awalCr}
                  </td>
                  <td
                    style={{
                      padding: '9px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 11.5,
                      color: '#475569',
                    }}
                  >
                    {r.mutDr}
                  </td>
                  <td
                    style={{
                      padding: '9px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 11.5,
                      color: '#475569',
                      borderRight: '1px solid #F1F5F9',
                    }}
                  >
                    {r.mutCr}
                  </td>
                  <td
                    style={{
                      padding: '9px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 11.5,
                      color: '#1E293B',
                      fontWeight: 500,
                    }}
                  >
                    {r.nerDr}
                  </td>
                  <td
                    style={{
                      padding: '9px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 11.5,
                      color: '#1E293B',
                      fontWeight: 500,
                      borderRight: '1px solid #F1F5F9',
                    }}
                  >
                    {r.nerCr}
                  </td>
                  <td
                    style={{
                      padding: '9px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 11.5,
                      color: '#1E293B',
                      background: '#F8F9FF',
                    }}
                  >
                    {r.nrDr}
                  </td>
                  <td
                    style={{
                      padding: '9px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 11.5,
                      color: '#1E293B',
                      background: '#F8F9FF',
                      borderRight: '1px solid #EEF2F6',
                    }}
                  >
                    {r.nrCr}
                  </td>
                  <td
                    style={{
                      padding: '9px 12px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 11.5,
                      color: '#1E293B',
                      background: '#FFFBF5',
                    }}
                  >
                    {r.lrDr}
                  </td>
                  <td
                    style={{
                      padding: '9px 16px',
                      textAlign: 'right',
                      fontFamily: "'JetBrains Mono',monospace",
                      fontSize: 11.5,
                      color: '#1E293B',
                      background: '#FFFBF5',
                    }}
                  >
                    {r.lrCr}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr style={{ background: '#F1F5F9', borderTop: '2px solid #E2E8F0', fontWeight: 600 }}>
                <td
                  colSpan={2}
                  style={{
                    padding: '11px 16px',
                    fontSize: 12,
                    fontWeight: 700,
                    color: '#475569',
                    borderRight: '1px solid #E2E8F0',
                  }}
                >
                  SUBTOTAL
                </td>
                <td
                  style={{
                    padding: '11px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 11.5,
                    fontWeight: 600,
                  }}
                >
                  {v.tbSub.awalDr}
                </td>
                <td
                  style={{
                    padding: '11px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 11.5,
                    fontWeight: 600,
                    borderRight: '1px solid #E2E8F0',
                  }}
                >
                  {v.tbSub.awalCr}
                </td>
                <td
                  style={{
                    padding: '11px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 11.5,
                    fontWeight: 600,
                  }}
                >
                  {v.tbSub.mutDr}
                </td>
                <td
                  style={{
                    padding: '11px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 11.5,
                    fontWeight: 600,
                    borderRight: '1px solid #E2E8F0',
                  }}
                >
                  {v.tbSub.mutCr}
                </td>
                <td
                  style={{
                    padding: '11px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 11.5,
                    fontWeight: 600,
                  }}
                >
                  {v.tbSub.nerDr}
                </td>
                <td
                  style={{
                    padding: '11px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 11.5,
                    fontWeight: 600,
                    borderRight: '1px solid #E2E8F0',
                  }}
                >
                  {v.tbSub.nerCr}
                </td>
                <td
                  style={{
                    padding: '11px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 11.5,
                    fontWeight: 600,
                    background: '#E8ECFF',
                  }}
                >
                  {v.tbSub.nrDr}
                </td>
                <td
                  style={{
                    padding: '11px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 11.5,
                    fontWeight: 600,
                    background: '#E8ECFF',
                    borderRight: '1px solid #E2E8F0',
                  }}
                >
                  {v.tbSub.nrCr}
                </td>
                <td
                  style={{
                    padding: '11px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 11.5,
                    fontWeight: 600,
                    background: '#FFF1E0',
                  }}
                >
                  {v.tbSub.lrDr}
                </td>
                <td
                  style={{
                    padding: '11px 16px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 11.5,
                    fontWeight: 600,
                    background: '#FFF1E0',
                  }}
                >
                  {v.tbSub.lrCr}
                </td>
              </tr>
              <tr style={{ background: '#fff' }}>
                <td
                  colSpan={2}
                  style={{
                    padding: '10px 16px',
                    fontSize: 12,
                    fontWeight: 600,
                    color: '#16A34A',
                    borderRight: '1px solid #E2E8F0',
                  }}
                >
                  Laba Bersih Periode
                </td>
                <td style={{ borderRight: '1px solid #E2E8F0' }} colSpan={4} />
                <td colSpan={2} style={{ borderRight: '1px solid #E2E8F0' }} />
                <td
                  style={{
                    padding: '10px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 11.5,
                    background: '#F8F9FF',
                    color: '#94A3B8',
                  }}
                >
                  —
                </td>
                <td
                  style={{
                    padding: '10px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 11.5,
                    fontWeight: 600,
                    color: '#16A34A',
                    background: '#F8F9FF',
                    borderRight: '1px solid #EEF2F6',
                  }}
                >
                  {v.tbLaba.nrCr}
                </td>
                <td
                  style={{
                    padding: '10px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 11.5,
                    fontWeight: 600,
                    color: '#16A34A',
                    background: '#FFFBF5',
                  }}
                >
                  {v.tbLaba.lrDr}
                </td>
                <td
                  style={{
                    padding: '10px 16px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 11.5,
                    background: '#FFFBF5',
                    color: '#94A3B8',
                  }}
                >
                  —
                </td>
              </tr>
              <tr style={{ background: '#0F1C2E', color: '#fff' }}>
                <td
                  colSpan={2}
                  style={{
                    padding: '12px 16px',
                    fontSize: 12.5,
                    fontWeight: 700,
                    borderRight: '1px solid #26354A',
                  }}
                >
                  TOTAL
                </td>
                <td
                  style={{
                    padding: '12px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 11.5,
                    fontWeight: 600,
                  }}
                >
                  {v.tbSub.awalDr}
                </td>
                <td
                  style={{
                    padding: '12px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 11.5,
                    fontWeight: 600,
                    borderRight: '1px solid #26354A',
                  }}
                >
                  {v.tbSub.awalCr}
                </td>
                <td
                  style={{
                    padding: '12px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 11.5,
                    fontWeight: 600,
                  }}
                >
                  {v.tbSub.mutDr}
                </td>
                <td
                  style={{
                    padding: '12px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 11.5,
                    fontWeight: 600,
                    borderRight: '1px solid #26354A',
                  }}
                >
                  {v.tbSub.mutCr}
                </td>
                <td
                  style={{
                    padding: '12px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 11.5,
                    fontWeight: 600,
                  }}
                >
                  {v.tbSub.nerDr}
                </td>
                <td
                  style={{
                    padding: '12px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 11.5,
                    fontWeight: 600,
                    borderRight: '1px solid #26354A',
                  }}
                >
                  {v.tbSub.nerCr}
                </td>
                <td
                  style={{
                    padding: '12px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 11.5,
                    fontWeight: 700,
                    color: '#93C5FD',
                  }}
                >
                  {v.tbTotal.nrDr}
                </td>
                <td
                  style={{
                    padding: '12px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 11.5,
                    fontWeight: 700,
                    color: '#93C5FD',
                    borderRight: '1px solid #26354A',
                  }}
                >
                  {v.tbTotal.nrCr}
                </td>
                <td
                  style={{
                    padding: '12px 12px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 11.5,
                    fontWeight: 700,
                    color: '#FCD34D',
                  }}
                >
                  {v.tbTotal.lrDr}
                </td>
                <td
                  style={{
                    padding: '12px 16px',
                    textAlign: 'right',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 11.5,
                    fontWeight: 700,
                    color: '#FCD34D',
                  }}
                >
                  {v.tbTotal.lrCr}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
