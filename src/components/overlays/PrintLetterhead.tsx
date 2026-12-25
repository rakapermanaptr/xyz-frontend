import type { CompanyIdentity } from '../../shared/domain';

/** Logo, name, address, phone and NPWP at the top of every printed document. */
export function PrintLetterhead({ company }: { company: CompanyIdentity }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, minWidth: 0, maxWidth: 400 }}>
      <div
        style={{
          width: 46,
          height: 46,
          flexShrink: 0,
          borderRadius: 8,
          background: '#3B5BF6',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          fontWeight: 600,
          fontSize: 15,
        }}
      >
        {company.logoText}
      </div>
      <div style={{ lineHeight: '1.4', minWidth: 0, overflowWrap: 'anywhere' }}>
        <div style={{ fontSize: 16, fontWeight: 600, color: '#0F1C2E' }}>{company.name}</div>
        <div style={{ fontSize: 11, color: '#64748B', whiteSpace: 'pre-line' }}>{company.address}</div>
        <div style={{ fontSize: 11, color: '#64748B' }}>
          Telp {company.phone} · NPWP {company.npwp}
        </div>
      </div>
    </div>
  );
}
