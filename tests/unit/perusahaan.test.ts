import { describe, expect, it } from 'vitest';
import { denganLayanan, diKota, jadwalMendatang, inisial, perusahaan, semuaPerusahaan, slugDari } from '../../src/lib/perusahaan';

process.env.INCLUDE_FIXTURES = '1';
const FIXTURE = ['pt-contoh-selamat', 'cv-contoh-aman', 'pt-aman-sehat-persero'];

describe('slugDari', () => {
  it('membuang tanda baca dan bentuk badan usaha tetap ikut', () => {
    expect(slugDari('PT. Aman & Sehat (Persero)')).toBe('pt-aman-sehat-persero');
    expect(slugDari('CV  Contoh   Aman')).toBe('cv-contoh-aman');
    expect(slugDari('Lembaga K3 Ñusantara')).toBe('lembaga-k3-nusantara');
  });
});

describe('perusahaan (fixture)', () => {
  it('urut abjad nama (netral)', () => {
    const nama = semuaPerusahaan().map((p) => p.nama);
    expect(nama).toEqual([...nama].sort((a, b) => a.localeCompare(b, 'id')));
    expect(nama).toContain('PT Contoh Selamat');
  });

  it('mencari per slug, kota, dan layanan', () => {
    expect(perusahaan('pt-contoh-selamat')?.kota).toBe('jabodetabek');
    expect(perusahaan('tidak-ada')).toBeUndefined();
    // Data asli ikut dimuat; yang diperiksa hanya fixture dan urutannya.
    const fx = (xs: { slug: string }[]) => xs.map((p) => p.slug).filter((s) => FIXTURE.includes(s));
    expect(fx(diKota('surabaya'))).toEqual(['cv-contoh-aman', 'pt-aman-sehat-persero']);
    expect(fx(denganLayanan('audit-smk3'))).toEqual(['cv-contoh-aman']);
  });

  it('jadwalMendatang membuang yang sudah selesai dan mengurutkan per tanggal mulai', () => {
    const j = jadwalMendatang('2090-01-10');
    const judul = j.map((x) => `${x.perusahaan.slug}:${x.judul}`);
    expect(judul).not.toContain('pt-contoh-selamat:Operator Forklift'); // selesai 2090-01-09
    expect(judul).toContain('pt-contoh-selamat:Juru Ikat (Rigger)'); // selesai 2090-01-10 = hari ini
    expect(j.map((x) => x.mulai)).toEqual([...j.map((x) => x.mulai)].sort());
  });
});

describe('inisial', () => {
  it('dua huruf dari nama tanpa bentuk badan usaha', () => {
    expect(inisial('PT Harta Rabel Lindo')).toBe('HR');
    expect(inisial('MG Group')).toBe('MG');
    expect(inisial('CV Contoh Aman')).toBe('CA');
    expect(inisial('PT. Aman & Sehat (Persero)')).toBe('AS');
    expect(inisial('JKTI')).toBe('JK');
  });
});

import { wilayahTempat } from '../../src/lib/perusahaan';
describe('wilayahTempat', () => {
  it('memetakan tempat jadwal ke wilayah', () => {
    expect(wilayahTempat('Bandung')).toBe('bandung');
    expect(wilayahTempat('Bekasi (blended)')).toBe('jabodetabek');
    expect(wilayahTempat('Jakarta')).toBe('jabodetabek');
    expect(wilayahTempat('Tangerang Selatan')).toBe('jabodetabek');
    expect(wilayahTempat('Kota Cimahi')).toBe('bandung');
    expect(wilayahTempat('Sidoarjo')).toBe('surabaya');
  });
  it('daring dan kota di luar wilayah tidak dipetakan', () => {
    expect(wilayahTempat('Daring')).toBeUndefined();
    expect(wilayahTempat('Yogyakarta')).toBeUndefined();
    expect(wilayahTempat('Bandungan')).toBeUndefined();
  });
});
