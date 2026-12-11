// Direktori dengan fixture (playwright membangun dist/ dengan INCLUDE_FIXTURES=1).
import { test, expect } from '@playwright/test';

test.describe('direktori (fixture)', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(new Date('2090-01-01T08:00:00+07:00'));
  });

  test('halaman perusahaan: kontak, layanan, jadwal, sumber', async ({ page }) => {
    await page.goto('/perusahaan/pt-contoh-selamat/');
    await expect(page.locator('h1')).toHaveText('PT Contoh Selamat');
    await expect(page.locator('main a[href="https://contoh-selamat.example/"]').first()).toBeVisible();
    await expect(page.locator('#jadwal [data-selesai]')).not.toHaveCount(0);
    await expect(page.locator('main')).toContainText('Dicek');
  });

  test('perusahaan tanpa logo menampilkan inisial dan deskripsi bersumber', async ({ page }) => {
    await page.goto('/perusahaan/pt-contoh-selamat/');
    await expect(page.locator('main [data-inisial]').first()).toHaveText('CS');
    await expect(page.locator('main')).toContainText('perusahaan contoh untuk tes');
    await page.goto('/kota/surabaya/');
    await expect(page.locator('main [data-inisial]').first()).toBeVisible();
  });

  test('perusahaan tanpa jadwal dan tanpa situs tidak punya bagian jadwal atau tautan kosong', async ({ page }) => {
    await page.goto('/perusahaan/cv-contoh-aman/');
    await expect(page.locator('#jadwal')).toHaveCount(0);
    await expect(page.locator('a[href="undefined"]')).toHaveCount(0);
    await expect(page.locator('main a[href^="https://wa.me/628110000000"]')).toBeVisible();
  });

  test('jasa: urut abjad per bagian', async ({ page }) => {
    await page.goto('/jasa/');
    for (const id of ['riksa-uji', 'audit-smk3', 'konsultasi']) {
      const nama = await page.locator(`#${id} li > a`).allTextContents();
      expect(nama, id).toEqual([...nama].sort((a, b) => a.localeCompare(b, 'id')));
    }
    await expect(page.locator('#audit-smk3')).toContainText('CV Contoh Aman');
  });

  test('kota kosong menampilkan ajakan usul lewat WhatsApp', async ({ page }) => {
    await page.goto('/kota/makassar/');
    await expect(page.locator('main')).toContainText('Belum ada');
    await expect(page.locator('main a[href^="https://wa.me/6285186800193"]').first()).toBeVisible();
  });
});

test.describe('jadwal lewat disembunyikan setelah tayang', () => {
  test('semua jadwal lewat → pesan "Belum ada jadwal" tampil', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2099-12-31T08:00:00+07:00'));
    await page.goto('/pelatihan/');
    await expect(page.locator('[data-selesai]:visible')).toHaveCount(0);
    await expect(page.locator('[data-kosong]').first()).toBeVisible();
  });
});
