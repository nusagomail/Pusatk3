// Halaman direktori di build produksi (data asli di data/perusahaan; fixture hanya di e2e).
import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { loadHtml, readDist } from './helpers';
import { KOTA } from '../../src/data/kota';
import { semuaPerusahaan } from '../../src/lib/perusahaan';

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

  it('tidak ada jadwal yang sudah selesai saat build', () => {
    const hariIni = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date());
    for (const f of ['index.html', 'pelatihan/index.html']) {
      for (const el of loadHtml(f).querySelectorAll('[data-selesai]')) {
        expect(el.getAttribute('data-selesai')! >= hariIni, f).toBe(true);
      }
    }
  });
});
