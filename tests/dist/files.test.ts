import { describe, it, expect } from 'vitest';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { join, posix } from 'node:path';
import { gzipSync } from 'node:zlib';
import { listHtml, loadHtml, readDist } from './helpers';
import { alamatWilayahKosong } from '../../src/lib/perusahaan';

// Halaman wilayah tanpa data sengaja noindex (lihat wilayahKosong di src/lib/perusahaan.ts).
const wilayahKosong = new Set(alamatWilayahKosong().map((p) => `${p.slice(1)}index.html`));
const PREVIEW = 'dist-preview';
const PROD = 'dist';

describe('preview build (workers.dev)', () => {
  it('robots disallows all, _headers has X-Robots-Tag', () => {
    expect(readDist('robots.txt', PREVIEW)).toContain('Disallow: /');
    expect(readDist('_headers', PREVIEW)).toContain('X-Robots-Tag: noindex, nofollow');
  });
  it('every page is noindex', () => {
    for (const f of listHtml(PREVIEW)) {
      const m = loadHtml(f, PREVIEW).querySelector('meta[name=robots]');
      expect(m?.getAttribute('content'), f).toContain('noindex');
    }
  });
});

describe('production build', () => {
  it('robots allows, no X-Robots-Tag, no noindex meta', () => {
    const r = readDist('robots.txt', PROD);
    expect(r).toContain('Allow: /');
    expect(r).toContain('Sitemap: https://pusatk3.id/sitemap-index.xml');
    expect(readDist('_headers', PROD)).not.toContain('X-Robots-Tag');
    for (const f of listHtml(PROD)) {
      const m = loadHtml(f, PROD).querySelector('meta[name=robots]');
      if (f === '404.html' || wilayahKosong.has(f)) continue;
      expect(m?.getAttribute('content') ?? '', f).not.toContain('noindex');
    }
  });
  it('404 page stays noindex in production', () => {
    const m = loadHtml('404.html', PROD).querySelector('meta[name=robots]');
    expect(m?.getAttribute('content')).toContain('noindex');
  });
  it('sitemap omits 404 and lists the home page', () => {
    expect(existsSync(join(process.cwd(), PROD, 'sitemap-index.xml'))).toBe(true);
    const sm = readDist('sitemap-0.xml', PROD);
    expect(sm).not.toContain('/404');
    expect(sm).toContain('<loc>https://pusatk3.id/</loc>');
    expect(sm).toContain('<loc>https://pusatk3.id/en/</loc>');
    expect(sm).toContain('<xhtml:link rel="alternate" hreflang="en-US" href="https://pusatk3.id/en/training/"/>');
    expect(sm).toContain('<xhtml:link rel="alternate" hreflang="id-ID" href="https://pusatk3.id/pelatihan/"/>');
  });
  it('halaman noindex tidak masuk sitemap; halaman wilayah kosong noindex', () => {
    const sm = readDist('sitemap-0.xml', PROD);
    const kosong = alamatWilayahKosong();
    for (const f of listHtml(PROD)) {
      const rel = f.replace(/\\/g, '/');
      const path = '/' + rel.replace(/index\.html$/, '');
      if (rel === '404.html') continue;
      const noindex = (loadHtml(rel, PROD).querySelector('meta[name=robots]')?.getAttribute('content') ?? '').includes('noindex');
      expect(noindex, path).toBe(kosong.includes(path));
      expect(sm.includes(`<loc>https://pusatk3.id${path}</loc>`), path).toBe(!noindex);
    }
  });
  it('llms.txt dan llms-full.txt ada, tanpa nomor telepon', () => {
    for (const f of ['llms.txt', 'llms-full.txt', 'en/llms.txt', 'en/llms-full.txt']) {
      const t = readDist(f, PROD);
      expect(t).toContain(f.startsWith('en/') ? 'https://pusatk3.id/en/cities/' : 'https://pusatk3.id/kota/');
      expect(t, f).not.toMatch(/(\+62|\b0)\d{2,3}[ -]?\d{3,4}[ -]?\d{3,4}/);
      expect(t, f).not.toContain('wa.me');
    }
  });
  it('emits icon files and the manifest', () => {
    for (const f of ['favicon.ico', 'favicon.svg', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'og-default.png', 'site.webmanifest']) {
      expect(existsSync(join(process.cwd(), PROD, f)), f).toBe(true);
    }
    expect(JSON.parse(readDist('site.webmanifest', PROD)).name).toBe('Pusat K3');
  });
  it('og-default.png is 1200x630', async () => {
    const sharp = (await import('sharp')).default;
    const meta = await sharp(join(process.cwd(), PROD, 'og-default.png')).metadata();
    expect([meta.width, meta.height]).toEqual([1200, 630]);
  });
});

describe.each([PREVIEW, PROD])('CSP consistency (%s)', (folder) => {
  const headers = () => readDist('_headers', folder);
  it('every inline script hash is in _headers', () => {
    const h = headers();
    for (const f of listHtml(folder)) {
      const scripts = loadHtml(f, folder).querySelectorAll('script');
      for (const s of scripts) {
        if (s.getAttribute('src') || s.getAttribute('type') === 'application/ld+json') continue;
        const hash = createHash('sha256').update(s.rawText).digest('base64');
        expect(h, `${f} ${hash}`).toContain(`'sha256-${hash}'`);
      }
    }
  });
  it('no inline style attributes or <style> blocks', () => {
    for (const f of listHtml(folder)) {
      const html = readDist(f, folder);
      expect(html, f).not.toMatch(/\sstyle=/i);
      expect(html, f).not.toMatch(/<style[\s>]/i);
    }
  });
  it('has no unsafe-inline', () => {
    expect(headers()).not.toContain('unsafe-inline');
  });
  it('cache rules: hashed /_astro/* assets immutable, everything else must-revalidate', () => {
    const html = readDist('index.html', folder);
    expect(html).toMatch(/\/_astro\/[^"]+\.css/);
    const rules = Object.fromEntries(
      headers()
        .trim()
        .split(/\n\s*\n/)
        .map((block) => {
          const [path, ...lines] = block.split('\n');
          return [path!.trim(), lines.map((l) => l.trim())];
        }),
    );
    expect(rules['/_astro/*']).toEqual(['! Cache-Control', 'Cache-Control: public, max-age=31536000, immutable']);
    expect(rules['/*']).toContain('Cache-Control: public, max-age=0, must-revalidate');
  });
});

describe.each([PREVIEW, PROD])('JS budget (%s)', (folder) => {
  it('each page ships < 15 KB gzip of JavaScript (scripts, their imports and inline code)', () => {
    const gz = (code: string) => gzipSync(code, { level: 9 }).length;
    for (const f of listHtml(folder)) {
      const html = readDist(f, folder);
      const seen = new Set<string>();
      let total = 0;
      const visit = (src: string) => {
        if (seen.has(src)) return;
        seen.add(src);
        const code = readDist(src.replace(/^\//, ''), folder);
        total += gz(code);
        for (const m of code.matchAll(/(?:import|from)\s*\(?\s*["']([^"']+\.js)["']/g)) visit(posix.join(posix.dirname(src), m[1]!));
      };
      for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
        const src = /\ssrc="([^"]+)"/.exec(m[1]!)?.[1];
        if (src) visit(src);
        else if (!/ld\+json/.test(m[1]!)) total += gz(m[2]!);
      }
      for (const m of html.matchAll(/<link[^>]+rel="modulepreload"[^>]+href="([^"]+)"/g)) visit(m[1]!);
      expect(total, f).toBeLessThan(15 * 1024);
    }
  });
});
