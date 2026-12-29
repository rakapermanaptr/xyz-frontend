import { expect, test, type Page } from '@playwright/test';
import { USERS, approve, countPosts, dialogButton, docCode, fresh, go, heading, login, main, openDoc, periods, selectPeriod } from './support/app.ts';

/**
 * Siklus bisnis end-to-end: Admin input master data → pembelian → penjualan → retur & inventori
 * → akuntansi → closing. Semua dokumen bertanggal hari ini; uji closing memakai periode bulan lalu
 * karena periode berjalan belum boleh ditutup.
 *
 * Menulis ke DB dev. Data dibuat unik per run (nama berakhiran RUN), jadi aman diulang.
 * Harga: beli 5.000.000, jual 7.000.000, PPN 11%.
 */
const RUN = new Date().toLocaleString('sv-SE').replace(/\D/g, '').slice(4, 12); // MMDDhhmm (waktu lokal)
const SUPPLIER = `PT E2E Supplier ${RUN}`;
const CUSTOMER = `PT E2E Customer ${RUN}`;
const ITEM_NAME = `E2E Film Uji ${RUN}`;
const itemCode = `E2E-${RUN}`;
const CATEGORY = `KATEGORI ${RUN}`;
const API = process.env.E2E_API_URL ?? 'http://localhost:3000/api/v1';
const P = periods();

test('siklus bisnis: master data sampai closing', async ({ browser }) => {
  // Login dibatasi 5×/menit per IP: tepat 4 login di awal, lalu sesi dipakai ulang.
  const maria = await login(browser, USERS.admin);
  const sari = await login(browser, USERS.dataEntry);
  const andi = await login(browser, USERS.spv);
  const dewi = await login(browser, USERS.manager);

  let supCode = '';
  let custCode = '';
  let po = '';
  let grn1 = '';
  let ap = '';
  let so = '';
  let dOrder = '';
  let inv = '';
  let jvNov = '';

  const itemQty = async (page: Page) => {
    await fresh(page);
    await go(page, 'Inventory');
    await expect(main(page).locator('tbody tr').first()).toBeVisible(); // daftar sudah termuat
    const search = main(page).getByPlaceholder('Cari kode atau nama item...');
    const row = main(page).locator('tbody tr', { hasText: itemCode });
    await expect(async () => {
      await search.fill(itemCode);
      await expect(row).toBeVisible({ timeout: 2_000 });
    }).toPass({ timeout: 20_000 });
    return (await row.getByRole('cell').nth(4).innerText()).trim();
  };

  await test.step('1. Master data (Admin)', async () => {
    const m = main(maria);
    await go(maria, 'Supplier');
    await m.getByRole('button', { name: '+ Tambah Supplier' }).click();
    await m.getByPlaceholder('cth: PT Sumber Film Nusantara').fill(SUPPLIER);
    await m.getByPlaceholder('cth: Bambang Sutejo').fill('Tester E2E');
    await m.getByRole('button', { name: 'Simpan Supplier' }).click();
    await expect(heading(maria)).toHaveText(SUPPLIER);
    supCode = (await m.getByText(/^S-\d{5} · Aktif$/).innerText()).split(' ')[0];
    await m.getByRole('button', { name: 'Edit Supplier' }).click();
    await m.getByRole('combobox').filter({ hasText: 'Indonesia' }).selectOption({ label: 'Tiongkok' });
    await m.getByPlaceholder('cth: Shenzhen').fill('Shenzhen');
    await m.getByRole('button', { name: 'Simpan Perubahan' }).click();
    await expect(heading(maria)).toHaveText(SUPPLIER);
    await expect(m).toContainText('Tiongkok');
    await expect(m).toContainText('Shenzhen');

    await go(maria, 'Customer');
    await m.getByRole('button', { name: /Tambah Customer/ }).click();
    await m.getByPlaceholder('cth: PT Dealer Auto Prima').fill(CUSTOMER);
    await m.getByPlaceholder('cth: Andi Wijaya').fill('Tester E2E');
    await m.getByRole('spinbutton').fill('100000000');
    await m.getByRole('button', { name: 'Simpan Customer' }).click();
    await expect(heading(maria)).toHaveText(CUSTOMER);
    await expect(m).toContainText('Rp 100.000.000');
    custCode = (await m.getByText(/^C-\d{5} · Aktif$/).innerText()).split(' ')[0];
    await m.getByRole('button', { name: 'Edit Customer' }).click();
    await expect(m.getByPlaceholder('cth: PT Dealer Auto Prima')).toHaveValue(CUSTOMER);
    await m.getByPlaceholder('cth: 021-7280-1199').fill('021-555-0101');
    await m.getByRole('button', { name: 'Simpan Perubahan' }).click();
    await expect(heading(maria)).toHaveText(CUSTOMER);
    await expect(m).toContainText('021-555-0101');
    await expect(m).toContainText('Rp 100.000.000');

    // Kategori: tambah, tolak nama ganda, ganti nama, hapus yang tidak dipakai
    await go(maria, 'Kategori Item');
    const cat = (name: string) => m.locator('tbody tr').filter({ has: maria.getByRole('cell', { name, exact: true }) });
    const addCategory = async (name: string) => {
      await m.getByLabel('Kategori baru').fill(name);
      await m.getByRole('button', { name: 'Tambah', exact: true }).click();
    };
    await addCategory(`salah ${RUN}`);
    await expect(cat(`SALAH ${RUN}`)).toContainText('0 item');
    await addCategory(`Salah  ${RUN}`);
    await expect(m.getByRole('alert')).toContainText('sudah ada');
    await cat(`SALAH ${RUN}`).getByRole('button', { name: 'Ganti Nama' }).click();
    await m.getByLabel(`Nama baru SALAH ${RUN}`).fill(CATEGORY);
    await m.getByRole('button', { name: 'Simpan' }).click();
    await expect(cat(CATEGORY)).toBeVisible();
    await addCategory(`hapus ${RUN}`);
    await cat(`HAPUS ${RUN}`).getByRole('button', { name: 'Hapus' }).click();
    await m.getByRole('button', { name: 'Ya, Hapus' }).click();
    await expect(cat(`HAPUS ${RUN}`)).toHaveCount(0);

    await go(maria, 'Inventory');
    await m.getByRole('button', { name: '+ Tambah Item' }).click();
    await expect(m.getByLabel('Kategori')).toHaveValue('');
    await m.getByLabel('Kategori').selectOption(CATEGORY);
    const code = m.getByLabel('Kode Item');
    await expect(code).toHaveValue(''); // tidak ada kode otomatis
    await code.fill(`salah-${RUN}`);
    await m.getByPlaceholder('Nama lengkap barang').fill('Nama Salah');
    const nums = m.getByRole('spinbutton');
    await nums.nth(0).fill('2'); // titik reorder
    await nums.nth(1).fill('5000000'); // estimasi harga beli
    await nums.nth(2).fill('7000000'); // harga jual
    await m.getByRole('button', { name: 'Simpan Item' }).click();
    await expect(heading(maria)).toHaveText('Listing Inventory');
    // Salah ketik kode dan nama: koreksi dari daftar, kembali ke daftar
    const typo = m.locator('tbody tr', { hasText: `SALAH-${RUN}` });
    await typo.getByRole('button', { name: 'Edit' }).click();
    await m.getByLabel('Kode Item').fill(itemCode.toLowerCase());
    await m.getByPlaceholder('Nama lengkap barang').fill(ITEM_NAME);
    await m.getByRole('button', { name: 'Simpan Perubahan' }).click();
    await expect(heading(maria)).toHaveText('Listing Inventory');
    await expect(m.locator('tbody tr', { hasText: itemCode })).toContainText(ITEM_NAME); // tanpa muat ulang
    await expect(typo).toHaveCount(0);
    expect(await itemQty(maria)).toBe('0');

    // Kategori nonaktif: hilang dari form Tambah, tetap ada di filter dan di item lama
    await go(maria, 'Kategori Item');
    await expect(cat(CATEGORY)).toContainText('1 item');
    await expect(cat(CATEGORY).getByRole('button', { name: 'Hapus' })).toHaveCount(0);
    await cat(CATEGORY).getByRole('button', { name: 'Nonaktifkan' }).click();
    await expect(cat(CATEGORY)).toContainText('Nonaktif');
    await go(maria, 'Inventory');
    await expect(m.getByRole('option', { name: `${CATEGORY} (nonaktif)` })).toHaveCount(1);
    await m.getByRole('button', { name: '+ Tambah Item' }).click();
    await expect(m.getByLabel('Kategori').getByRole('option', { name: 'UPS', exact: true })).toHaveCount(1);
    await expect(m.getByLabel('Kategori').getByRole('option', { name: CATEGORY })).toHaveCount(0);

    // 1.5 Data Entry tidak boleh menambah master data
    await go(sari, 'Supplier');
    await expect(main(sari).getByRole('heading', { name: 'Supplier' })).toBeVisible();
    await expect(main(sari).getByRole('button', { name: '+ Tambah Supplier' })).toHaveCount(0);
    await expect(sari.getByRole('navigation').getByRole('button', { name: 'Kategori Item' })).toHaveCount(0);
    await go(sari, 'Inventory');
    await expect(main(sari).locator('tbody tr').first()).toBeVisible();
    await expect(main(sari).getByRole('button', { name: 'Edit' })).toHaveCount(0);
    await expect(main(sari).getByRole('button', { name: '+ Tambah Item' })).toHaveCount(0);
  });

  await test.step('2a. Purchase Order: tolak → revisi → approve 2 level', async () => {
    const m = main(sari);
    await go(sari, 'Purchase Order');
    await m.getByRole('button', { name: 'Buat Purchase Order' }).click();
    await m.getByRole('combobox').first().selectOption({ label: `${supCode} · ${SUPPLIER}` });
    await m.getByPlaceholder('Catatan untuk supplier (opsional)...').fill(`E2E PO ${RUN}`);
    const row = m.locator('tbody tr').first();
    await row.getByRole('combobox').selectOption({ label: `${itemCode} · ${ITEM_NAME}` });
    await row.getByRole('spinbutton').nth(0).fill('10');
    await row.getByRole('spinbutton').nth(1).fill('5000000');
    await expect(m).toContainText('Rp 55.500.000');
    await m.getByRole('button', { name: 'Submit PO' }).click();
    await dialogButton(sari, 'Submit untuk Approval').click();
    po = await docCode(sari, 'PO');
    await expect(m).toContainText('Menunggu SPV');

    // SPV menolak: catatan < 10 karakter ditolak validasi, lalu catatan valid
    await openDoc(andi, 'Purchase Order', po);
    await main(andi).getByRole('button', { name: 'Tolak' }).click();
    const note = andi.getByPlaceholder('Jelaskan alasan penolakan (min. 10 karakter)...');
    await note.fill('kurang');
    await dialogButton(andi, 'Tolak Dokumen').click();
    await expect(andi.getByText('Catatan minimal 10 karakter')).toBeVisible();
    await note.fill('Harga perlu dicek ulang dengan penawaran supplier');
    await dialogButton(andi, 'Tolak Dokumen').click();
    await expect(main(andi)).toContainText('Ditolak oleh Andi Rahman (SPV)');

    // Data Entry revisi & resubmit
    await openDoc(sari, 'Purchase Order', po);
    await expect(m).toContainText('Ditolak');
    await m.getByRole('button', { name: 'Revisi & Resubmit' }).click();
    await sari.getByPlaceholder('cth: Harga sudah dikoreksi sesuai catatan SPV.').fill('Harga sudah dicek, sesuai penawaran supplier');
    await dialogButton(sari, 'Resubmit').click();
    await expect(m).toContainText('Menunggu SPV');

    await approve(andi, 'Purchase Order', po, 'Menunggu Manager');
    await approve(dewi, 'Purchase Order', po, 'Disetujui');
    await expect(main(dewi)).toContainText('Disetujui — dokumen final');
  });

  await test.step('2b. GRN: over-receipt ditolak, terima 6 + 4, konfirmasi idempoten', async () => {
    const m = main(sari);
    const newGrn = async () => {
      await fresh(sari);
      await go(sari, 'Goods Receipt Note');
      await m.getByRole('button', { name: /Buat/ }).first().click();
      await m.getByRole('combobox').first().selectOption({ label: `${po} · ${SUPPLIER}` });
    };
    const saveGrn = async () => {
      await m.getByRole('button', { name: 'Simpan GRN' }).click();
      await dialogButton(sari, 'Ya, Simpan GRN').click();
    };

    await newGrn();
    await m.getByRole('spinbutton').fill('11');
    await expect(m).toContainText('Lebih');
    await saveGrn();
    await expect(sari.getByText('Periksa kembali isian yang ditandai.')).toBeVisible();
    await expect(heading(sari)).toHaveText('Buat Goods Receipt Note');

    await m.getByRole('spinbutton').fill('6');
    await saveGrn();
    grn1 = await docCode(sari, 'GRN');
    await m.getByRole('button', { name: 'Konfirmasi GRN' }).click();
    const posts = await countPosts(sari, '/confirm', () => dialogButton(sari, 'Ya, Konfirmasi GRN').dblclick());
    expect(posts, 'klik ganda konfirmasi GRN hanya 1 request').toBe(1);
    await expect(m).toContainText('Dikonfirmasi');

    await newGrn();
    await expect(m.getByRole('spinbutton')).toHaveValue('4'); // sisa PO terisi otomatis
    await saveGrn();
    await docCode(sari, 'GRN');
    await m.getByRole('button', { name: 'Konfirmasi GRN' }).click();
    await dialogButton(sari, 'Ya, Konfirmasi GRN').click();
    await expect(m).toContainText('Dikonfirmasi');

    expect(await itemQty(sari)).toBe('10');
  });

  await test.step('2c. Account Payable: approve 2 level, lebih bayar ditolak, lunas', async () => {
    const m = main(sari);
    await fresh(sari);
    await go(sari, 'Account Payable');
    await m.getByRole('button', { name: /Buat/ }).first().click();
    await m.getByRole('combobox').first().selectOption({ label: `${supCode} · ${SUPPLIER}` });
    await m.getByRole('button', { name: 'Pilih Semua' }).click();
    await expect(m).toContainText('2 GRN');
    await expect(m).toContainText('Rp 55.500.000');
    await m.getByRole('button', { name: 'Terbitkan AP' }).click();
    await dialogButton(sari, 'Terbitkan AP').click();
    ap = await docCode(sari, 'AP');
    await expect(m).toContainText(grn1);

    await approve(andi, 'Account Payable', ap, 'Menunggu Manager');
    await approve(dewi, 'Account Payable', ap, 'Open');

    await openDoc(sari, 'Account Payable', ap);
    await m.getByRole('button', { name: 'Bayar / Catat Pembayaran' }).click();
    const amount = sari.getByRole('spinbutton').last();
    await amount.fill('60000000');
    await sari.getByRole('combobox').last().selectOption({ label: '2000011 · Cash In Bank BCA - IDR' });
    await dialogButton(sari, 'Simpan Pembayaran').click();
    await expect(sari.getByText('Jumlah pembayaran melebihi sisa tagihan')).toBeVisible();

    await amount.fill('55500000');
    await sari.getByPlaceholder('No. transaksi / giro').fill(`TRF-${RUN}-AP`);
    const posts = await countPosts(sari, '/payments', () => dialogButton(sari, 'Simpan Pembayaran').dblclick());
    expect(posts, 'klik ganda simpan pembayaran hanya 1 request').toBe(1);
    await expect(m).toContainText('Lunas');
  });

  await test.step('3a. Sales Order: stok kurang & plafon ditolak, lalu approve 2 level', async () => {
    const m = main(sari);
    const line = () => m.locator('tbody tr').first().getByRole('spinbutton');
    const submit = async () => {
      await m.getByRole('button', { name: 'Submit untuk Approval' }).click();
      await dialogButton(sari, /^Submit/).click();
    };
    const edit = async (qty: string, price: string) => {
      await m.getByRole('button', { name: 'Edit Dokumen' }).click();
      await line().nth(0).fill(qty);
      await line().nth(1).fill(price);
      await m.getByRole('button', { name: 'Simpan Perubahan' }).click();
      await expect(m.getByRole('button', { name: 'Submit untuk Approval' })).toBeVisible();
    };

    await fresh(sari);
    await go(sari, 'Sales Order');
    await m.getByRole('button', { name: /Buat/ }).first().click();
    await m.getByRole('combobox').first().selectOption({ label: `${custCode} · ${CUSTOMER}` });
    await m.locator('tbody tr').first().getByRole('combobox').selectOption({ label: `${itemCode} · ${ITEM_NAME}` });
    await expect(line().nth(1)).toHaveValue(/^7000000/); // harga jual terisi dari master
    await line().nth(0).fill('15');
    await expect(m).toContainText('Stok tersedia 10, Anda input 15');
    await m.getByRole('button', { name: 'Submit SO' }).click();
    await dialogButton(sari, 'Submit untuk Approval').click();
    await expect(sari.getByText(/submit gagal: Stok tidak cukup/)).toBeVisible();
    so = await docCode(sari, 'SO');

    await edit('10', '10000000'); // 111 jt > plafon 100 jt
    await submit();
    await expect(sari.getByText(/Melebihi plafon kredit customer sebesar Rp 11\.000\.000/)).toBeVisible();

    await edit('8', '7000000'); // 62.160.000
    await submit();
    await expect(m).toContainText('Menunggu SPV');
    await expect(m).toContainText('Rp 62.160.000');

    await approve(andi, 'Sales Order', so, 'Menunggu Manager');
    await approve(dewi, 'Sales Order', so, 'Approved');
  });

  await test.step('3b. Delivery Order → Invoice (approve SPV) → bayar sebagian', async () => {
    const m = main(sari);
    await fresh(sari);
    await go(sari, 'Delivery Order');
    await m.getByRole('button', { name: /Buat/ }).first().click();
    await m.getByRole('combobox').first().selectOption({ label: `${so} · ${CUSTOMER}` });
    await m.getByPlaceholder('Nama driver').fill('Driver E2E');
    await m.getByPlaceholder('B 1234 XYZ').fill('B 1234 E2E');
    await m.getByRole('button', { name: 'Terbitkan DO' }).click();
    await dialogButton(sari, 'Ya, Simpan DO').click();
    dOrder = await docCode(sari, 'DO');
    await m.getByRole('button', { name: 'Terbitkan DO' }).click();
    await dialogButton(sari, 'Ya, Terbitkan DO').click();
    await expect(m).toContainText('Dalam Pengiriman');
    await m.getByRole('button', { name: 'Tandai Terkirim' }).click();
    await dialogButton(sari, 'Tandai Terkirim').click();
    await expect(m.getByRole('button', { name: 'Konfirmasi Penerimaan' })).toBeVisible();
    await m.getByRole('button', { name: 'Konfirmasi Penerimaan' }).click();
    await dialogButton(sari, 'Ya, Konfirmasi').click();
    await expect(m.getByRole('button', { name: 'Buat Invoice' })).toBeVisible();
    expect(await itemQty(sari)).toBe('2');

    await openDoc(sari, 'Delivery Order', dOrder);
    await m.getByRole('button', { name: 'Buat Invoice' }).click();
    await m.getByRole('combobox').first().selectOption({ label: `${dOrder} · ${CUSTOMER}` });
    await expect(m).toContainText('Rp 62.160.000');
    await m.getByRole('button', { name: 'Terbitkan Invoice' }).click();
    await dialogButton(sari, 'Terbitkan Invoice').click();
    inv = await docCode(sari, 'INV');
    await expect(m).toContainText('Menunggu SPV');

    await approve(andi, 'Invoice / AR', inv, 'Outstanding'); // invoice cukup 1 level

    await openDoc(sari, 'Invoice / AR', inv);
    await m.getByRole('button', { name: 'Catat Pembayaran', exact: true }).click();
    await sari.getByRole('spinbutton').last().fill('30000000');
    await sari.getByRole('combobox').last().selectOption({ label: '2000011 · Cash In Bank BCA - IDR' });
    await sari.getByPlaceholder('No. transaksi / giro').fill(`TRF-${RUN}-AR1`);
    await dialogButton(sari, 'Simpan Pembayaran').click();
    await expect(m).toContainText('Terbayar Sebagian');
    await expect(m).toContainText('Rp 32.160.000');
  });

  await test.step('4. Nota kredit retur 1, pelunasan, stock opname −1', async () => {
    const m = main(sari);
    await fresh(sari);
    await go(sari, 'Nota Kredit');
    await m.getByRole('button', { name: 'Buat Nota Kredit' }).click();
    await m.getByRole('combobox').first().selectOption({ label: `${inv} — ${CUSTOMER} (sisa Rp 32.160.000)` });
    await m.getByRole('spinbutton').fill('7770000');
    await m.getByPlaceholder('Jelaskan detail kesalahan yang dikoreksi...').fill('Retur 1 roll E2E, kemasan rusak');
    await m.locator('tbody tr', { hasText: itemCode }).getByRole('textbox').fill('1');
    await m.getByRole('button', { name: 'Simpan Nota Kredit' }).click();
    await docCode(sari, 'CN');
    await expect(m).toContainText('Rp 24.390.000');
    await m.getByRole('button', { name: 'Posting ke Jurnal' }).click();
    await expect(m.getByRole('button', { name: 'Posting ke Jurnal' })).toHaveCount(0);
    expect(await itemQty(sari)).toBe('3');

    await openDoc(sari, 'Invoice / AR', inv);
    await m.getByRole('button', { name: 'Catat Pembayaran', exact: true }).click();
    await expect(sari.getByRole('spinbutton').last()).toHaveValue(/^24390000/);
    await sari.getByRole('combobox').last().selectOption({ label: '2000011 · Cash In Bank BCA - IDR' });
    await sari.getByPlaceholder('No. transaksi / giro').fill(`TRF-${RUN}-AR2`);
    await dialogButton(sari, 'Simpan Pembayaran').click();
    await expect(m).toContainText('Lunas');

    await fresh(sari);
    await go(sari, 'Stock Opname');
    await m.getByRole('button', { name: /Buat|Tambah|Baru|Mulai/ }).first().click();
    await m.getByPlaceholder('cth. Opname rutin akhir bulan').fill(`Opname E2E ${RUN}`);
    const row = m.locator('tbody tr', { hasText: itemCode });
    await row.getByRole('spinbutton').fill('2');
    await expect(row).toContainText('−Rp 5.000.000');
    await m.getByRole('button', { name: 'Mulai Opname' }).click();
    await dialogButton(sari, 'Ya, Mulai Opname').click();
    const opn = await docCode(sari, 'OPN');
    await m.getByRole('button', { name: 'Submit untuk Approval' }).click();
    await dialogButton(sari, 'Submit Dokumen').click();
    await expect(m).toContainText('Menunggu SPV');
    await approve(andi, 'Stock Opname', opn, 'Selesai'); // opname cukup 1 level
    expect(await itemQty(sari)).toBe('2');
  });

  const newJournal = async (date: string | null, ref: string, desc: string, debit: string, credit: string) => {
    const m = main(sari);
    await fresh(sari);
    await go(sari, 'Jurnal Entry');
    await m.getByRole('button', { name: /Buat/ }).first().click();
    if (date) await m.locator('input[type=date]').first().fill(date);
    await m.getByPlaceholder('cth. No. bukti bank').fill(ref);
    await m.getByPlaceholder('cth. Biaya listrik kantor Juni 2026').fill(desc);
    const rows = m.locator('tbody tr');
    await rows.nth(0).getByRole('combobox').selectOption({ label: '40000010 · Utilities Expense' });
    await rows.nth(0).getByRole('textbox').nth(0).fill(debit);
    await rows.nth(1).getByRole('combobox').selectOption({ label: '2000001 · Cash In Hand' });
    await rows.nth(1).getByRole('textbox').nth(1).fill(credit);
  };
  const saveAndSubmitJournal = async () => {
    const m = main(sari);
    await m.getByRole('button', { name: 'Simpan Draft' }).click();
    const code = await docCode(sari, 'JV');
    await m.getByRole('button', { name: 'Submit untuk Approval' }).click();
    await dialogButton(sari, /^Submit/).click();
    await expect(m).toContainText('Menunggu SPV');
    return code;
  };

  await test.step('5. Jurnal manual (tidak balance ditolak) dan penyusutan bulan berjalan', async () => {
    const m = main(sari);
    await newJournal(null, `BKK-${RUN}`, `Biaya listrik kantor ${P.current.label} (E2E ${RUN})`, '1000000', '900000');
    await expect(m).toContainText('Jurnal belum balance');
    await m.getByRole('button', { name: 'Simpan Draft' }).click();
    await expect(heading(sari)).toHaveText('Buat Jurnal Entry');

    await m.locator('tbody tr').nth(1).getByRole('textbox').nth(1).fill('1000000');
    const jv = await saveAndSubmitJournal();
    await approve(andi, 'Jurnal Entry', jv, 'Menunggu Manager');
    await approve(dewi, 'Jurnal Entry', jv, 'Posted');

    const d = main(dewi);
    await fresh(dewi);
    await go(dewi, 'Aset Tetap');
    await d.getByRole('combobox').first().selectOption({ label: P.current.label });
    const run = d.getByRole('button', { name: 'Jalankan Penyusutan' });
    await dewi.waitForLoadState('networkidle');
    if (await run.isEnabled()) {
      const posts = await countPosts(dewi, '/depreciation-runs', () => run.dblclick());
      expect(posts, 'klik ganda penyusutan hanya 1 request').toBe(1);
      await expect(dewi.getByText(new RegExp(`Penyusutan ${P.current.label} diposting`))).toBeVisible();
    } else {
      test.info().annotations.push({ type: 'info', description: `Penyusutan ${P.current.label} sudah dijalankan pada run sebelumnya` });
    }
    await expect(d).toContainText('Sudah dijalankan');
    await expect(run).toBeDisabled();
  });

  await test.step('6. Laporan bulan berjalan seimbang', async () => {
    await fresh(dewi);
    await go(dewi, 'Trial Balance');
    await selectPeriod(dewi, P.current.label);
    await expect(main(dewi)).toContainText('Neraca seimbang');
    await go(dewi, 'Balance Sheet');
    await expect(main(dewi)).toContainText('Neraca seimbang');
    await go(dewi, 'Laporan P&L');
    await expect(main(dewi)).toContainText('Laba Kotor');
  });

  await test.step('7. Closing', async () => {
    // 7.1 Data Entry & SPV tidak punya tombol tutup periode
    for (const page of [sari, andi]) {
      await fresh(page);
      await go(page, 'Trial Balance');
      await selectPeriod(page, P.current.label);
      await expect(main(page).getByRole('button', { name: /Tutup Periode|Buka Kembali/ })).toHaveCount(0);
    }

    // 7.2 Periode berjalan belum berakhir → ditolak
    const d = main(dewi);
    await fresh(dewi);
    await go(dewi, 'Trial Balance');
    expect(await selectPeriod(dewi, P.current.label)).toBe('Terbuka');
    await d.getByRole('button', { name: 'Tutup Periode' }).click();
    await d.getByRole('button', { name: 'Ya, Tutup' }).click();
    await expect(dewi.getByText(`Periode ${P.current.label} belum berakhir dan belum bisa ditutup`)).toBeVisible();
    await d.getByRole('button', { name: 'Batal' }).click();

    // 7.3 Tutup periode bulan lalu
    let status = await selectPeriod(dewi, P.previous.label);
    if (status === 'Belum ada transaksi') {
      // Temuan: UI menyembunyikan tombol tutup untuk periode tanpa transaksi, padahal API mendukungnya.
      test.info().annotations.push({ type: 'temuan', description: `Tombol Tutup Periode tidak muncul untuk ${P.previous.label} (belum ada transaksi); ditutup lewat API` });
      const res = await dewi.evaluate(async ({ id, api }) => {
        const r = await fetch(`${api}/auth/refresh`, { method: 'POST', credentials: 'include' });
        const { accessToken } = (await r.json()) as { accessToken: string };
        const c = await fetch(`${api}/periods/${id}/close`, { method: 'POST', headers: { authorization: `Bearer ${accessToken}` } });
        return c.status;
      }, { id: P.previous.id, api: API });
      expect(res).toBe(200);
      await fresh(dewi);
      await go(dewi, 'Trial Balance');
      status = await selectPeriod(dewi, P.previous.label);
    } else if (status === 'Terbuka') {
      await d.getByRole('button', { name: 'Tutup Periode' }).click();
      await d.getByRole('button', { name: 'Ya, Tutup' }).click();
      await expect(dewi.getByText(new RegExp(`Periode ${P.previous.label} ditutup`))).toBeVisible();
      status = await selectPeriod(dewi, P.previous.label);
    }
    expect(status).toMatch(/^Ditutup/);
    // 7.5 Periode tertutup hanya bisa dibuka kembali, tidak ditutup ulang
    await expect(d.getByRole('button', { name: 'Tutup Periode' })).toHaveCount(0);
    await expect(d.getByRole('button', { name: 'Buka Kembali Periode' })).toBeVisible();

    // 7.4 Jurnal bertanggal di periode tertutup: draft boleh, posting ditolak
    await newJournal(P.previous.lastDay, `BKK-${RUN}-TUTUP`, `Uji periode tutup ${P.previous.label} (E2E ${RUN})`, '100000', '100000');
    jvNov = await saveAndSubmitJournal();
    await approve(andi, 'Jurnal Entry', jvNov, 'Menunggu Manager');
    await openDoc(dewi, 'Jurnal Entry', jvNov);
    await d.getByRole('button', { name: /^Setujui/ }).click();
    await dialogButton(dewi, 'Setujui').click();
    await expect(dewi.getByText(`Periode ${P.previous.label} sudah ditutup; tidak bisa posting di tanggal tersebut`)).toBeVisible();

    // 7.6 Admin membuka kembali periode
    const a = main(maria);
    await fresh(maria);
    await go(maria, 'Trial Balance');
    expect(await selectPeriod(maria, P.previous.label)).toMatch(/^Ditutup/);
    await a.getByRole('button', { name: 'Buka Kembali Periode' }).click();
    await a.getByRole('button', { name: 'Ya, Buka' }).click();
    expect(await selectPeriod(maria, P.previous.label)).toBe('Terbuka');

    // Bersih-bersih: jurnal uji periode tutup ditolak Manager, tidak diposting ke bulan lalu
    await openDoc(dewi, 'Jurnal Entry', jvNov);
    await d.getByRole('button', { name: 'Tolak' }).click();
    await dewi.getByPlaceholder('Jelaskan alasan penolakan (min. 10 karakter)...').fill('Jurnal uji periode tutup E2E, tidak diposting');
    await dialogButton(dewi, 'Tolak Dokumen').click();
    await expect(d).toContainText('Ditolak');
  });
});
