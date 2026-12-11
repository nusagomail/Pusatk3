import { test, expect } from '@playwright/test';

const WA = 'a[href^="https://wa.me/6285186800193"]';

test('theme follows system', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  await page.emulateMedia({ colorScheme: 'light' });
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('theme toggle persists', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'light');

  await page.locator('[data-theme-toggle]:visible').first().click();
  await expect(html).toHaveAttribute('data-theme', 'dark');

  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'dark');
});

test('theme init survives blocked storage', async ({ page }) => {
  const errors: Error[] = [];
  page.on('pageerror', (e) => errors.push(e));
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        return {
          getItem() { throw new Error('blocked'); },
          setItem() { throw new Error('blocked'); },
          removeItem() { throw new Error('blocked'); },
        };
      },
    });
  });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', /^(light|dark)$/);
  // Toggle must not throw either when storage is blocked.
  await page.locator('[data-theme-toggle]:visible').first().click();
  expect(errors).toEqual([]);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 740 } });

  test('nav usable without JS', async ({ page }) => {
    await page.goto('/');
    const summary = page.locator('header details > summary');
    await expect(summary).toBeVisible();
    await summary.click();
    const link = page.locator('header details').getByRole('link', { name: 'Tentang', exact: true });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', '/tentang/');
  });
});

test('footer offers koreksi data lewat WhatsApp', async ({ page }) => {
  await page.goto('/');
  const link = page.locator(`footer ${WA}`);
  await expect(link).toBeVisible();
  expect(decodeURIComponent((await link.getAttribute('href')) ?? '')).toContain('Halaman: http://localhost:8787/');
});
