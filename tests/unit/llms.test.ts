import { describe, expect, it } from 'vitest';
import { buatLlms, buatLlmsFull } from '../../src/lib/llms';
import { KOTA } from '../../src/data/kota';
import { KATEGORI } from '../../src/data/kategori';
import type { Perusahaan } from '../../src/lib/perusahaan';

const site = new URL('https://pusatk3.id');
const p: Perusahaan = {
  slug: 'pt-uji', nama: 'PT Uji', kota: 'surabaya', telepon: '031-1234567', wa: '6281234567890', alamat: 'Jl. Uji 1',
  layanan: ['riksa-uji'], jadwal: [], sumber: ['https://uji.example/'], dicek: '2026-12-01',
  deskripsi: { id: 'PT Uji menawarkan riksa uji pesawat angkat di Surabaya.', en: 'PT Uji offers lifting equipment inspection in Surabaya.' },
  deskripsiSumber: 'https://uji.example/tentang/',
};
const artikel = [{ judul: 'Apa itu PJK3?', deskripsi: 'Ringkasan.', path: '/blog/apa-itu-pjk3/' }];

describe('llms.txt', () => {
  const txt = buatLlms(site, artikel);
  it('memuat setiap kota dan kategori', () => {
    for (const k of KOTA) expect(txt).toContain(`https://pusatk3.id/kota/${k.slug}/`);
    for (const k of KATEGORI) expect(txt).toContain(k.label);
    expect(txt).toContain('https://pusatk3.id/peraturan/');
    expect(txt).toContain('https://pusatk3.id/blog/apa-itu-pjk3/');
  });
});

describe('llms-full.txt', () => {
  const txt = buatLlmsFull(site, [p], artikel);
  it('memuat perusahaan dengan tautan halamannya, tanpa nomor telepon atau alamat', () => {
    expect(txt).toContain('[PT Uji](https://pusatk3.id/perusahaan/pt-uji/)');
    expect(txt).not.toContain('031-1234567');
    expect(txt).not.toContain('6281234567890');
    expect(txt).not.toContain('Jl. Uji');
  });
  it('memuat deskripsi singkat perusahaan', () => {
    expect(txt).toContain('PT Uji menawarkan riksa uji pesawat angkat di Surabaya.');
  });
  it('kota tanpa perusahaan ditulis "belum ada"', () => {
    expect(txt).toMatch(/## Makassar\n\nBelum ada/);
  });
});
