import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// WCAG 2 A/AA (incl. colour contrast) on every page, in light and dark mode, mobile and desktop.
for (const width of [390, 1280]) {
  for (const theme of ['light', 'dark'] as const) {
    test.describe(`${width}px ${theme}`, () => {
      test.use({ viewport: { width, height: 800 }, deviceScaleFactor: 1 });
      test('no axe WCAG AA violations', async ({ page }) => {
        test.setTimeout(180_000);
        await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
        const xml = await (await page.request.get('/sitemap-0.xml')).text();
        const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]!).pathname);
        const problems: string[] = [];
        for (const path of [...paths, '/404/']) {
          await page.goto(path);
          await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
          const { violations } = await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
            .analyze();
          for (const v of violations) {
            problems.push(`${path} ${v.id}: ${v.nodes.map((n) => `${n.target.join(' ')} ${n.failureSummary?.split('\n')[1] ?? ''}`).join(' | ')}`);
          }
        }
        expect(problems).toEqual([]);
      });
    });
  }
}
