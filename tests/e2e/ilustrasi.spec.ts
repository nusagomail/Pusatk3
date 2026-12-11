// Ilustrasi bergerak: ada di halaman utama, bergerak, dan diam saat pengguna memilih kurangi gerak.
import { test, expect } from '@playwright/test';

const HALAMAN = ['/', '/pelatihan/', '/jasa/', '/kota/', '/kota/surabaya/', '/peraturan/', '/blog/', '/en/', '/en/services/'];
const berjalan = () =>
  document.getAnimations().filter((a) => {
    const el = (a.effect as KeyframeEffect | null)?.target as Element | null;
    return a.playState === 'running' && !!el?.closest('svg.ilus');
  }).length;

test.describe('ilustrasi', () => {
  for (const path of HALAMAN) {
    test(`${path} memuat ilustrasi yang bergerak`, async ({ page }) => {
      await page.goto(path);
      const svg = page.locator('svg.ilus').first();
      await expect(svg).toBeVisible();
      await expect(svg).toHaveAttribute('aria-hidden', 'true');
      expect(await page.evaluate(berjalan)).toBeGreaterThan(0);
    });
  }

  test('kurangi gerak: tidak ada animasi ilustrasi', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('svg.ilus').first()).toBeVisible();
    expect(await page.evaluate(berjalan)).toBe(0);
  });

  test('di luar layar, gerak dijeda (data-diam)', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(page.locator('svg.ilus').first()).toHaveAttribute('data-diam', '');
  });
});
