import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import { formatDecimal } from '../../../shared/domain';
import { BTN_SECONDARY, CARD, MONO } from '../../../shared/ui/controls';
import { ErrorBanner } from '../../../shared/ui/ErrorBanner';
import { sx } from '../../../shared/ui/styles';
import { css } from '../../../lib/css';
import { formatMs, formatPct, metricsSummary, postingHours, routeHealth, sortRoutes, type MetricsSort } from '../domain/metrics';
import { settingsKeys } from './keys';

const HEALTH = {
  ok: { label: 'Normal', bg: '#DCFCE7', fg: '#15803D' },
  slow: { label: 'Lambat', bg: '#FEF3C7', fg: '#B45309' },
  failing: { label: 'Error tinggi', bg: '#FEE2E2', fg: '#DC2626' },
};
const TH = {
  textAlign: 'left',
  padding: '10px 12px',
  fontSize: 11,
  fontWeight: 600,
  color: '#64748B',
} as const;
const NUM = {
  padding: '8px 12px',
  textAlign: 'right',
  fontFamily: MONO,
  fontSize: 13,
} as const;

/** API metrics (Admin): request volume, latency and errors per route since the API started. */
export function MonitoringPage() {
  const { services } = useApp();
  const [sort, setSort] = useState<MetricsSort>('count');
  const metrics = useQuery({
    queryKey: settingsKeys.metrics,
    queryFn: () => services.settings.metrics(),
    refetchInterval: 30_000,
    staleTime: 0,
  });
  const m = metrics.data;
  const sum = m ? metricsSummary(m) : null;
  const routes = m ? sortRoutes(m.routes, sort) : [];
  const hours = m ? postingHours(m) : [];
  const maxHour = Math.max(1, ...hours.map((h) => h.count));
  const stats = [
    {
      label: 'Total Request',
      value: sum ? formatDecimal(sum.requests) : '—',
      note: 'sejak API terakhir dijalankan',
    },
    {
      label: 'Error Rate',
      value: sum ? formatPct(sum.errorRate) : '—',
      note: sum ? formatDecimal(sum.errors) + ' request gagal' : '',
    },
    {
      label: 'p95 Terlambat',
      value: sum?.slowest ? formatMs(sum.slowest.p95Ms) : '—',
      note: sum?.slowest?.route ?? '',
    },
    {
      label: 'Endpoint',
      value: m ? formatDecimal(m.routes.length) : '—',
      note: 'route yang pernah dipanggil',
    },
  ];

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
            Monitoring API
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: '#64748B' }}>Metrik in-memory per endpoint · diperbarui otomatis tiap 30 detik · reset saat API di-restart</p>
        </div>
        <button onClick={() => void metrics.refetch()} disabled={metrics.isFetching} style={{ ...BTN_SECONDARY, opacity: metrics.isFetching ? 0.6 : 1 }}>
          {metrics.isFetching ? 'Memuat…' : '↻ Muat ulang'}
        </button>
      </div>
      <ErrorBanner error={metrics.error} />
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'var(--cols-4, repeat(4,1fr))',
          gap: 16,
          marginBottom: 20,
        }}
      >
        {stats.map((s) => (
          <div
            key={s.label}
            style={{
              background: '#fff',
              border: '1px solid #E2E8F0',
              borderRadius: 12,
              padding: '16px 20px',
              minWidth: 0,
            }}
          >
            <div style={{ fontSize: 13, color: '#64748B', fontWeight: 500 }}>{s.label}</div>
            <div
              style={{
                fontFamily: MONO,
                fontSize: 18,
                fontWeight: 600,
                marginTop: 8,
                color: '#1E293B',
              }}
            >
              {s.value}
            </div>
            <div
              style={{
                fontSize: 12,
                color: '#94A3B8',
                marginTop: 6,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
              title={s.note}
            >
              {s.note}
            </div>
          </div>
        ))}
      </div>
      <div
        style={{
          background: '#fff',
          border: '1px solid #E2E8F0',
          borderRadius: 12,
          overflow: 'hidden',
          marginBottom: 20,
        }}
      >
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid #EEF2F6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <span style={{ fontSize: 14, fontWeight: 600 }}>Endpoint</span>
          <div
            style={{
              display: 'flex',
              gap: 4,
              background: '#F8FAFC',
              borderRadius: 8,
              padding: 4,
            }}
          >
            {(
              [
                ['count', 'Terbanyak'],
                ['p95', 'Terlambat'],
                ['errors', 'Error'],
              ] as const
            ).map(([k, label]) => (
              <button key={k} onClick={() => setSort(k)} style={css(sx.pill(sort === k))}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="card-table" style={{ width: '100%', borderCollapse: 'collapse', minWidth: 820 }}>
            <thead>
              <tr style={{ background: '#F8FAFC' }}>
                <th style={{ ...TH, paddingLeft: 20 }}>Route</th>
                <th style={{ ...TH, textAlign: 'right' }}>Request</th>
                <th style={{ ...TH, textAlign: 'right' }}>Gagal</th>
                <th style={{ ...TH, textAlign: 'right' }}>Rata-rata</th>
                <th style={{ ...TH, textAlign: 'right' }}>p95</th>
                <th style={{ ...TH, textAlign: 'right' }}>Maks</th>
                <th style={{ ...TH, paddingRight: 20 }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {routes.map((r, i) => {
                const h = HEALTH[routeHealth(r)];
                return (
                  <tr key={r.route} style={css(sx.row(i))}>
                    <td data-label="Route"
                      style={{
                        padding: '8px 12px 8px 20px',
                        fontFamily: MONO,
                        fontSize: 12,
                        color: '#334155',
                      }}
                    >
                      {r.route}
                    </td>
                    <td data-label="Request" style={NUM}>{formatDecimal(r.count)}</td>
                    <td data-label="Gagal"
                      style={{
                        ...NUM,
                        color: r.errorRate > 0 ? '#DC2626' : '#94A3B8',
                      }}
                    >
                      {formatPct(r.errorRate)}
                    </td>
                    <td data-label="Rata-rata" style={NUM}>{formatMs(r.avgMs)}</td>
                    <td data-label="p95" style={{ ...NUM, fontWeight: 600 }}>{formatMs(r.p95Ms)}</td>
                    <td data-label="Maks" style={NUM}>{formatMs(r.maxMs)}</td>
                    <td data-label="Status" style={{ padding: '8px 20px 8px 12px' }}>
                      <span style={css(sx.badge(h))}>{h.label}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {m && routes.length === 0 && (
            <div
              style={{
                padding: 32,
                textAlign: 'center',
                fontSize: 13,
                color: '#94A3B8',
              }}
            >
              Belum ada request tercatat.
            </div>
          )}
        </div>
      </div>
      <div style={CARD}>
        <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Posting per Jam (UTC)</div>
        {hours.length === 0 && <div style={{ fontSize: 13, color: '#94A3B8' }}>Belum ada posting yang dicatat API sejak dijalankan.</div>}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {hours.map((h) => (
            <div
              key={h.hour}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                fontSize: 12,
              }}
            >
              <span style={{ width: 120, fontFamily: MONO, color: '#64748B' }}>{h.hour.replace('T', ' ')}:00</span>
              <div
                style={{
                  flex: 1,
                  background: '#F1F5F9',
                  borderRadius: 4,
                  height: 10,
                }}
              >
                <div
                  style={{
                    width: (h.count / maxHour) * 100 + '%',
                    background: '#3B5BF6',
                    height: '100%',
                    borderRadius: 4,
                  }}
                />
              </div>
              <span style={{ width: 40, textAlign: 'right', fontFamily: MONO }}>{h.count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
