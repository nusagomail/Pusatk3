// Kolom cari dan filter di halaman pelatihan dan jasa (fixture: jadwal tahun 2090; jadwal asli sudah lewat).
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2090-01-01T08:00:00+07:00'));
});

const jadwalTampil = (page: import('@playwright/test').Page) => page.locator('main [data-item="jadwal"]:visible');

test('pelatihan: cari kata menyaring jadwal, tersimpan di alamat, dan bisa dihapus', async ({ page }) => {
  await page.goto('/pelatihan/');
  const bar = page.locator('[data-saring="pelatihan"]');
  await expect(bar).toBeVisible();
  const semua = await jadwalTampil(page).count();
  expect(semua).toBeGreaterThan(1);
  await page.getByLabel('Cari').fill('forklift');
  await expect(jadwalTampil(page)).toHaveCount(1);
  await expect(jadwalTampil(page).first()).toContainText('Operator Forklift');
  await expect(bar.locator('[data-hasil]')).toContainText('1 jadwal');
  await expect(page).toHaveURL(/\?q=forklift$/);
  await page.reload();
  await expect(page.getByLabel('Cari')).toHaveValue('forklift');
  await expect(jadwalTampil(page)).toHaveCount(1);
  await bar.getByRole('button', { name: 'Hapus filter' }).click();
  await expect(jadwalTampil(page)).toHaveCount(semua);
  await expect(page).toHaveURL(/\/pelatihan\/$/);
});

test('pelatihan: filter bulan', async ({ page }) => {
  await page.goto('/pelatihan/');
  await page.getByLabel('Bulan').selectOption('2090-02');
  await expect(jadwalTampil(page)).toHaveCount(1);
  await expect(jadwalTampil(page).first()).toContainText('Surabaya');
});

test('pelatihan: kata yang tidak cocok menampilkan pesan', async ({ page }) => {
  await page.goto('/pelatihan/');
  await page.getByLabel('Cari').fill('zzzz');
  await expect(page.locator('[data-tanpa-hasil]')).toBeVisible();
  await expect(page.locator('main [data-item]:visible')).toHaveCount(0);
});

test('pelatihan: tanpa filter, pesan "Belum ada" tetap tampil saat semua jadwal lewat', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2099-12-31T08:00:00+07:00'));
  await page.goto('/pelatihan/');
  await expect(page.locator('#jadwal')).toBeVisible();
  await expect(page.locator('#jadwal [data-kosong]')).toBeVisible();
  await expect(page.locator('[data-saring] [data-hasil]')).toContainText('0 jadwal');
});

test('jasa: jenis jasa dan cari', async ({ page }) => {
  await page.goto('/jasa/');
  await page.getByRole('button', { name: 'Audit SMK3' }).click();
  await expect(page.locator('#audit-smk3')).toBeVisible();
  await expect(page.locator('#riksa-uji')).toBeHidden();
  await expect(page.locator('#audit-smk3')).toContainText('CV Contoh Aman');
  await expect(page).toHaveURL(/jenis=audit-smk3/);
  await page.getByLabel('Cari').fill('contoh aman');
  await expect(page.locator('main [data-item="perusahaan"]:visible')).toHaveCount(1);
  await expect(page.locator('[data-saring] [data-hasil]')).toHaveText('1 perusahaan');
});

test('wilayah pelatihan dan jasa terpisah', async ({ page }) => {
  await page.goto('/pelatihan/surabaya/');
  await expect(page.locator('h1')).toHaveText('Pelatihan K3 Surabaya');
  await expect(jadwalTampil(page)).toHaveCount(1);
  await expect(page.locator('main')).not.toContainText('CV Contoh Aman');
  await expect(page.locator('main [data-item="perusahaan"] ul[aria-label="Layanan"]')).toHaveCount(0);
  await page.goto('/jasa/surabaya/');
  await expect(page.locator('main [data-item="jadwal"]')).toHaveCount(0);
  await expect(page.locator('main')).toContainText('CV Contoh Aman');
  await expect(page.locator('main')).not.toContainText('PT Aman Sehat');
  await expect(page.locator('main a[aria-current="page"]')).toHaveText(/Surabaya/);
});

test('bahasa Inggris: label filter', async ({ page }) => {
  await page.goto('/en/training/');
  await page.getByLabel('Search').fill('forklift');
  await expect(page.locator('[data-saring] [data-hasil]')).toContainText('1 schedule');
});

test.describe('tanpa JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('bar filter tersembunyi, semua data tampil', async ({ page }) => {
    await page.goto('/pelatihan/');
    await expect(page.locator('[data-saring]')).toBeHidden();
    await expect(page.locator('main [data-item="perusahaan"]').first()).toBeVisible();
  });
});

for (const url of ['/pelatihan/', '/jasa/', '/pelatihan/jabodetabek/', '/kota/bandung/']) {
  test(`tanpa geser horizontal di 390 px: ${url}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(url);
    const { sw, cw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    expect(sw).toBeLessThanOrEqual(cw);
  });
}
