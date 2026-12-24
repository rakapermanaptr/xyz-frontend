import { expect, test, type Page } from '@playwright/test';
import { USERS, approve, dialogButton, docCode, heading, login, main, openDoc } from './support/app.ts';

/**
 * Quotation sampai Sales Order: Data Entry membuat penawaran, SPV menyetujui, penawaran dikirim,
 * direvisi, disetujui lagi, diterima customer lalu dibuatkan SO Draft. Penawaran kedua ditandai kalah.
 *
 * Menulis ke DB dev (memakai customer & item aktif pertama di dropdown). Screenshot ke E2E_SHOTS bila diisi.
 */
const SHOTS = process.env.E2E_SHOTS;
const shot = async (page: Page, name: string) => {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true });
};

async function newQuotation(page: Page, submit: boolean): Promise<string> {
  await openList(page);
  await main(page).getByRole('button', { name: 'Buat Quotation' }).click();
  await expect(heading(page)).toHaveText('Buat Quotation');
  const item = main(page).getByLabel('Item baris 1');
  await item.selectOption({ index: 1 });
  await main(page).getByLabel('Qty baris 1').fill('2');
  await main(page).getByLabel('Diskon baris 1').fill('5');
  await shot(page, submit ? '01-form' : '01b-form');
  if (submit) {
    await main(page).getByRole('button', { name: 'Submit ke SPV' }).click();
    await dialogButton(page, 'Submit ke SPV').click();
  } else {
    await main(page).getByRole('button', { name: 'Simpan Draft' }).click();
  }
  return docCode(page, 'QT');
}

async function openList(page: Page) {
  await page.reload();
  await page.getByRole('navigation').getByRole('button', { name: 'Quotation', exact: true }).click();
  await expect(heading(page)).toHaveText('Quotation');
}

test('quotation: approval SPV, kirim, revisi, diterima, jadi SO; kalah dengan alasan', async ({ browser }) => {
  const sari = await login(browser, USERS.dataEntry);
  const andi = await login(browser, USERS.spv);

  // 1. Buat & submit
  const code = await newQuotation(sari, true);
  await expect(main(sari).getByRole('button', { name: 'Hapus' })).toHaveCount(0);
  await expect(main(sari)).toContainText('Syarat & Ketentuan');
  await shot(sari, '02-detail-waiting');

  // 2. SPV menyetujui dari halaman detail
  await approve(andi, 'Quotation', code, 'Disetujui');

  // 3. Cetak (hanya setelah disetujui), kirim ke customer, lalu revisi
  await openDoc(sari, 'Quotation', code);
  await main(sari).getByRole('button', { name: 'Cetak' }).click();
  const printDoc = sari.locator('#do-print-doc');
  await expect(printDoc).toContainText('PENAWARAN HARGA');
  await expect(printDoc).toContainText(code);
  await expect(printDoc).toContainText('Syarat & Ketentuan');
  await expect(printDoc).toContainText('Disetujui SPV: Andi Rahman');
  await expect(printDoc).toContainText(/Terbilang: .+ rupiah/i);
  await sari.waitForTimeout(400); // animasi muncul overlay
  await shot(sari, '02b-print');
  await sari.getByRole('button', { name: 'Tutup' }).click();
  await expect(printDoc).toHaveCount(0);

  await main(sari).getByRole('button', { name: 'Tandai Terkirim' }).click();
  await dialogButton(sari, 'Tandai Terkirim').click();
  await expect(main(sari)).toContainText('Terkirim');
  await shot(sari, '03-sent');

  await main(sari).getByRole('button', { name: 'Revisi', exact: true }).click();
  await dialogButton(sari, 'Buat Revisi').click();
  await expect(main(sari).getByText('Rev.1', { exact: true }).first()).toBeVisible();
  await expect(main(sari)).toContainText('Draft');
  await main(sari).getByRole('button', { name: 'Submit untuk Approval' }).click();
  await dialogButton(sari, 'Submit Dokumen').click();
  await expect(main(sari).getByRole('button', { name: 'Submit untuk Approval' })).toHaveCount(0);
  await expect(main(sari).getByText('Menunggu SPV', { exact: true }).first()).toBeVisible();
  await shot(sari, '04-rev1-waiting');

  // Revisi lama tetap bisa dibuka (hanya baca)
  await main(sari).getByRole('button', { name: /^Rev\.0/ }).click();
  await expect(main(sari)).toContainText('sudah direvisi (hanya baca)');
  await expect(main(sari).getByRole('button', { name: 'Tandai Terkirim' })).toHaveCount(0);

  // 4. SPV menyetujui revisi; customer setuju; buat SO
  await approve(andi, 'Quotation', code, 'Disetujui');
  await openDoc(sari, 'Quotation', code);
  await main(sari).getByRole('button', { name: 'Diterima Customer' }).click();
  await dialogButton(sari, 'Ya, Diterima').click();
  await expect(main(sari)).toContainText('Diterima');
  await main(sari).getByRole('button', { name: 'Buat Sales Order' }).click();
  await dialogButton(sari, 'Buat Sales Order').click();
  const so = await docCode(sari, 'SO');
  await expect(main(sari)).toContainText('Draft');
  await expect(main(sari)).toContainText('Dari Quotation');
  await expect(main(sari).getByRole('button', { name: `${code} · Rev.1` })).toBeVisible();

  // Harga di SO diubah: baris ditandai beda dari quotation
  await main(sari).getByRole('button', { name: 'Edit Dokumen' }).click();
  await main(sari).locator('tbody tr').first().locator('input').nth(1).fill('9000000');
  await main(sari).getByRole('button', { name: 'Simpan Perubahan' }).click();
  await expect(main(sari)).toContainText(/beda dari quotation: harga .+ → 9\.000\.000/);
  await shot(sari, '05-so');

  // Tautan kembali ke quotation asal
  await main(sari).getByRole('button', { name: `${code} · Rev.1` }).click();
  await expect(heading(sari)).toHaveText(code);

  await openDoc(sari, 'Quotation', code);
  await expect(main(sari)).toContainText('Jadi SO');
  await expect(main(sari)).toContainText(so);
  await shot(sari, '06-converted');
  await sari.setViewportSize({ width: 390, height: 844 });
  await shot(sari, '06m-converted-mobile');
  await sari.setViewportSize({ width: 1440, height: 900 });

  // 5. Penawaran kedua: disetujui lalu kalah
  const lost = await newQuotation(sari, true);
  await approve(andi, 'Quotation', lost, 'Disetujui');
  await openDoc(sari, 'Quotation', lost);
  await main(sari).getByRole('button', { name: 'Kalah', exact: true }).click();
  await sari.locator('textarea').last().fill('Customer memilih kompetitor yang lebih murah');
  await dialogButton(sari, 'Tandai Kalah').click();
  await expect(main(sari)).toContainText('Kalah: Customer memilih kompetitor yang lebih murah');

  // 6. Draft bisa dihapus
  const draft = await newQuotation(sari, false);
  await main(sari).getByRole('button', { name: 'Hapus' }).click();
  await dialogButton(sari, 'Ya, Hapus').click();
  await expect(heading(sari)).toHaveText('Quotation');
  await main(sari).getByPlaceholder(/^Cari/).fill(draft);
  await expect(main(sari)).toContainText('Tidak ada Quotation yang cocok');
  await shot(sari, '07-list');
});
