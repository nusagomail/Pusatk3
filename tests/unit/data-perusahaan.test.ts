// Aturan data direktori: setiap berkas di data/perusahaan (dan fixture tes) harus lolos semua aturan ini.
import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { KATEGORI } from '../../src/data/kategori';
import { KOTA } from '../../src/data/kota';
import { slugDari } from '../../src/lib/perusahaan';

const FIELD = new Set(['nama', 'kota', 'alamat', 'telepon', 'wa', 'situs', 'layanan', 'pelatihan', 'jadwal', 'klaim', 'sumber', 'dicek', 'deskripsi', 'deskripsiSumber', 'logo', 'logoSumber']);
const FIELD_JADWAL = new Set(['judul', 'mulai', 'selesai', 'tempat', 'sumber', 'dicek']);
const KLAIM = /PJK3 resmi|terakreditasi|bersertifikat|terdaftar/i;
// Kata klaim yang tidak boleh ada di deskripsi (ID dan EN), walaupun situs perusahaan menulisnya.
const KLAIM_DESKRIPSI =
  /\b(terpercaya|terbaik|terkemuka|terdepan|resmi|terakreditasi|berpengalaman|profesional|nomor satu|trusted|best|leading|official|accredited|certified|experienced|professional|number one|premier)\b/i;
const SVG_BAHAYA = /<script|\son\w+\s*=|style\s*=|<style|(?:xlink:)?href\s*=\s*"(?!#)/i;
const host = (s: string) => new URL(s).host.replace(/^www\./, '');
const HARI = 24 * 60 * 60 * 1000;
const hariIni = new Date();

const berkas = ['data/perusahaan', 'tests/fixtures/perusahaan'].flatMap((d) =>
  existsSync(d) ? readdirSync(d).filter((f) => f.endsWith('.json')).map((f) => join(d, f)) : [],
);

const tanggal = (s: unknown) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
const https = (s: unknown) => {
  try {
    return typeof s === 'string' && new URL(s).protocol === 'https:';
  } catch {
    return false;
  }
};
/** Data asli harus dicek ulang paling lama setahun sekali; fixture tes dikecualikan dari batas umur. */
const dicekWajar = (s: string, f: string) => {
  const t = Date.parse(s);
  return t <= hariIni.getTime() && (f.startsWith('tests/') || hariIni.getTime() - t <= 365 * HARI);
};

describe('data perusahaan', () => {
  it('ada fixture untuk tes', () => {
    expect(berkas.some((f) => f.startsWith('tests/'))).toBe(true);
  });

  it('slug (nama berkas) unik di seluruh data', () => {
    const slug = berkas.filter((f) => f.startsWith('data/')).map((f) => f.split('/').pop());
    expect(new Set(slug).size).toBe(slug.length);
  });

  for (const f of berkas) {
    describe(f, () => {
      const teks = readFileSync(f, 'utf8');
      const d = JSON.parse(teks) as Record<string, unknown>;

      it('nama berkas sama dengan slug nama', () => {
        expect(f.split('/').pop()).toBe(`${slugDari(String(d.nama))}.json`);
      });

      it('hanya field yang dikenal (tanpa urutan atau unggulan)', () => {
        expect(Object.keys(d).filter((k) => !FIELD.has(k))).toEqual([]);
      });

      it('kota dan layanan dari daftar', () => {
        expect(KOTA.map((k) => k.slug)).toContain(d.kota);
        const layanan = d.layanan as string[];
        expect(layanan.length).toBeGreaterThan(0);
        for (const l of layanan) expect(KATEGORI.map((k) => k.slug)).toContain(l);
        expect(new Set(layanan).size).toBe(layanan.length);
      });

      it('sumber https dan tanggal dicek dalam 365 hari terakhir', () => {
        const sumber = d.sumber as string[];
        expect(sumber.length).toBeGreaterThan(0);
        for (const s of sumber) expect(https(s), s).toBe(true);
        expect(tanggal(d.dicek)).toBe(true);
        expect(dicekWajar(d.dicek as string, f), `dicek ${d.dicek}`).toBe(true);
        if (d.situs !== undefined) expect(https(d.situs)).toBe(true);
      });

      it('jadwal lengkap: tanggal valid, mulai ≤ selesai, sumber https, dicek wajar', () => {
        for (const j of (d.jadwal ?? []) as Record<string, unknown>[]) {
          expect(Object.keys(j).filter((k) => !FIELD_JADWAL.has(k))).toEqual([]);
          expect(typeof j.judul === 'string' && j.judul.length > 2).toBe(true);
          expect(typeof j.tempat === 'string' && j.tempat.length > 1).toBe(true);
          expect(tanggal(j.mulai) && tanggal(j.selesai)).toBe(true);
          expect((j.mulai as string) <= (j.selesai as string)).toBe(true);
          expect(https(j.sumber)).toBe(true);
          expect(tanggal(j.dicek) && dicekWajar(j.dicek as string, f)).toBe(true);
        }
      });

      it('deskripsi singkat ID dan EN dari halaman perusahaan sendiri, tanpa kata klaim', () => {
        const desk = d.deskripsi as { id?: unknown; en?: unknown } | undefined;
        expect(desk, 'deskripsi wajib').toBeTypeOf('object');
        expect(Object.keys(desk!).sort()).toEqual(['en', 'id']);
        for (const b of ['id', 'en'] as const) {
          const t = desk![b];
          expect(typeof t === 'string' && t.length >= 40 && t.length <= 240, `${b}: ${String(t)}`).toBe(true);
          expect(KLAIM_DESKRIPSI.test(t as string), `${b}: ${String(t)}`).toBe(false);
        }
        expect(https(d.deskripsiSumber)).toBe(true);
        const asal = [d.situs, ...(d.sumber as string[])].filter((x): x is string => typeof x === 'string').map(host);
        expect(asal, String(d.deskripsiSumber)).toContain(host(d.deskripsiSumber as string));
      });

      it('logo (bila ada) dari situs perusahaan, tersimpan di public/logo, kecil, SVG tanpa skrip', () => {
        if (d.logo === undefined) {
          expect(d.logoSumber).toBeUndefined();
          return;
        }
        const slug = slugDari(String(d.nama));
        expect(d.logo).toMatch(new RegExp(`^${slug}\\.(svg|png|webp)$`));
        expect(https(d.logoSumber)).toBe(true);
        const asal = [d.situs, ...(d.sumber as string[])].filter((x): x is string => typeof x === 'string').map(host);
        expect(asal, String(d.logoSumber)).toContain(host(d.logoSumber as string));
        const berkasLogo = join('public/logo', d.logo as string);
        expect(existsSync(berkasLogo), berkasLogo).toBe(true);
        const isi = readFileSync(berkasLogo);
        expect(isi.length).toBeLessThanOrEqual(60 * 1024);
        if ((d.logo as string).endsWith('.svg')) expect(SVG_BAHAYA.test(isi.toString('utf8'))).toBe(false);
      });

      it('klaim status (PJK3 resmi, terdaftar, dst.) hanya di klaim[] yang bersumber', () => {
        const tanpaKlaim = JSON.stringify({ ...d, klaim: undefined });
        expect(KLAIM.test(tanpaKlaim)).toBe(false);
        for (const k of (d.klaim ?? []) as { teks: string; sumber: string }[]) expect(https(k.sumber)).toBe(true);
      });
    });
  }
});
