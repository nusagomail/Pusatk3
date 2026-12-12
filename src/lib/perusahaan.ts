// Data direktori: satu berkas JSON per perusahaan di data/perusahaan/ (aturannya: tests/unit/data-perusahaan.test.ts).
// Urutan selalu netral: perusahaan per abjad nama, jadwal per tanggal mulai.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { SlugKategori } from '../data/kategori';
import { KOTA } from '../data/kota';
import { jasaKotaPath, pelatihanKotaPath } from '../i18n/routes';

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
  /** Ringkasan netral 1–2 kalimat yang ditulis dari halaman perusahaan sendiri (tanpa klaim). */
  deskripsi: { id: string; en: string };
  /** Halaman perusahaan yang dibaca untuk deskripsi. */
  deskripsiSumber: string;
  /** Nama berkas logo di public/logo/ (diambil dari situs perusahaan). Tanpa logo: tampil inisial. */
  logo?: string;
  logoSumber?: string;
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

const BADAN_USAHA = new Set(['pt', 'cv', 'ud', 'tbk', 'persero', 'pt.', 'cv.']);

/** Dua huruf pengganti logo: huruf awal dua kata pertama nama, tanpa PT/CV/Persero; satu kata → dua huruf pertamanya. */
export function inisial(nama: string): string {
  const kata = nama
    .replace(/\(.*?\)/g, ' ')
    .split(/[^\p{L}\p{N}.]+/u)
    .filter((k) => k && !BADAN_USAHA.has(k.toLowerCase()))
    .map((k) => k.replace(/\./g, ''))
    .filter(Boolean);
  const hasil = kata.length >= 2 ? kata[0][0] + kata[1][0] : (kata[0] ?? nama).slice(0, 2);
  return hasil.toUpperCase();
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
/** Perusahaan jasa (riksa uji, audit SMK3, konsultasi): semua layanan selain pelatihan. */
export const jasaSaja = (p: Perusahaan) => p.layanan.filter((l) => l !== 'pelatihan');
export const perusahaanJasa = () => semuaPerusahaan().filter((p) => jasaSaja(p).length > 0);

/**
 * Wilayah (slug KOTA) tempat sebuah jadwal diadakan, dari teks `tempat` ("Bandung", "Bekasi (blended)").
 * Dicocokkan per kata dengan `cakupan`; nama terpanjang menang ("Tangerang Selatan" sebelum "Tangerang").
 * "Daring" dan kota di luar delapan wilayah: undefined.
 */
export function wilayahTempat(tempat: string): string | undefined {
  const t = ` ${tempat.toLowerCase().replace(/[^a-z0-9]+/g, ' ')} `;
  let hasil: { slug: string; panjang: number } | undefined;
  for (const k of KOTA) {
    for (const c of [k.nama, ...k.cakupan]) {
      const n = c.toLowerCase();
      if (t.includes(` ${n} `) && (!hasil || n.length > hasil.panjang)) hasil = { slug: k.slug, panjang: n.length };
    }
  }
  return hasil?.slug;
}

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

/**
 * Halaman wilayah tanpa data: tidak ada perusahaan (dan, untuk pelatihan, tidak ada jadwal mendatang yang diadakan
 * di sana). Halaman ini tetap ada untuk pengunjung, tetapi `noindex` dan tidak masuk sitemap, karena Google
 * menggolongkan halaman templat tanpa isi sebagai konten tipis.
 */
export function wilayahKosong(
  jenis: 'pelatihan' | 'jasa', kota: string, hariIni: string = hariIniJakarta(), daftar: Perusahaan[] = semuaPerusahaan(),
): boolean {
  if (jenis === 'jasa') return !daftar.some((p) => p.kota === kota && jasaSaja(p).length > 0);
  const penyelenggara = daftar.some((p) => p.kota === kota && p.layanan.includes('pelatihan'));
  const jadwal = jadwalMendatang(hariIni, daftar).some((j) => wilayahTempat(j.tempat) === kota);
  return !penyelenggara && !jadwal;
}

/** Alamat ID dan EN semua halaman wilayah yang kosong (untuk filter sitemap). */
export function alamatWilayahKosong(hariIni: string = hariIniJakarta(), daftar: Perusahaan[] = semuaPerusahaan()): string[] {
  return KOTA.flatMap((k) => [
    ...(wilayahKosong('pelatihan', k.slug, hariIni, daftar) ? [pelatihanKotaPath(k.slug, 'id'), pelatihanKotaPath(k.slug, 'en')] : []),
    ...(wilayahKosong('jasa', k.slug, hariIni, daftar) ? [jasaKotaPath(k.slug, 'id'), jasaKotaPath(k.slug, 'en')] : []),
  ]);
}
