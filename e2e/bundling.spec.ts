import { expect, test, type Page } from '@playwright/test';
import { USERS, approve, dialogButton, docCode, heading, login, main, openDoc, sidebar } from './support/app.ts';

/**
 * Bundling item di PDF: item digabung ke induk di pratinjau, disimpan saat dicetak, total tetap.
 * Menulis ke DB dev (satu quotation). Screenshot ke E2E_SHOTS bila diisi.
 */
const SHOTS = process.env.E2E_SHOTS;
const shot = async (page: Page, name: string) => {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` });
};

test('bundling: item digabung ke induk hanya di PDF', async ({ browser }) => {
  const sari = await login(browser, USERS.dataEntry);
  const andi = await login(browser, USERS.spv);

  await sidebar(sari, 'Quotation').click();
  await main(sari).getByRole('button', { name: 'Buat Quotation' }).click();
  await expect(heading(sari)).toHaveText('Buat Quotation');
  for (const n of [1, 2, 3]) {
    if (n > 1) await main(sari).getByRole('button', { name: /Tambah (Baris|Item)/ }).click();
    await main(sari).getByLabel(`Item baris ${n}`).selectOption({ index: n });
    await main(sari).getByLabel(`Qty baris ${n}`).fill('1');
  }
  await main(sari).getByRole('button', { name: 'Submit ke SPV' }).click();
  await dialogButton(sari, 'Submit ke SPV').click();
  const code = await docCode(sari, 'QT');
  await approve(andi, 'Quotation', code, 'Disetujui');

  await openDoc(sari, 'Quotation', code);
  await main(sari).getByRole('button', { name: 'Cetak' }).click();
  const doc = sari.locator('#do-print-doc');
  const rows = doc.locator('tbody tr');
  await expect(rows).toHaveCount(3);
  const names = await rows.locator('td:nth-child(2) > div:first-child').allInnerTexts();
  const total = await doc.getByText('Total Penawaran').locator('..').innerText();

  await sari.getByRole('button', { name: 'Atur Bundling' }).click();
  const panel = sari.getByRole('region', { name: 'Atur bundling' });
  const toggle = (name: string) => panel.getByRole('switch', { name: `Tampilkan ${name} di PDF` });
  await expect(toggle(names[1])).toBeDisabled();
  await panel.getByLabel(`Jadikan ${names[0]} induk`).check();
  await toggle(names[1]).click();
  await toggle(names[2]).click();
  await expect(rows).toHaveCount(1);
  await expect(doc).not.toContainText(names[1]);
  await expect(doc.getByText('Total Penawaran').locator('..')).toHaveText(total.replace(/\n/g, ''));
  await sari.waitForTimeout(400);
  await shot(sari, 'b1-panel');

  // Mencetak menyimpan pengaturan dulu
  await sari.evaluate(`window.print = () => { window.printed = document.querySelectorAll('#do-print-doc tbody tr').length; }`);
  await sari.getByRole('button', { name: 'Cetak / Simpan PDF' }).click();
  await expect.poll(() => sari.evaluate('window.printed')).toBe(1);
  await expect(panel.getByRole('button', { name: 'Tersimpan' })).toBeDisabled();
  if (SHOTS) await sari.pdf({ path: `${SHOTS}/b2.pdf`, preferCSSPageSize: true });
  await sari.setViewportSize({ width: 390, height: 844 });
  await shot(sari, 'b3-mobile');
  await sari.setViewportSize({ width: 1440, height: 900 });
  await sari.getByRole('button', { name: 'Tutup', exact: true }).click();
  await expect(main(sari)).toContainText('2 item digabung ke item induk di PDF');
  await expect(main(sari)).toContainText(names[2]);

  // SPV melihat hasil yang sama, tanpa bisa mengubahnya
  await openDoc(andi, 'Quotation', code);
  await main(andi).getByRole('button', { name: 'Cetak' }).click();
  await expect(andi.locator('#do-print-doc tbody tr')).toHaveCount(1);
  await expect(andi.getByRole('button', { name: 'Atur Bundling' })).toHaveCount(0);

  // Buat PDF kembali rinci
  await main(sari).getByRole('button', { name: 'Cetak' }).click();
  await sari.getByRole('button', { name: 'Atur Bundling' }).click();
  await panel.getByRole('button', { name: 'Reset' }).click();
  await panel.getByRole('button', { name: 'Simpan', exact: true }).click();
  await expect(panel.getByRole('button', { name: 'Tersimpan' })).toBeVisible();
  await expect(rows).toHaveCount(3);
});
