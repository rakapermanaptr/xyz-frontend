import { expect, type Browser, type Locator, type Page } from '@playwright/test';

export const PASSWORD = process.env.E2E_PASSWORD ?? 'xyz2026';

export const USERS = {
  admin: 'maria.lim@ptxyz.co.id',
  dataEntry: 'sari.wulandari@ptxyz.co.id',
  spv: 'andi.rahman@ptxyz.co.id',
  manager: 'dewi.kusuma@ptxyz.co.id',
} as const;

const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

/** Current and previous accounting period, as the period pickers label them. */
export function periods(today = new Date()) {
  const y = today.getFullYear();
  const m = today.getMonth();
  const prevY = m === 0 ? y - 1 : y;
  const prevM = m === 0 ? 11 : m - 1;
  const lastDayPrev = new Date(prevY, prevM + 1, 0).getDate();
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    current: { label: `${MONTHS[m]} ${y}`, id: `${y}-${pad(m + 1)}` },
    previous: { label: `${MONTHS[prevM]} ${prevY}`, id: `${prevY}-${pad(prevM + 1)}`, lastDay: `${prevY}-${pad(prevM + 1)}-${pad(lastDayPrev)}` },
  };
}

/** One browser context per user, logged in through the login screen. */
export async function login(browser: Browser, email: string): Promise<Page> {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto('/');
  await page.getByPlaceholder('nama@perusahaan.co.id').fill(email);
  await page.getByPlaceholder('••••••••').fill(PASSWORD);
  const throttled = page.getByText(/Terlalu banyak percobaan/);
  for (let attempt = 0; ; attempt++) {
    await page.keyboard.press('Enter');
    await expect(sidebar(page, 'Dashboard').or(throttled)).toBeVisible();
    if (await sidebar(page, 'Dashboard').isVisible()) return page;
    // Login dibatasi 5×/menit per IP (juga terhitung dari run sebelumnya): tunggu jendela berikutnya.
    if (attempt >= 2) throw new Error(`Login ${email} tetap dibatasi rate limit`);
    await page.waitForTimeout(61_000);
    await page.getByPlaceholder('••••••••').click();
  }
}

export const main = (page: Page): Locator => page.locator('main');
export const sidebar = (page: Page, label: string): Locator => page.getByRole('navigation').getByRole('button', { name: label, exact: true });
/** Confirmation dialogs render after <main>; their confirm button is the last one with that name. */
export const dialogButton = (page: Page, name: string | RegExp): Locator => page.getByRole('button', { name, exact: typeof name === 'string' }).last();
export const heading = (page: Page): Locator => main(page).getByRole('heading', { level: 1 });

export async function go(page: Page, menu: string): Promise<void> {
  await sidebar(page, menu).click();
}

/**
 * Query cache is 30 s stale and does not refetch on focus, so a page that another user
 * changed shows old data. Reload (the refresh cookie keeps the session) before reading it.
 */
export async function fresh(page: Page): Promise<void> {
  await page.reload();
  await expect(sidebar(page, 'Dashboard')).toBeVisible();
}

export async function openDoc(page: Page, menu: string, code: string): Promise<void> {
  await fresh(page);
  await go(page, menu);
  // Daftar dipaginasi (terbaru dulu): cari kodenya bila ada kotak cari, agar dokumen lama tetap ketemu.
  await expect(main(page).locator('tbody tr').first()).toBeVisible();
  const search = main(page).getByPlaceholder(/^Cari/);
  if (await search.count()) await search.first().fill(code);
  await main(page).locator('tr', { hasText: code }).first().getByRole('button', { name: 'Detail' }).click();
  await expect(heading(page)).toHaveText(code);
}

/** Opens the document and approves it at the actor's level; returns the status shown afterwards. */
export async function approve(page: Page, menu: string, code: string, expectStatus: string | RegExp): Promise<void> {
  await openDoc(page, menu, code);
  await main(page).getByRole('button', { name: /^Setujui/ }).click();
  await dialogButton(page, 'Setujui').click();
  await expect(main(page)).toContainText(expectStatus);
}

/** Reads the document code from the detail heading (e.g. PO-2026-0011). */
export async function docCode(page: Page, prefix: string): Promise<string> {
  const h = heading(page);
  await expect(h).toHaveText(new RegExp(`^${prefix}-\\d{4}-\\d{4}$`));
  return (await h.innerText()).trim();
}

/** Counts POST requests whose URL contains `fragment` while `action` runs. */
export async function countPosts(page: Page, fragment: string, action: () => Promise<void>, settleMs = 1500): Promise<number> {
  let n = 0;
  const onReq = (req: { method(): string; url(): string }) => {
    if (req.method() === 'POST' && req.url().includes(fragment)) n++;
  };
  page.on('request', onReq);
  try {
    await action();
    await page.waitForTimeout(settleMs);
  } finally {
    page.off('request', onReq);
  }
  return n;
}

/** Status chip next to the period picker (Terbuka / Ditutup · … / Belum ada transaksi). */
export async function selectPeriod(page: Page, label: string): Promise<string> {
  await main(page).getByRole('combobox').first().selectOption({ label });
  await page.waitForLoadState('networkidle');
  const chip = main(page).getByText(/^(Terbuka|Ditutup.*|Belum ada transaksi)$/);
  await expect(chip).toBeVisible();
  return (await chip.innerText()).trim();
}
