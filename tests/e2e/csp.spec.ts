import { test, expect } from '@playwright/test';

const pages = ['/', '/tentang/', '/kontak/'];

for (const path of pages) {
  test(`no CSP violations on ${path}`, async ({ page }) => {
    const problems: string[] = [];
    page.on('console', (m) => {
      if (/content security policy|refused to/i.test(m.text())) problems.push(m.text());
    });
    page.on('pageerror', (e) => problems.push(e.message));
    await page.addInitScript(() => {
      (window as unknown as { __csp: string[] }).__csp = [];
      document.addEventListener('securitypolicyviolation', (e) => {
        (window as unknown as { __csp: string[] }).__csp.push(`${e.violatedDirective} ${e.blockedURI}`);
      });
    });
    const res = await page.goto(path);
    expect(res?.headers()['content-security-policy']).toContain("default-src 'self'");
    await page.locator('[data-theme-toggle]:visible').first().click();
    await page.waitForLoadState('networkidle');
    const events = await page.evaluate(() => (window as unknown as { __csp: string[] }).__csp);
    expect(events).toEqual([]);
    expect(problems).toEqual([]);
  });
}
