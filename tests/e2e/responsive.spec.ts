import { test, expect, type Page } from '@playwright/test';

const THEMES = ['light', 'dark'] as const;

async function sitemapPaths(page: Page): Promise<string[]> {
  const res = await page.request.get('/sitemap-0.xml');
  expect(res.ok()).toBe(true);
  const xml = await res.text();
  const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]!).pathname);
  expect(paths.length).toBeGreaterThan(3);
  return paths;
}

test.describe('no horizontal overflow at 390px', () => {
  test.use({ viewport: { width: 390, height: 740 }, deviceScaleFactor: 1 });

  for (const theme of THEMES) {
    test(`all sitemap pages (${theme})`, async ({ page }) => {
      test.setTimeout(120_000);
      await page.emulateMedia({ colorScheme: theme });
      const overflowing: string[] = [];
      for (const path of [...(await sitemapPaths(page)), '/404/']) {
        await page.goto(path);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        const { sw, cw } = await page.evaluate(() => ({
          sw: document.documentElement.scrollWidth,
          cw: document.documentElement.clientWidth,
        }));
        if (sw > cw) overflowing.push(`${path} (${sw} > ${cw})`);
      }
      expect(overflowing).toEqual([]);
    });
  }
});

test.describe('screenshots for review', () => {
  const pages = { home: '/', tentang: '/tentang/', kontak: '/kontak/' };
  for (const width of [390, 768, 1280]) {
    test.describe(`${width}px`, () => {
      test.use({ viewport: { width, height: width === 390 ? 740 : 900 }, deviceScaleFactor: 1 });
      for (const theme of THEMES) {
        test(theme, async ({ page }) => {
          await page.emulateMedia({ colorScheme: theme });
          for (const [name, path] of Object.entries(pages)) {
            await page.goto(path);
            await page.waitForLoadState('load');
            await page.screenshot({ path: `test-results/responsive/${name}-${width}-${theme}.png`, fullPage: true });
          }
        });
      }
    });
  }
});
