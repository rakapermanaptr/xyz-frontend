import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import { useFeedback } from '../../../app/feedback';
import { BTN_PRIMARY, BTN_SECONDARY, CARD, INPUT, invalid } from '../../../shared/ui/controls';
import { ErrorBanner } from '../../../shared/ui/ErrorBanner';
import { FieldError } from '../../../shared/ui/FieldError';
import { PageMessage } from '../../../shared/ui/PageMessage';
import { useSubmit } from '../../../shared/ui/use-submit';
import { useAccounts } from '../../master-data';
import { accountsFor, filledCount, groupFunctions, mapToForm, sameMap, type AccountOption, type PostingFunction, type PostingMap } from '../domain/posting-map';
import { settingsKeys } from './keys';

/** Admin picks which COA account each automatic journal posts to. */
export function PostingMapPage() {
  const { logic, services } = useApp();
  // Always fresh: a journal posted since the last visit may have locked an account.
  const map = useQuery({ queryKey: settingsKeys.postingMap, queryFn: () => services.settings.postingMap(), staleTime: 0, gcTime: 0 });
  const accounts = useAccounts();
  if (map.isLoading || accounts.isLoading) return <PageMessage text="Memuat pemetaan akun…" />;
  const error = map.error ?? accounts.error;
  if (error || !map.data || !accounts.data) return <PageMessage error={error} onBack={() => logic.navigate('dashboard')} />;
  return <PostingMapEditor map={map.data} accounts={accounts.data} />;
}

function PostingMapEditor({ map, accounts }: { map: PostingMap; accounts: AccountOption[] }) {
  const { logic, services } = useApp();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const saved = mapToForm(map.data);
  const [form, setForm] = useState(saved);
  const save = useSubmit(() => services.settings.savePostingMap(form), {
    feedback,
    values: form,
    onSuccess: (m) => {
      qc.setQueryData(settingsKeys.postingMap, m);
      // Mapped accounts became system accounts.
      void qc.invalidateQueries({ queryKey: ['accounts'] });
      feedback.toast('Pemetaan akun disimpan', 'success');
    },
  });
  const dirty = !sameMap(form, saved);

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, marginBottom: 20 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>Pemetaan Akun</h1>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: '#64748B' }}>Akun COA yang dipakai jurnal otomatis · {filledCount(form)} dari {map.data.length} terisi</p>
        </div>
        <div className="form-actions" style={{ display: 'flex', gap: 8 }}>
          <button disabled={!dirty || save.busy} onClick={() => setForm(saved)} style={{ ...BTN_SECONDARY, opacity: dirty ? 1 : 0.5 }}>
            Batalkan
          </button>
          <button disabled={!dirty || save.busy} onClick={() => void save.run()} style={{ ...BTN_PRIMARY, opacity: dirty && !save.busy ? 1 : 0.5 }}>
            Simpan Pemetaan
          </button>
        </div>
      </div>
      <ErrorBanner error={save.banner} onClose={save.clearBanner} />
      {!map.complete && (
        <div role="status" style={{ maxWidth: 820, boxSizing: 'border-box', marginBottom: 16, padding: '12px 16px', border: '1px solid #FDE68A', borderRadius: 8, background: '#FFFBEB', color: '#92400E', fontSize: 13 }}>
          {accounts.length === 0 ? (
            <>
              COA masih kosong. Masukkan akun lebih dulu, lalu kembali ke halaman ini.{' '}
              <button onClick={() => logic.navigate('import')} style={{ border: 'none', background: 'none', padding: 0, font: 'inherit', fontWeight: 600, color: '#92400E', textDecoration: 'underline', cursor: 'pointer' }}>
                Buka Import Data
              </button>
            </>
          ) : (
            'Transaksi yang membuat jurnal ditolak sampai semua akun dipilih dan disimpan.'
          )}
        </div>
      )}
      {groupFunctions(map.data).map((g) => (
        <section key={g.title} style={{ ...CARD, maxWidth: 820, boxSizing: 'border-box' }}>
          <h2 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>{g.title}</h2>
          {g.items.map((f) => (
            <FunctionRow key={f.key} f={f} accounts={accounts} value={form[f.key]} error={save.errors[f.key]} onChange={(code) => setForm({ ...form, [f.key]: code })} />
          ))}
        </section>
      ))}
    </div>
  );
}

function FunctionRow({ f, accounts, value, error, onChange }: { f: PostingFunction; accounts: AccountOption[]; value: string; error?: string; onChange: (code: string) => void }) {
  const options = accountsFor(f, accounts);
  // The saved account stays visible even if it no longer fits.
  const current = accounts.find((a) => a.code === value);
  const shown = current && !options.includes(current) ? [current, ...options] : options;
  const needs = f.types.join(' atau ') + (f.normalSide ? `, saldo normal ${f.normalSide === 'D' ? 'Debit' : 'Kredit'}` : '');
  return (
    <label style={{ display: 'grid', gridTemplateColumns: 'var(--stack-sm, 1fr 1fr)', gap: '8px 20px', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #F1F5F9' }}>
      <span>
        <span style={{ display: 'block', fontSize: 13, fontWeight: 600 }}>{f.label}</span>
        <span style={{ display: 'block', marginTop: 2, fontSize: 12, color: '#64748B' }}>{f.usage}</span>
      </span>
      <span>
        <select value={value} disabled={f.locked} onChange={(e) => onChange(e.target.value)} style={invalid(INPUT, !!error)}>
          <option value="">Pilih akun…</option>
          {shown.map((a) => (
            <option key={a.code} value={a.code}>
              {a.code} · {a.name}
            </option>
          ))}
        </select>
        <FieldError msg={error} />
        {!error && (f.locked || shown.length === 0) && (
          <span style={{ display: 'block', marginTop: 4, fontSize: 12, color: '#64748B' }}>{f.locked ? 'Terkunci, sudah dipakai jurnal' : `Belum ada akun yang cocok: ${needs}`}</span>
        )}
      </span>
    </label>
  );
}
