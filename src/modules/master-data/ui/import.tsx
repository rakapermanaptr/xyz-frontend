import { useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import { useCan } from '../../../app/session';
import { useFeedback } from '../../../app/feedback';
import { userMessage } from '../../../shared/application';
import { formatDecimal } from '../../../shared/domain';
import { BTN_PRIMARY, BTN_SECONDARY, CARD } from '../../../shared/ui/controls';
import { ErrorBanner } from '../../../shared/ui/ErrorBanner';
import type { ImportReview } from '../application/master-data.service';
import { IMPORT_SPECS, MAX_IMPORT_ROWS, type ImportKind } from '../domain/import';
import { accountKeys, customerKeys, itemKeys, supplierKeys } from './keys';

const KINDS = Object.keys(IMPORT_SPECS) as ImportKind[];
const LIST_PAGE: Record<ImportKind, string> = { items: 'inventory', customers: 'customer', suppliers: 'supplier', accounts: 'coa', 'fixed-assets': 'aset' };
const CACHE: Record<ImportKind, readonly string[]> = { items: itemKeys.all, customers: customerKeys.all, suppliers: supplierKeys.all, accounts: accountKeys.all, 'fixed-assets': ['fixed-assets'] };
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const PREVIEW_ROWS = 5;
const ISSUES_SHOWN = 100;

const H2 = { margin: 0, fontSize: 15, fontWeight: 600 } as const;
const HINT = { margin: '4px 0 12px', fontSize: 13, color: '#64748B' } as const;
const TH = { textAlign: 'left', padding: '8px 12px', fontSize: 12, fontWeight: 600, color: '#475569', background: '#F8FAFC', whiteSpace: 'nowrap' } as const;
const TD = { padding: '8px 12px', fontSize: 13, borderTop: '1px solid #F1F5F9', verticalAlign: 'top' } as const;

/** Pick a kind → download the template → upload → review every problem → save all rows at once. */
export function ImportPage() {
  const { logic, services } = useApp();
  const can = useCan();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const [kind, setKind] = useState<ImportKind>('items');
  const [fileName, setFileName] = useState('');
  const [review, setReview] = useState<ImportReview | null>(null);
  const [busy, setBusy] = useState<'check' | 'save' | null>(null);
  const [error, setError] = useState<unknown>(null);
  const input = useRef<HTMLInputElement>(null);
  const spec = IMPORT_SPECS[kind];
  const kinds = KINDS.filter((k) => k !== 'fixed-assets' || can('accounting', 'edit'));

  const reset = () => {
    setReview(null);
    setFileName('');
    setError(null);
  };

  const template = async () => {
    try {
      await services.spreadsheet.downloadTemplate({
        fileName: `Template Import ${spec.label}`,
        sheetName: spec.label,
        columns: spec.columns.map((c) => ({ header: c.header, width: c.width, text: !!(c.digits || c.asText) })),
        rows: MAX_IMPORT_ROWS,
        guide: await services.master.importGuide(kind),
      });
    } catch (e) {
      feedback.toast(userMessage(e), 'error');
    }
  };

  const upload = async (file: File | undefined) => {
    if (!file) return;
    reset();
    setFileName(file.name);
    if (file.size > MAX_FILE_BYTES) {
      setReview({ fileProblem: 'Ukuran file lebih dari 5 MB.', rows: [], issues: [], total: 0 });
      return;
    }
    setBusy('check');
    try {
      setReview(await services.master.reviewImport(kind, await services.spreadsheet.readFirstSheet(file)));
    } catch (e) {
      setError(e);
    } finally {
      setBusy(null);
    }
  };

  const save = async () => {
    if (!review || busy) return;
    setBusy('save');
    setError(null);
    try {
      const { created } = await services.master.saveImport(kind, review.rows);
      void qc.invalidateQueries({ queryKey: CACHE[kind] });
      feedback.toast(`${formatDecimal(created)} ${spec.label} berhasil diimport`, 'success');
      logic.navigate(LIST_PAGE[kind]);
    } catch (e) {
      // Nothing was stored; the data may have changed since the check, so the file must be read again.
      reset();
      setError(e);
    } finally {
      setBusy(null);
    }
  };

  const badRows = new Set(review?.issues.map((i) => i.excelRow)).size;
  const ready = !!review && !review.fileProblem && review.issues.length === 0;

  return (
    <div style={{ maxWidth: 960 }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>Import Data</h1>
        <p style={{ margin: '4px 0 0', fontSize: 14, color: '#64748B' }}>Tambahkan banyak data sekaligus dari Excel</p>
      </div>
      <ErrorBanner error={error} onClose={() => setError(null)} />

      <div style={CARD}>
        <h2 style={H2}>1. Pilih data dan isi template</h2>
        <p style={HINT}>Isi di lembar pertama mulai baris kedua. Arti setiap kolom ada di lembar Petunjuk. Maksimal {formatDecimal(MAX_IMPORT_ROWS)} baris per file.</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {kinds.map((k) => (
            <button
              key={k}
              aria-pressed={k === kind}
              disabled={!!busy}
              onClick={() => {
                setKind(k);
                reset();
              }}
              style={{ ...BTN_SECONDARY, ...(k === kind ? { border: '1px solid #3B5BF6', color: '#3B5BF6', background: '#EEF2FF' } : {}) }}
            >
              {IMPORT_SPECS[k].label}
            </button>
          ))}
          <button onClick={() => void template()} style={{ ...BTN_SECONDARY, marginLeft: 'auto' }}>
            Unduh Template {spec.label}
          </button>
        </div>
      </div>

      <div style={CARD}>
        <h2 style={H2}>2. Unggah file {spec.label}</h2>
        <p style={HINT}>File diperiksa dulu. Data baru tersimpan setelah Anda menekan tombol Import.</p>
        <input
          ref={input}
          type="file"
          accept=".xlsx"
          aria-label={`File Excel ${spec.label}`}
          style={{ display: 'none' }}
          onChange={(e) => {
            void upload(e.target.files?.[0]);
            // Choosing the same file again after fixing it must fire another change event.
            e.target.value = '';
          }}
        />
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
          <button disabled={!!busy} onClick={() => input.current?.click()} style={{ ...(ready ? BTN_SECONDARY : BTN_PRIMARY), opacity: busy ? 0.6 : 1 }}>
            {fileName ? 'Pilih File Lain' : 'Pilih File .xlsx'}
          </button>
          <span style={{ fontSize: 13, color: '#475569', overflowWrap: 'anywhere' }}>{busy === 'check' ? `Memeriksa ${fileName}…` : fileName}</span>
        </div>
      </div>

      {review?.fileProblem && <ErrorBanner message={review.fileProblem} />}

      {review && !review.fileProblem && (
        <div style={CARD}>
          <h2 style={H2}>3. Hasil pemeriksaan</h2>
          <p role="status" style={{ ...HINT, color: ready ? '#15803D' : '#B91C1C', fontWeight: 600 }}>
            {ready
              ? `${formatDecimal(review.total)} baris siap diimport.`
              : `${formatDecimal(badRows)} dari ${formatDecimal(review.total)} baris bermasalah. Perbaiki di Excel, simpan, lalu unggah lagi. Belum ada data yang tersimpan.`}
          </p>
          <div style={{ overflowX: 'auto', border: '1px solid #E2E8F0', borderRadius: 8 }}>
            {ready ? (
              <table style={{ borderCollapse: 'collapse', width: '100%' }}>
                <thead>
                  <tr>
                    {spec.columns.map((c) => (
                      <th key={c.field} style={TH}>
                        {c.header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {review.rows.slice(0, PREVIEW_ROWS).map((r) => (
                    <tr key={r.excelRow}>
                      {spec.columns.map((c) => (
                        <td key={c.field} style={TD}>
                          {r.cells[c.field]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table style={{ borderCollapse: 'collapse', width: '100%' }}>
                <thead>
                  <tr>
                    <th style={{ ...TH, width: 90 }}>Baris Excel</th>
                    <th style={{ ...TH, width: 160 }}>Kolom</th>
                    <th style={TH}>Masalah</th>
                  </tr>
                </thead>
                <tbody>
                  {review.issues.slice(0, ISSUES_SHOWN).map((i, n) => (
                    <tr key={n}>
                      <td style={TD}>{i.excelRow}</td>
                      <td style={TD}>{i.column}</td>
                      <td style={TD}>{i.message}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          {ready && review.total > PREVIEW_ROWS && <p style={{ margin: '8px 0 0', fontSize: 12, color: '#64748B' }}>Menampilkan {PREVIEW_ROWS} baris pertama.</p>}
          {!ready && review.issues.length > ISSUES_SHOWN && (
            <p style={{ margin: '8px 0 0', fontSize: 12, color: '#64748B' }}>
              Menampilkan {ISSUES_SHOWN} dari {formatDecimal(review.issues.length)} masalah.
            </p>
          )}
          {ready && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
              <button disabled={!!busy} onClick={() => void save()} style={{ ...BTN_PRIMARY, opacity: busy ? 0.6 : 1 }}>
                {busy === 'save' ? 'Mengimport…' : `Import ${formatDecimal(review.total)} ${spec.label}`}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
