import { css } from '../../lib/css';

export interface UserListVals {
  canAdd: boolean;
  onAddUser: () => void;
  userStats: { label: string; value: string; note: string }[];
  userPills: {
    label: string;
    count: number;
    style: string;
    countStyle: string;
    onClick: () => void;
  }[];
  userQuery: string;
  onUserQuery: (e: { target: { value: string } }) => void;
  userRows: {
    name: string;
    email: string;
    role: string;
    branch: string;
    last: string;
    initials: string;
    isSelf: boolean;
    avatarStyle: string;
    roleStyle: string;
    statusLabel: string;
    statusStyle: string;
    dotStyle: string;
    rowStyle: string;
    onEdit: (() => void) | null;
    toggleLabel: string;
    onToggle: (() => void) | null;
  }[];
  userListEmpty: boolean;
  loading: boolean;
}

export function UserList({ v }: { v: UserListVals }) {
  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
          marginBottom: 20,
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
            Manajemen User
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: '#64748B' }}>
            Kelola akun pengguna &amp; akses sistem
          </p>
        </div>
        {v.canAdd && (
          <button
            onClick={v.onAddUser}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              background: '#3B5BF6',
              color: '#fff',
              border: 'none',
              borderRadius: 8,
              padding: '10px 16px',
              fontFamily: 'inherit',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <span style={{ fontSize: 16, lineHeight: '1' }}>+</span>
            Tambah User
          </button>
        )}
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'var(--cols-4, repeat(4,1fr))',
          gap: 16,
          marginBottom: 20,
        }}
      >
        {v.userStats.map((s, i) => (
          <div
            key={i}
            style={{
              background: '#fff',
              border: '1px solid #E2E8F0',
              borderRadius: 12,
              padding: '16px 20px',
            }}
          >
            <div style={{ fontSize: 13, color: '#64748B', fontWeight: 500 }}>{s.label}</div>
            <div
              style={{
                fontFamily: "'JetBrains Mono',monospace",
                fontSize: 18,
                fontWeight: 600,
                marginTop: 8,
                color: '#1E293B',
                whiteSpace: 'nowrap',
              }}
            >
              {s.value}
            </div>
            <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 6 }}>{s.note}</div>
          </div>
        ))}
      </div>
      <div
        style={{
          display: 'flex',
          gap: 10,
          alignItems: 'center',
          marginBottom: 16,
          flexWrap: 'wrap',
        }}
      >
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
            flexWrap: 'wrap',
          }}
        >
          {v.userPills.map((p, i) => (
            <button key={i} onClick={p.onClick} style={css(p.style)}>
              {p.label} <span style={css(p.countStyle)}>{p.count}</span>
            </button>
          ))}
        </div>
        <input
          value={v.userQuery}
          onChange={v.onUserQuery}
          placeholder="Cari nama atau email..."
          style={{
            marginLeft: 'auto',
            minWidth: 240,
            fontFamily: 'inherit',
            fontSize: 13,
            padding: '8px 12px',
            border: '1px solid #E2E8F0',
            borderRadius: 8,
            background: '#fff',
            color: '#1E293B',
          }}
        />
      </div>
      <div
        style={{
          background: '#fff',
          border: '1px solid #E2E8F0',
          borderRadius: 12,
          overflow: 'hidden',
        }}
      >
        <div style={{ overflowX: 'auto' }}>
          <table className="card-table" style={{ width: '100%', borderCollapse: 'collapse', minWidth: 900 }}>
            <thead>
              <tr style={{ background: '#F8FAFC' }}>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '12px 20px',
                    fontSize: 11,
                    fontWeight: 600,
                    color: '#64748B',
                  }}
                >
                  User
                </th>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '12px 12px',
                    fontSize: 11,
                    fontWeight: 600,
                    color: '#64748B',
                  }}
                >
                  Role
                </th>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '12px 12px',
                    fontSize: 11,
                    fontWeight: 600,
                    color: '#64748B',
                  }}
                >
                  Branch
                </th>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '12px 12px',
                    fontSize: 11,
                    fontWeight: 600,
                    color: '#64748B',
                  }}
                >
                  Login Terakhir
                </th>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '12px 12px',
                    fontSize: 11,
                    fontWeight: 600,
                    color: '#64748B',
                    width: 110,
                  }}
                >
                  Status
                </th>
                <th
                  style={{
                    textAlign: 'right',
                    padding: '12px 20px',
                    fontSize: 11,
                    fontWeight: 600,
                    color: '#64748B',
                    width: 170,
                  }}
                >
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {v.userRows.map((r, i) => (
                <tr key={i} style={css(r.rowStyle)}>
                  <td data-label="User" style={{ padding: '10px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={css(r.avatarStyle)}>{r.initials}</div>
                      <div style={{ lineHeight: '1.3' }}>
                        <div
                          style={{
                            fontSize: 13,
                            fontWeight: 600,
                            color: '#1E293B',
                          }}
                        >
                          {r.name}
                          {r.isSelf && (
                            <span
                              style={{
                                marginLeft: 6,
                                fontSize: 11,
                                fontWeight: 500,
                                color: '#94A3B8',
                              }}
                            >
                              (Anda)
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: 12, color: '#94A3B8' }}>{r.email}</div>
                      </div>
                    </div>
                  </td>
                  <td data-label="Role" style={{ padding: '10px 12px' }}>
                    <span style={css(r.roleStyle)}>{r.role}</span>
                  </td>
                  <td data-label="Branch"
                    style={{
                      padding: '10px 12px',
                      fontSize: 13,
                      color: '#475569',
                    }}
                  >
                    {r.branch}
                  </td>
                  <td data-label="Login Terakhir"
                    style={{
                      padding: '10px 12px',
                      fontSize: 13,
                      color: '#64748B',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {r.last}
                  </td>
                  <td data-label="Status" style={{ padding: '10px 12px' }}>
                    <span style={css(r.statusStyle)}>
                      <span style={css(r.dotStyle)} />
                      {r.statusLabel}
                    </span>
                  </td>
                  <td data-label="Aksi"
                    style={{
                      padding: '8px 20px',
                      textAlign: 'right',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {r.onEdit && (
                      <button
                        onClick={r.onEdit}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#3B5BF6',
                          fontFamily: 'inherit',
                          fontSize: 13,
                          fontWeight: 600,
                          cursor: 'pointer',
                          padding: '4px 6px',
                        }}
                      >
                        Edit
                      </button>
                    )}
                    {r.onToggle && (
                      <button
                        onClick={r.onToggle}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: r.toggleLabel === 'Nonaktifkan' ? '#DC2626' : '#16A34A',
                          fontFamily: 'inherit',
                          fontSize: 13,
                          fontWeight: 600,
                          cursor: 'pointer',
                          padding: '4px 6px',
                        }}
                      >
                        {r.toggleLabel}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {v.loading && (
          <div
            style={{
              padding: 32,
              textAlign: 'center',
              fontSize: 13,
              color: '#94A3B8',
            }}
          >
            Memuat user…
          </div>
        )}
        {v.userListEmpty && (
          <div style={{ padding: 48, textAlign: 'center', color: '#94A3B8' }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#64748B' }}>Tidak ada user yang cocok</div>
            <div style={{ fontSize: 13, marginTop: 4 }}>Coba ubah filter role atau kata kunci.</div>
          </div>
        )}
      </div>
    </div>
  );
}
