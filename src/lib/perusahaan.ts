// Data direktori: satu berkas JSON per perusahaan di data/perusahaan/ (aturannya: tests/unit/data-perusahaan.test.ts).
// Urutan selalu netral: perusahaan per abjad nama, jadwal per tanggal mulai.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { SlugKategori } from '../data/kategori';

export interface Jadwal {
  judul: string;
  /** Tanggal ISO (YYYY-MM-DD). */
  mulai: string;
  selesai: string;
  /** Kota tempat pelatihan, atau "Daring". */
  tempat: string;
  sumber: string;
  dicek: string;
}

export interface Perusahaan {
  slug: string;
  nama: string;
  kota: string;
  alamat?: string;
  telepon?: string;
  wa?: string;
  situs?: string;
  layanan: SlugKategori[];
  pelatihan?: string[];
  jadwal: Jadwal[];
  /** Klaim status (mis. penunjukan PJK3) hanya bila ada sumber resmi yang bisa ditunjukkan. */
  klaim?: { teks: string; sumber: string }[];
  sumber: string[];
  dicek: string;
}

export type JadwalPerusahaan = Jadwal & { perusahaan: Perusahaan };

export function slugDari(nama: string): string {
  return nama
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const folder = () => ['data/perusahaan', ...(process.env.INCLUDE_FIXTURES === '1' ? ['tests/fixtures/perusahaan'] : [])];
const cache = new Map<string, Perusahaan[]>();

export function semuaPerusahaan(): Perusahaan[] {
  const kunci = folder().join('|');
  let hasil = cache.get(kunci);
  if (!hasil) {
    hasil = folder()
      .flatMap((d) => {
        const dir = join(process.cwd(), d);
        return existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => join(dir, f)) : [];
      })
      .map((f) => {
        const p = JSON.parse(readFileSync(f, 'utf8')) as Omit<Perusahaan, 'slug'>;
        return { ...p, jadwal: p.jadwal ?? [], slug: slugDari(p.nama) };
      })
      .sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
    cache.set(kunci, hasil);
  }
  return hasil;
}

export const perusahaan = (slug: string) => semuaPerusahaan().find((p) => p.slug === slug);
export const diKota = (kota: string) => semuaPerusahaan().filter((p) => p.kota === kota);
export const denganLayanan = (k: SlugKategori) => semuaPerusahaan().filter((p) => p.layanan.includes(k));

/** Jadwal yang belum selesai pada `hariIni` (YYYY-MM-DD), urut tanggal mulai lalu nama perusahaan. */
export function jadwalMendatang(hariIni: string, daftar: Perusahaan[] = semuaPerusahaan()): JadwalPerusahaan[] {
  return daftar
    .flatMap((p) => p.jadwal.filter((j) => j.selesai >= hariIni).map((j) => ({ ...j, perusahaan: p })))
    .sort((a, b) => a.mulai.localeCompare(b.mulai) || a.perusahaan.nama.localeCompare(b.perusahaan.nama, 'id'));
}

/** Tanggal hari ini di zona Asia/Jakarta (YYYY-MM-DD). */
export function hariIniJakarta(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(now);
}
