import { css } from '../../lib/css';

export interface AccessCellVals {
  label: string;
  style: string;
  /** Edit mode: a level picker; null when the cell is read-only (or locked by the API rules). */
  select: {
    value: string;
    options: { value: string; label: string }[];
    onChange: (e: { target: { value: string } }) => void;
    changed: boolean;
  } | null;
  title?: string;
}

export interface RoleAccessVals {
  roleCards: {
    name: string;
    count: string;
    desc: string;
    position: string;
    initial: string;
    badgeStyle: string;
    onManage: () => void;
  }[];
  accessRoleCols: string[];
  accessRows: { mod: string; rowStyle: string; cells: AccessCellVals[] }[];
  canEdit: boolean;
  editing: boolean;
  changes: number;
  busy: boolean;
  onEdit: () => void;
  onCancel: () => void;
  onSave: () => void;
  note: string;
}

const SELECT_STYLE = {
  fontFamily: 'inherit',
  fontSize: 11.5,
  fontWeight: 600,
  padding: '3px 6px',
  borderRadius: 5,
  border: '1px solid #CBD5E1',
  background: '#fff',
  color: '#1E293B',
} as const;

export function RoleAccess({ v }: { v: RoleAccessVals }) {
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
          <h1
            style={{
              margin: 0,
              fontSize: 23,
              fontWeight: 700,
              letterSpacing: -0.3,
            }}
          >
            Role &amp; Hak Akses
          </h1>
          <p style={{ margin: '5px 0 0', fontSize: 13.5, color: '#94A3B8' }}>
            Profil peran &amp; matriks hak akses per modul
          </p>
        </div>
        {v.canEdit && (
          <div style={{ display: 'flex', gap: 8 }}>
            {v.editing ? (
              <>
                <button
                  onClick={v.onCancel}
                  disabled={v.busy}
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
                  Batal
                </button>
                <button
                  onClick={v.onSave}
                  disabled={v.busy || v.changes === 0}
                  style={{
                    background: '#3B5BF6',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 7,
                    padding: '10px 16px',
                    fontFamily: 'inherit',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                    opacity: v.busy || v.changes === 0 ? 0.55 : 1,
                  }}
                >
                  Simpan Perubahan{v.changes > 0 ? ' (' + v.changes + ')' : ''}
                </button>
              </>
            ) : (
              <button
                onClick={v.onEdit}
                style={{
                  background: '#3B5BF6',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 7,
                  padding: '10px 16px',
                  fontFamily: 'inherit',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Ubah Hak Akses
              </button>
            )}
          </div>
        )}
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4,1fr)',
          gap: 14,
          marginBottom: 18,
        }}
      >
        {v.roleCards.map((r, i) => (
          <div
            key={i}
            style={{
              background: '#fff',
              border: '1px solid #E2E8F0',
              borderRadius: 12,
              padding: 16,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 11,
                marginBottom: 11,
              }}
            >
              <div style={css(r.badgeStyle)}>{r.initial}</div>
              <div style={{ lineHeight: '1.25' }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#1E293B' }}>
                  {r.name}{' '}
                  <span style={{ fontSize: 11, fontWeight: 500, color: '#94A3B8' }}>· {r.position}</span>
                </div>
                <div
                  style={{
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 11,
                    color: '#3B5BF6',
                    fontWeight: 500,
                  }}
                >
                  {r.count}
                </div>
              </div>
            </div>
            <p
              style={{
                margin: 0,
                fontSize: 12,
                color: '#64748B',
                lineHeight: '1.5',
                minHeight: 36,
              }}
            >
              {r.desc}
            </p>
            <button
              onClick={r.onManage}
              style={{
                marginTop: 12,
                width: '100%',
                background: '#F1F5F9',
                color: '#475569',
                border: 'none',
                borderRadius: 7,
                padding: 8,
                fontFamily: 'inherit',
                fontSize: 12.5,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Lihat User
            </button>
          </div>
        ))}
      </div>
      <div
        style={{
          background: '#fff',
          border: '1px solid #E2E8F0',
          borderRadius: 12,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            padding: '14px 20px',
            borderBottom: '1px solid #EEF2F6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <div>
            <span style={{ fontSize: 14, fontWeight: 600 }}>Matriks Hak Akses</span>
            <div style={{ fontSize: 11.5, color: '#94A3B8', marginTop: 2 }}>{v.note}</div>
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              fontSize: 11.5,
              color: '#64748B',
              flexWrap: 'wrap',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 3,
                  background: '#DCFCE7',
                  border: '1px solid #86EFAC',
                }}
              />
              Penuh
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 3,
                  background: '#DBEAFE',
                  border: '1px solid #93C5FD',
                }}
              />
              Ubah
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 3,
                  background: '#F1F5F9',
                  border: '1px solid #E2E8F0',
                }}
              />
              Lihat
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 3,
                  background: '#fff',
                  border: '1px solid #E2E8F0',
                }}
              />
              Tidak ada
            </span>
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 820 }}>
            <thead>
              <tr style={{ background: '#F8FAFC' }}>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '11px 20px',
                    fontSize: 11,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: 0.4,
                    color: '#64748B',
                  }}
                >
                  Modul
                </th>
                {v.accessRoleCols.map((c, i) => (
                  <th
                    key={i}
                    style={{
                      textAlign: 'center',
                      padding: '11px 12px',
                      fontSize: 11,
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: 0.4,
                      color: '#64748B',
                    }}
                  >
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {v.accessRows.map((r, i) => (
                <tr key={i} style={css(r.rowStyle)}>
                  <td
                    style={{
                      padding: '11px 20px',
                      fontSize: 13,
                      fontWeight: 500,
                      color: '#1E293B',
                    }}
                  >
                    {r.mod}
                  </td>
                  {r.cells.map((c, j) => (
                    <td key={j} style={{ padding: '9px 12px', textAlign: 'center' }} title={c.title}>
                      {c.select ? (
                        <select
                          value={c.select.value}
                          onChange={c.select.onChange}
                          style={{
                            ...SELECT_STYLE,
                            ...(c.select.changed
                              ? {
                                  borderColor: '#3B5BF6',
                                  background: '#EEF2FF',
                                }
                              : {}),
                          }}
                        >
                          {c.select.options.map((o) => (
                            <option key={o.value} value={o.value}>
                              {o.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span style={css(c.style)}>{c.label}</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
