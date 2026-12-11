// Halaman direktori di build produksi (data asli di data/perusahaan; fixture hanya di e2e).
import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { loadHtml, readDist } from './helpers';
import { KOTA } from '../../src/data/kota';
import { inisial, perusahaanJasa, semuaPerusahaan, wilayahTempat } from '../../src/lib/perusahaan';

delete process.env.INCLUDE_FIXTURES;
const ada = (rel: string) => existsSync(join(process.cwd(), 'dist', rel));
const types = (rel: string) =>
  loadHtml(rel)
    .querySelectorAll('script[type="application/ld+json"]')
    .map((b) => JSON.parse(b.text) as Record<string, unknown>);

describe('direktori', () => {
  it('halaman utama direktori ada', () => {
    for (const f of ['pelatihan/index.html', 'jasa/index.html', 'kota/index.html']) expect(ada(f), f).toBe(true);
  });

  it('setiap wilayah punya halaman pelatihan dan jasa terpisah, dengan ItemList; kosong menampilkan "Belum ada"', () => {
    for (const k of KOTA) {
      for (const f of [`pelatihan/${k.slug}/index.html`, `jasa/${k.slug}/index.html`, `kota/${k.slug}/index.html`]) expect(ada(f), f).toBe(true);
      for (const f of [`pelatihan/${k.slug}/index.html`, `jasa/${k.slug}/index.html`]) {
        expect(types(f).map((d) => d['@type']), f).toContain('ItemList');
      }
      const jasa = perusahaanJasa().filter((p) => p.kota === k.slug).length;
      if (jasa === 0) expect(loadHtml(`jasa/${k.slug}/index.html`).querySelector('main')!.text).toContain('Belum ada');
    }
  });

  it('pelatihan dan jasa tidak dicampur: halaman pelatihan tanpa label jasa, halaman jasa tanpa label pelatihan', () => {
    for (const k of [undefined, ...KOTA.map((x) => x.slug)]) {
      const pel = loadHtml(k ? `pelatihan/${k}/index.html` : 'pelatihan/index.html');
      const jas = loadHtml(k ? `jasa/${k}/index.html` : 'jasa/index.html');
      const label = (doc: ReturnType<typeof loadHtml>) => doc.querySelectorAll('main [data-item="perusahaan"] ul[aria-label="Layanan"] li').map((e) => e.text.trim());
      expect(label(pel), `pelatihan ${k}`).toEqual([]);
      expect(label(jas), `jasa ${k}`).not.toContain('Pelatihan K3');
      expect(jas.querySelectorAll('main [data-item="jadwal"]').length, `jasa ${k}`).toBe(0);
    }
  });

  it('halaman pelatihan wilayah hanya memuat jadwal yang diadakan di wilayah itu dan penyelenggara yang berkantor di sana', () => {
    for (const k of KOTA) {
      const doc = loadHtml(`pelatihan/${k.slug}/index.html`);
      for (const el of doc.querySelectorAll('main [data-item="jadwal"]')) {
        expect(wilayahTempat(el.querySelector('[data-sumber]:not(p)')?.text ?? el.getAttribute('data-cari')!), k.slug).toBe(k.slug);
      }
      const slugs = doc.querySelectorAll('main [data-item="perusahaan"]').map((e) => e.getAttribute('data-slug'));
      for (const s of slugs) expect(semuaPerusahaan().find((p) => p.slug === s)!.kota, `${k.slug} ${s}`).toBe(k.slug);
    }
  });

  it('halaman kota menautkan ke halaman pelatihan dan jasa wilayahnya, tanpa daftar campuran', () => {
    for (const k of KOTA) {
      const doc = loadHtml(`kota/${k.slug}/index.html`);
      expect(doc.querySelector(`main a[href="/pelatihan/${k.slug}/"]`), k.slug).toBeTruthy();
      expect(doc.querySelector(`main a[href="/jasa/${k.slug}/"]`), k.slug).toBeTruthy();
      expect(doc.querySelectorAll('main [data-item]').length, k.slug).toBe(0);
    }
  });

  it('kolom cari dan filter ada di halaman pelatihan dan jasa, tersembunyi tanpa JavaScript', () => {
    for (const [f, jenis] of [['pelatihan/index.html', 'pelatihan'], ['jasa/index.html', 'jasa'], ['en/training/index.html', 'pelatihan'], ['en/services/index.html', 'jasa']] as const) {
      const bar = loadHtml(f).querySelector(`[data-saring="${jenis}"]`);
      expect(bar, f).toBeTruthy();
      expect(bar!.hasAttribute('hidden'), f).toBe(true);
      expect(bar!.querySelector('input[type="search"]'), f).toBeTruthy();
      expect(bar!.querySelector('form'), f).toBeNull();
    }
  });

  it('/jasa/ punya bagian riksa uji, audit SMK3, dan konsultasi', () => {
    const doc = loadHtml('jasa/index.html');
    for (const id of ['riksa-uji', 'audit-smk3', 'konsultasi']) expect(doc.querySelector(`#${id}`), id).toBeTruthy();
  });

  it('setiap perusahaan punya halaman dengan semua sumber, tanggal dicek, dan Organization', () => {
    for (const p of semuaPerusahaan()) {
      const f = `perusahaan/${p.slug}/index.html`;
      expect(ada(f), f).toBe(true);
      const html = readDist(f);
      for (const s of p.sumber) expect(html, `${f} ${s}`).toContain(`href="${s.replace(/&/g, "&amp;")}"`);
      expect(html).toContain('Dicek');
      expect(html).not.toContain('href="undefined"');
      const org = types(f).find((d) => d['@type'] === 'Organization' && d.name === p.nama);
      expect(org, f).toBeTruthy();
      expect(JSON.stringify(org)).not.toMatch(/aggregateRating|review/);
    }
  });

  it('setiap perusahaan menampilkan logo (atau inisial) dan deskripsi bersumber, juga di JSON-LD', () => {
    const esc = (s: string) => s.replace(/&/g, '&amp;');
    for (const p of semuaPerusahaan()) {
      const f = `perusahaan/${p.slug}/index.html`;
      const doc = loadHtml(f);
      const html = readDist(f);
      expect(doc.querySelector('main')!.text, f).toContain(p.deskripsi.id);
      expect(html, f).toContain(`href="${esc(p.deskripsiSumber)}"`);
      if (p.logo) {
        const img = doc.querySelector(`img[src="/logo/${p.logo}"]`);
        expect(img, f).toBeTruthy();
        expect(img!.getAttribute('alt')).toBe(`Logo ${p.nama}`);
        expect(img!.getAttribute('width') && img!.getAttribute('height'), f).toBeTruthy();
        expect(ada(`logo/${p.logo}`), p.logo).toBe(true);
      } else {
        expect(doc.querySelector('[data-inisial]')?.text.trim(), f).toBe(inisial(p.nama));
      }
      const org = types(f).find((d) => d['@type'] === 'Organization' && d.name === p.nama)!;
      expect(org.description, f).toBe(p.deskripsi.id);
      if (p.logo) expect(org.logo, f).toMatch(new RegExp(`^https?://[^/]+/logo/${p.logo.replace('.', '\\.')}$`));
    }
  });

  it('kartu perusahaan di halaman wilayah memuat logo atau inisial', () => {
    for (const k of KOTA) {
      for (const [f, daftar] of [
        [`pelatihan/${k.slug}/index.html`, semuaPerusahaan().filter((p) => p.kota === k.slug && p.layanan.includes('pelatihan'))],
        [`jasa/${k.slug}/index.html`, perusahaanJasa().filter((p) => p.kota === k.slug)],
      ] as const) {
        const doc = loadHtml(f);
        for (const p of daftar) {
          const ok = p.logo ? doc.querySelector(`img[src="/logo/${p.logo}"]`) : doc.querySelectorAll('[data-inisial]').some((e) => e.text.trim() === inisial(p.nama));
          expect(ok, `${f} ${p.nama}`).toBeTruthy();
        }
      }
    }
  });

  it('tidak ada jadwal yang sudah selesai saat build', () => {
    const hariIni = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date());
    for (const f of ['index.html', 'pelatihan/index.html']) {
      for (const el of loadHtml(f).querySelectorAll('[data-selesai]')) {
        expect(el.getAttribute('data-selesai')! >= hariIni, f).toBe(true);
      }
    }
  });
});
