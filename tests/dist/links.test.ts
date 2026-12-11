import { describe, it, expect } from 'vitest';
import { existsSync, statSync } from 'node:fs';
import { join, posix } from 'node:path';
import { listHtml, loadHtml } from './helpers';

const PROD = 'dist';
const SITE = 'https://pusatk3.id';

function resolves(target: string): boolean {
  const base = join(process.cwd(), PROD);
  const p = join(base, target);
  if (existsSync(p) && statSync(p).isFile()) return true;
  return existsSync(join(p, 'index.html'));
}

describe('internal links (production build)', () => {
  const pages = listHtml(PROD);

  it('every relative/root-relative href and src resolves to a file in dist', () => {
    const broken: string[] = [];
    let checked = 0;
    for (const page of pages) {
      const dir = posix.dirname('/' + page);
      for (const el of loadHtml(page, PROD).querySelectorAll('[href], [src]')) {
        for (const attr of ['href', 'src']) {
          const raw = el.getAttribute(attr);
          if (!raw) continue;
          if (/^(mailto:|tel:|data:|javascript:|#)/i.test(raw) || /^\/\//.test(raw)) continue;
          let path = raw;
          if (/^https?:/i.test(raw)) {
            if (!raw.startsWith(SITE + '/')) continue; // external
            path = raw.slice(SITE.length);
          }
          path = path.split('#')[0]!.split('?')[0]!;
          if (!path) continue;
          const abs = path.startsWith('/') ? path : posix.normalize(posix.join(dir, path));
          checked++;
          if (!resolves(decodeURIComponent(abs))) broken.push(`${page}: ${attr}=${raw}`);
        }
      }
    }
    expect(checked).toBeGreaterThan(20);
    expect(broken).toEqual([]);
  });

  it('every page except 404 links to the WhatsApp number (footer: koreksi data)', () => {
    const missing = pages
      .filter((p) => p !== '404.html')
      .filter((p) => !loadHtml(p, PROD).querySelector('a[href*="wa.me/6285186800193"]'));
    expect(missing).toEqual([]);
  });
});
