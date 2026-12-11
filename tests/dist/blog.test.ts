// Blog di build produksi: daftar, artikel (BlogPosting, og:type article, kanonik), RSS; fixture tidak ikut.
import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { loadHtml, readDist } from './helpers';

const slugsOf = (l: string) => readdirSync(`src/content/blog/${l}`).filter((f) => f.endsWith('.mdx')).map((f) => f.replace(/\.mdx$/, ''));
const slugs = slugsOf('id');
const slugsEn = slugsOf('en');

describe('blog', () => {
  it('/blog/ ada dan menautkan setiap artikel', () => {
    const root = loadHtml('blog/index.html');
    for (const s of slugs) expect(root.querySelector(`a[href="/blog/${s}/"]`), s).toBeTruthy();
  });
  it.each(slugs)('%s: BlogPosting, og:type article, kanonik', (s) => {
    const root = loadHtml(`blog/${s}/index.html`);
    const ld = root.querySelectorAll('script[type="application/ld+json"]').map((b) => JSON.parse(b.text));
    expect(ld.some((o) => o['@type'] === 'BlogPosting')).toBe(true);
    expect(root.querySelector('meta[property="og:type"]')?.getAttribute('content')).toBe('article');
    expect(root.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(`https://pusatk3.id/blog/${s}/`);
  });
  it('RSS memuat setiap artikel dengan tautan absolut', () => {
    const xml = readDist('rss.xml');
    expect(xml).toMatch(/^<\?xml/);
    for (const s of slugs) expect(xml).toContain(`<link>https://pusatk3.id/blog/${s}/</link>`);
  });
  it('fixture tidak ikut build produksi', () => {
    expect(existsSync(join('dist', 'blog', 'contoh-artikel-uji'))).toBe(false);
  });
  it.each(slugsEn)('en/%s: BlogPosting en, kanonik /en/blog/, hreflang ke versi ID', (s) => {
    const root = loadHtml(`en/blog/${s}/index.html`);
    const ld = root.querySelectorAll('script[type="application/ld+json"]').map((b) => JSON.parse(b.text));
    expect(ld.find((o) => o['@type'] === 'BlogPosting')?.inLanguage).toBe('en');
    expect(root.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(`https://pusatk3.id/en/blog/${s}/`);
    expect(root.querySelector('link[hreflang="id"]')?.getAttribute('href')).toMatch(/^https:\/\/pusatk3\.id\/blog\/[a-z0-9-]+\/$/);
  });
  it('RSS bahasa Inggris memuat artikel EN', () => {
    const xml = readDist('en/rss.xml');
    expect(xml).toContain('<language>en</language>');
    for (const s of slugsEn) expect(xml).toContain(`<link>https://pusatk3.id/en/blog/${s}/</link>`);
  });
  it('beranda menampilkan artikel terbaru', () => {
    expect(loadHtml('index.html').querySelector(`a[href="/blog/${slugs[0]}/"]`)).toBeTruthy();
  });
});
