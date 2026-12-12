import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { listHtml, loadHtml, readDist } from './helpers';
import { alamatWilayahKosong } from '../../src/lib/perusahaan';
// Halaman wilayah tanpa data sengaja noindex (lihat wilayahKosong di src/lib/perusahaan.ts).
const wilayahKosong = new Set(alamatWilayahKosong().map((p) => `${p.slice(1)}index.html`));


const SITE = 'https://pusatk3.id';

const expected = ['index.html', 'tentang/index.html', 'kontak/index.html', 'kebijakan-privasi/index.html', '404.html', 'en/index.html', 'en/about/index.html', 'en/contact/index.html', 'en/privacy-policy/index.html'];

/** URL path a dist file is served at. */
const urlPath = (rel: string): string => '/' + rel.replace(/index\.html$/, '');
const html = () => listHtml();

describe('pages', () => {
  it('builds the core pages', () => {
    const all = html();
    for (const f of expected) expect(all, f).toContain(f);
  });

  it('every page has one h1, a unique title ≤ 75 chars, a sized meta description, canonical and lang', () => {
    const titles = new Map<string, string>();
    for (const f of html()) {
      const doc = loadHtml(f);
      expect(doc.querySelectorAll('h1'), `${f} h1`).toHaveLength(1);

      const title = doc.querySelector('title')?.text.trim() ?? '';
      // A long title drops its ' | brand' suffix so search results do not cut it off.
      if (title.includes(' | ')) expect(title.length, `${f} title "${title}"`).toBeLessThanOrEqual(65);
      expect(title, `${f} title`).not.toBe('');
      expect(title.length, `${f} title "${title}"`).toBeLessThanOrEqual(75);
      expect(titles.get(title), `${f} duplicate title of ${titles.get(title)}`).toBeUndefined();
      titles.set(title, f);

      const desc = doc.querySelector('meta[name="description"]')?.getAttribute('content') ?? '';
      expect(desc.length, `${f} description "${desc}"`).toBeGreaterThanOrEqual(50);
      expect(desc.length, `${f} description "${desc}"`).toBeLessThanOrEqual(160);

      expect(doc.querySelector('html')?.getAttribute('lang'), `${f} lang`).toBe(f.startsWith('en/') ? 'en' : 'id');

      const canonical = doc.querySelector('link[rel="canonical"]')?.getAttribute('href');
      if (f === '404.html' || wilayahKosong.has(f)) {
        expect(doc.querySelector('meta[name="robots"]')?.getAttribute('content')).toContain('noindex');
        expect(canonical, '404 must not declare a canonical').toBeUndefined();
      } else {
        expect(canonical, `${f} canonical`).toBe(SITE + urlPath(f));
      }
    }
  });

  it('no forms, no map embeds, no TODO-KONFIRMASI anywhere in dist', () => {
    const dist = join(process.cwd(), 'dist');
    const walk = (d: string): string[] =>
      readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
    for (const file of walk(dist).filter((p) => /\.(html|xml|txt|js|css|json|webmanifest)$/.test(p))) {
      const text = readFileSync(file, 'utf8');
      for (const bad of ['TODO-KONFIRMASI', 'maps.google', 'google.com/maps', '<form', '<iframe']) {
        expect(text.includes(bad), `${file} contains ${bad}`).toBe(false);
      }
    }
  });

  it('all JSON-LD blocks parse and carry @context; home has WebSite, inner pages BreadcrumbList', () => {
    const types = (f: string) =>
      loadHtml(f)
        .querySelectorAll('script[type="application/ld+json"]')
        .map((b) => {
          const data = JSON.parse(b.text);
          expect(data['@context'], f).toBe('https://schema.org');
          return data['@type'];
        });
    for (const f of html()) expect(types(f).length, f).toBeGreaterThan(0);
    expect(types('index.html')).toContain('WebSite');
    expect(types('en/index.html')).toContain('WebSite');
    for (const f of ['tentang/index.html', 'kontak/index.html', 'kebijakan-privasi/index.html', 'en/about/index.html', 'en/contact/index.html']) {
      expect(types(f), f).toContain('BreadcrumbList');
    }
  });

  it('header shows the Pusat K3 logo and the footer the koreksi WhatsApp link', () => {
    const doc = loadHtml('index.html');
    expect(doc.querySelector('header [aria-label="Pusat K3"]')).toBeTruthy();
    expect(readDist('index.html')).toContain('wa.me/6285186800193?text=');
  });
});

describe('spasi sebelum tautan', () => {
  it('tidak ada kata yang menempel langsung ke tautan (mis. "masuk?Usulkan")', () => {
    for (const f of html()) {
      const body = readDist(f).split('<body')[1] ?? '';
      const nempel = body.match(/[A-Za-z0-9?!,:;]<a\s[^>]*>[^<]*/g) ?? [];
      expect(nempel, f).toEqual([]);
    }
  });
});
