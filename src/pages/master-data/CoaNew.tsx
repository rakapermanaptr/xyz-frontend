import { FieldError } from '../../shared/ui/FieldError';
import type { FieldEvent } from '../../logic/types';

export interface CoaNewVals {
  gotoCoaList: () => void;
  saveCoa: () => void;
  coaForm: { code: string; name: string; type: string; normal: string };
  coaH: Record<string, (e: FieldEvent) => void>;
  coaErr: Record<string, string> | undefined;
}

export function CoaNew({ v }: { v: CoaNewVals }) {
  return (
    <div>
      <button
        onClick={v.gotoCoaList}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          background: 'none',
          border: 'none',
          color: '#64748B',
          fontFamily: 'inherit',
          fontSize: 13,
          fontWeight: 600,
          cursor: 'pointer',
          padding: 0,
          marginBottom: 14,
        }}
      >
        ← Kembali ke daftar
      </button>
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
          <h1 style={{ margin: 0, fontSize: 23, fontWeight: 700, letterSpacing: -0.3 }}>Tambah Akun COA</h1>
          <p style={{ margin: '5px 0 0', fontSize: 13.5, color: '#94A3B8' }}>
            Buat akun buku besar baru · chart of account
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={v.gotoCoaList}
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
            onClick={v.saveCoa}
            style={{
              background: '#3B5BF6',
              color: '#fff',
              border: 'none',
              borderRadius: 7,
              padding: '10px 18px',
              fontFamily: 'inherit',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Simpan Akun
          </button>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, alignItems: 'start' }}>
        <div
          style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}
        >
          <div
            style={{ padding: '14px 20px', borderBottom: '1px solid #EEF2F6', fontSize: 14, fontWeight: 600 }}
          >
            Detail Akun
          </div>
          <div
            style={{
              padding: '20px 22px',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '16px 20px',
            }}
          >
            <div>
              <label
                style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
              >
                Kode Akun <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <input
                value={v.coaForm.code}
                onChange={v.coaH.code}
                placeholder="cth: 2000099"
                style={{
                  width: '100%',
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: 13,
                  padding: '9px 12px',
                  border: '1px solid #E2E8F0',
                  borderRadius: 7,
                  background: '#fff',
                  color: '#1E293B',
                }}
              />
              <FieldError msg={v.coaErr?.code} />
            </div>
            <div>
              <label
                style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
              >
                Saldo Normal
              </label>
              <select
                value={v.coaForm.normal}
                onChange={v.coaH.normal}
                style={{
                  width: '100%',
                  fontFamily: 'inherit',
                  fontSize: 13,
                  padding: '9px 12px',
                  border: '1px solid #E2E8F0',
                  borderRadius: 7,
                  background: '#fff',
                  color: '#1E293B',
                  cursor: 'pointer',
                }}
              >
                <option value="D">Debit</option>
                <option value="K">Kredit</option>
              </select>
              <FieldError msg={v.coaErr?.normal} />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label
                style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
              >
                Nama Akun <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <input
                value={v.coaForm.name}
                onChange={v.coaH.name}
                placeholder="cth: Cash In Bank BNI - IDR"
                style={{
                  width: '100%',
                  fontFamily: 'inherit',
                  fontSize: 13,
                  padding: '9px 12px',
                  border: '1px solid #E2E8F0',
                  borderRadius: 7,
                  background: '#fff',
                  color: '#1E293B',
                }}
              />
              <FieldError msg={v.coaErr?.name} />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label
                style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
              >
                Tipe Akun
              </label>
              <select
                value={v.coaForm.type}
                onChange={v.coaH.type}
                style={{
                  width: '100%',
                  fontFamily: 'inherit',
                  fontSize: 13,
                  padding: '9px 12px',
                  border: '1px solid #E2E8F0',
                  borderRadius: 7,
                  background: '#fff',
                  color: '#1E293B',
                  cursor: 'pointer',
                }}
              >
                <option value="Aset Lancar">Aset Lancar</option>
                <option value="Aset Tetap">Aset Tetap</option>
                <option value="Kewajiban">Kewajiban</option>
                <option value="Pendapatan">Pendapatan</option>
                <option value="HPP">HPP</option>
                <option value="Ekuitas">Ekuitas</option>
                <option value="Beban Operasional">Beban Operasional</option>
                <option value="Pendapatan Lain">Pendapatan Lain</option>
                <option value="Beban Lain">Beban Lain</option>
              </select>
              <FieldError msg={v.coaErr?.type} />
            </div>
          </div>
        </div>
        <div
          style={{
            background: '#F8FAFC',
            border: '1px solid #E2E8F0',
            borderRadius: 12,
            padding: '18px 20px',
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Konvensi Saldo Normal</div>
          <p style={{ margin: 0, fontSize: 12.5, lineHeight: '1.6', color: '#64748B' }}>
            Aset &amp; Beban umumnya bersaldo normal <strong>Debit</strong>. Kewajiban, Ekuitas &amp;
            Pendapatan bersaldo normal <strong>Kredit</strong>. Kode &amp; nama akun wajib diisi dan harus
            unik.
          </p>
          <div style={{ height: 1, background: '#E2E8F0', margin: '16px 0' }} />
          <p style={{ margin: 0, fontSize: 12, lineHeight: '1.6', color: '#94A3B8' }}>
            Akun baru langsung tampil di Trial Balance dan dapat dipilih saat membuat Jurnal Entry.
          </p>
        </div>
      </div>
    </div>
  );
}
