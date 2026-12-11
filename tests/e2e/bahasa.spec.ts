import { test, expect } from '@playwright/test';

test('tombol bahasa berpindah ke pasangan halaman dan kembali', async ({ page }) => {
  await page.goto('/pelatihan/');
  await page.locator('header a[data-bahasa]').click();
  await expect(page).toHaveURL(/\/en\/training\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('h1')).toHaveText('K3 training');
  await page.locator('header a[data-bahasa]').click();
  await expect(page).toHaveURL(/\/pelatihan\/$/);
});

test('halaman perusahaan EN memakai deskripsi Inggris dan tautan /en/', async ({ page }) => {
  await page.goto('/en/companies/cv-contoh-aman/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { name: 'Contact', exact: true })).toBeVisible();
  const kota = page.locator('nav[aria-label="Breadcrumb"] a').nth(1);
  await expect(kota).toHaveAttribute('href', /^\/en\/cities\//);
});
