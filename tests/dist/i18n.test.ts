// Dua bahasa di build produksi: lang, hreflang yang saling menunjuk, tombol bahasa, dan teks /en/ tanpa sisa label ID.
import { describe, expect, it } from 'vitest';
import { alamatWilayahKosong } from '../../src/lib/perusahaan';
import { listHtml, loadHtml } from './helpers';

const SITE = 'https://pusatk3.id';
const urlPath = (rel: string) => '/' + rel.replace(/index\.html$/, '');
// Halaman wilayah tanpa data sengaja noindex (lihat wilayahKosong di src/lib/perusahaan.ts).
const wilayahKosong = new Set(alamatWilayahKosong().map((p) => `${p.slice(1)}index.html`));
const pages = listHtml().filter((f) => f !== '404.html' && !wilayahKosong.has(f));
const en = pages.filter((f) => f.startsWith('en/'));
const id = pages.filter((f) => !f.startsWith('en/'));
const relOf = (url: string) => url.replace(SITE + '/', '') + 'index.html';

/** Label UI bahasa Indonesia yang tidak boleh tampil di halaman /en/ (di luar data sumber yang bertanda lang="id"). */
const KATA_ID = ['Beranda', 'dicek', 'Pelatihan K3', 'Jadwal', 'Sumber', 'Kontak', 'Hubungi', 'Tentang', 'Belum ada', 'Kirim lewat', 'perusahaan'];

describe('i18n', () => {
  it('halaman EN untuk setiap halaman ID (kecuali artikel tanpa terjemahan)', () => {
    expect(en.length).toBeGreaterThan(20);
    for (const f of ['en/index.html', 'en/training/index.html', 'en/services/index.html', 'en/cities/index.html', 'en/cities/batam/index.html', 'en/regulations/index.html', 'en/blog/index.html', 'en/about/index.html', 'en/contact/index.html', 'en/privacy-policy/index.html']) {
      expect(en, f).toContain(f);
    }
  });

  it('lang sesuai bahasa halaman', () => {
    for (const f of en) expect(loadHtml(f).querySelector('html')?.getAttribute('lang'), f).toBe('en');
    for (const f of id) expect(loadHtml(f).querySelector('html')?.getAttribute('lang'), f).toBe('id');
  });

  it('hreflang id/en/x-default saling menunjuk, dan og:locale sesuai', () => {
    for (const f of pages) {
      const doc = loadHtml(f);
      const links = Object.fromEntries(doc.querySelectorAll('link[rel="alternate"][hreflang]').map((l) => [l.getAttribute('hreflang'), l.getAttribute('href')]));
      if (!links.id) continue;
      expect(Object.keys(links).sort(), f).toEqual(['en', 'id', 'x-default']);
      expect(links['x-default'], f).toBe(links.id);
      const self = SITE + urlPath(f);
      expect([links.id, links.en], f).toContain(self);
      const other = links.id === self ? links.en! : links.id!;
      const back = Object.fromEntries(loadHtml(relOf(other)).querySelectorAll('link[rel="alternate"][hreflang]').map((l) => [l.getAttribute('hreflang'), l.getAttribute('href')]));
      expect(back, `${f} → ${other}`).toEqual(links);
      expect(doc.querySelector('meta[property="og:locale"]')?.getAttribute('content'), f).toBe(f.startsWith('en/') ? 'en_US' : 'id_ID');
    }
  });

  it('semua halaman tetap, kota, dan perusahaan punya pasangan bahasa', () => {
    const tanpa = pages.filter((f) => !/^(en\/)?blog\//.test(f)).filter((f) => !loadHtml(f).querySelector('link[hreflang="en"]'));
    expect(tanpa).toEqual([]);
  });

  it('tombol bahasa menuju pasangan halaman', () => {
    for (const f of pages) {
      const doc = loadHtml(f);
      const a = doc.querySelector('header a[data-bahasa]');
      expect(a, f).toBeTruthy();
      const alt = doc.querySelector(`link[hreflang="${f.startsWith('en/') ? 'id' : 'en'}"]`)?.getAttribute('href');
      if (alt) expect(SITE + a!.getAttribute('href'), f).toBe(alt);
    }
  });

  it('teks halaman /en/ tanpa label bahasa Indonesia di luar data sumber', () => {
    for (const f of en) {
      const main = loadHtml(f).querySelector('body')!;
      for (const el of main.querySelectorAll('[lang="id"], script')) el.remove();
      const teks = main.text.replace(/\s+/g, ' ');
      for (const kata of KATA_ID) expect(teks, `${f}: "${kata}"`).not.toMatch(new RegExp(`\\b${kata}\\b`));
    }
  });

  it('tautan internal di /en/ tetap di /en/ (kecuali tombol bahasa, berkas, dan 404)', () => {
    for (const f of en) {
      const doc = loadHtml(f);
      for (const a of doc.querySelectorAll('a[href^="/"]')) {
        if (a.hasAttribute('data-bahasa')) continue;
        const href = a.getAttribute('href')!;
        if (/\.(xml|txt|webp|svg|png)$/.test(href)) continue;
        expect(href, `${f}: ${href}`).toMatch(/^\/en\//);
      }
    }
  });
});
