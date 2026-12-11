// Kota awal direktori (keputusan pemilik, 2026-12-11). `cakupan` = nama kota/kabupaten yang masuk wilayah ini.
export interface Kota { slug: string; nama: string; cakupan: readonly string[] }

export const KOTA: readonly Kota[] = [
  { slug: 'jabodetabek', nama: 'Jabodetabek', cakupan: ['Jakarta', 'Bogor', 'Depok', 'Tangerang', 'Tangerang Selatan', 'Bekasi'] },
  { slug: 'bandung', nama: 'Bandung', cakupan: ['Bandung', 'Cimahi'] },
  { slug: 'semarang', nama: 'Semarang', cakupan: ['Semarang'] },
  { slug: 'surabaya', nama: 'Surabaya', cakupan: ['Surabaya', 'Sidoarjo', 'Gresik'] },
  { slug: 'medan', nama: 'Medan', cakupan: ['Medan', 'Deli Serdang'] },
  { slug: 'batam', nama: 'Batam', cakupan: ['Batam'] },
  { slug: 'balikpapan', nama: 'Balikpapan', cakupan: ['Balikpapan'] },
  { slug: 'makassar', nama: 'Makassar', cakupan: ['Makassar'] },
];

export const kota = (slug: string) => KOTA.find((k) => k.slug === slug);
