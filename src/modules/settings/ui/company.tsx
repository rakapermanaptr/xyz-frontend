import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useApp } from '../../../app/context';
import { useFeedback } from '../../../app/feedback';
import { useCan } from '../../../app/session';
import { PrintLetterhead } from '../../../components/overlays/PrintLetterhead';
import { BTN_PRIMARY, BTN_SECONDARY, CARD, INPUT, invalid, LABEL } from '../../../shared/ui/controls';
import { ErrorBanner } from '../../../shared/ui/ErrorBanner';
import { FieldError } from '../../../shared/ui/FieldError';
import { PageMessage } from '../../../shared/ui/PageMessage';
import { useSubmit } from '../../../shared/ui/use-submit';
import { COMPANY_FIELDS, companyToForm, placeholderFields, sameCompany, type CompanyForm, type CompanyProfile } from '../domain/company';
import { settingsKeys } from './keys';

export function CompanyPage() {
  const { logic, services } = useApp();
  const company = useQuery({
    queryKey: settingsKeys.company,
    queryFn: () => services.settings.company(),
  });
  if (company.isLoading) return <PageMessage text="Memuat identitas perusahaan…" />;
  if (company.error || !company.data) return <PageMessage error={company.error} onBack={() => logic.navigate('dashboard')} />;
  // Remounts on a new version, so a reload after a conflict shows the latest data.
  return <CompanyEditor key={company.data.version} company={company.data} onReload={() => void company.refetch()} />;
}

function CompanyEditor({ company, onReload }: { company: CompanyProfile; onReload: () => void }) {
  const { services } = useApp();
  const qc = useQueryClient();
  const feedback = useFeedback();
  const canEdit = useCan()('user_management', 'full');
  const [form, setForm] = useState<CompanyForm>(() => companyToForm(company));
  const save = useSubmit(() => services.settings.saveCompany(form, company.version), {
    feedback,
    values: form,
    onSuccess: (c) => {
      qc.setQueryData(settingsKeys.company, c);
      qc.setQueryData(settingsKeys.brand, { name: c.name, logoText: c.logoText });
      // Cached print previews still carry the old letterhead.
      qc.removeQueries({ predicate: (q) => q.queryKey.includes('print') });
      feedback.toast('Identitas perusahaan disimpan', 'success');
    },
    refetch: onReload,
  });
  const dirty = !sameCompany(form, company);
  const placeholders = placeholderFields(company);

  const field = (k: keyof CompanyForm, opts: { hint?: string; multiline?: boolean; wide?: boolean } = {}) => {
    const props = {
      value: form[k],
      maxLength: COMPANY_FIELDS[k].max,
      disabled: !canEdit,
      onChange: (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value }),
    };
    const style = invalid(INPUT, !!save.errors[k]);
    return (
      <label style={opts.wide ? { gridColumn: '1 / -1' } : undefined}>
        <span style={LABEL}>{COMPANY_FIELDS[k].label}</span>
        {opts.multiline ? <textarea {...props} rows={2} style={{ ...style, resize: 'vertical' }} /> : <input {...props} style={style} />}
        {opts.hint && <div style={{ marginTop: 4, fontSize: 12, color: '#64748B' }}>{opts.hint}</div>}
        <FieldError msg={save.errors[k]} />
      </label>
    );
  };
  const grid = { ...CARD, display: 'grid', gridTemplateColumns: 'var(--stack-sm, 1fr 1fr)', gap: '16px 20px', maxWidth: 820 };
  const heading = { gridColumn: '1 / -1', margin: 0, fontSize: 15, fontWeight: 600 };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, marginBottom: 20 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>Identitas Perusahaan</h1>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: '#64748B' }}>Dipakai di Quotation, Surat Jalan, Invoice, dan halaman login</p>
        </div>
        {canEdit && (
          <div className="form-actions" style={{ display: 'flex', gap: 8 }}>
            <button disabled={!dirty || save.busy} onClick={() => setForm(companyToForm(company))} style={{ ...BTN_SECONDARY, opacity: dirty ? 1 : 0.5 }}>
              Batalkan
            </button>
            <button disabled={!dirty || save.busy} onClick={() => void save.run()} style={{ ...BTN_PRIMARY, opacity: dirty && !save.busy ? 1 : 0.5 }}>
              Simpan Perubahan
            </button>
          </div>
        )}
      </div>
      <ErrorBanner error={save.banner} onClose={save.clearBanner} />
      {placeholders.length > 0 && (
        <div role="status" style={{ maxWidth: 820, boxSizing: 'border-box', marginBottom: 16, padding: '12px 16px', border: '1px solid #FDE68A', borderRadius: 8, background: '#FFFBEB', color: '#92400E', fontSize: 13 }}>
          {placeholders.join(' dan ')} masih data contoh. Ganti dengan data resmi sebelum mengirim dokumen ke customer.
        </div>
      )}
      <div style={grid}>
        <h2 style={heading}>Kop dokumen</h2>
        {field('name')}
        {field('logoText', { hint: 'Maksimal 4 karakter' })}
        {field('address', { multiline: true, wide: true })}
        {field('phone')}
        {field('npwp', { hint: 'Format 00.000.000.0-000.000 atau 15–16 angka' })}
      </div>
      <div style={grid}>
        <h2 style={heading}>Rekening pembayaran di Invoice</h2>
        {field('bankName')}
        {field('bankAccountNo')}
        {field('bankAccountName')}
      </div>
      <div style={{ ...CARD, maxWidth: 820, boxSizing: 'border-box' }}>
        <h2 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 600 }}>Pratinjau kop</h2>
        <PrintLetterhead company={form} />
      </div>
    </div>
  );
}
