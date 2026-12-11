import { test, expect } from '@playwright/test';

test.describe('beranda', () => {
  test.use({ viewport: { width: 390, height: 800 } });

  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(new Date('2090-01-01T08:00:00+07:00'));
  });

  test('hero dengan dua pintu masuk dan garis rambu', async ({ page }) => {
    await page.goto('/');
    const h1 = page.locator('h1');
    await expect(h1).toHaveCount(1);
    await expect(h1).toContainText('pelatihan');
    await expect(h1).toContainText('jasa K3');
    await expect(page.locator('main a[href="/pelatihan/"]').first()).toBeVisible();
    await expect(page.locator('main a[href="/jasa/"]').first()).toBeVisible();
    await expect(page.locator('main .strip-rambu').first()).toBeAttached();
  });

  test('jadwal terdekat: paling banyak 6, urut tanggal mulai', async ({ page }) => {
    // Jam asli: beranda memuat jadwal terdekat dari data asli saat build (fixture 2090 tidak masuk enam terdekat).
    await page.clock.setFixedTime(new Date());
    await page.goto('/');
    const kartu = page.locator('#jadwal [data-selesai]:visible');
    const n = await kartu.count();
    expect(n).toBe(Math.min(6, await page.locator('#jadwal [data-selesai]').count()));
    expect(n).toBeGreaterThan(0);
    expect(n).toBeLessThanOrEqual(6);
    const mulai = await kartu.evaluateAll((els) => els.map((e) => e.getAttribute('data-mulai') ?? ''));
    expect(mulai).toEqual([...mulai].sort());
  });

  test('wilayah dipisah: pelatihan dan jasa punya tautan sendiri', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('main a[href="/pelatihan/surabaya/"]')).toBeVisible();
    await expect(page.locator('main a[href="/jasa/surabaya/"]')).toBeVisible();
    await expect(page.locator('main a[href^="/kota/"]')).toHaveCount(0);
  });

  test('tanpa geser horizontal di 390 px', async ({ page }) => {
    await page.goto('/');
    const { sw, cw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    expect(sw).toBeLessThanOrEqual(cw);
  });
});
