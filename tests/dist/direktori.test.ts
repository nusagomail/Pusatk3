// Halaman direktori di build produksi (data asli di data/perusahaan; fixture hanya di e2e).
import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { loadHtml, readDist } from './helpers';
import { KOTA } from '../../src/data/kota';
import { inisial, semuaPerusahaan } from '../../src/lib/perusahaan';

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

  it('setiap kota punya halaman, dengan ItemList; kota kosong menampilkan "Belum ada"', () => {
    for (const k of KOTA) {
      const f = `kota/${k.slug}/index.html`;
      expect(ada(f), f).toBe(true);
      const ld = types(f);
      expect(ld.map((d) => d['@type']), f).toContain('ItemList');
      const jumlah = semuaPerusahaan().filter((p) => p.kota === k.slug).length;
      if (jumlah === 0) expect(loadHtml(f).querySelector('main')!.text, f).toContain('Belum ada');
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

  it('kartu perusahaan di halaman kota memuat logo atau inisial', () => {
    for (const k of KOTA) {
      const daftar = semuaPerusahaan().filter((p) => p.kota === k.slug);
      if (!daftar.length) continue;
      const doc = loadHtml(`kota/${k.slug}/index.html`);
      for (const p of daftar) {
        const ok = p.logo ? doc.querySelector(`img[src="/logo/${p.logo}"]`) : doc.querySelectorAll('[data-inisial]').some((e) => e.text.trim() === inisial(p.nama));
        expect(ok, `${k.slug} ${p.nama}`).toBeTruthy();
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
