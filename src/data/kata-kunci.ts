// Kata kunci utama per halaman, ID dan EN. Wajib ada di <title>, <h1>, meta description, dan paragraf pembuka
// (dijaga tests/dist/keywords.test.ts). Artikel memakai kata pertama `kataKunci` di frontmatter.
import { KOTA } from './kota';

export const KATA_KUNCI: Record<string, string> = {
  '/': 'pelatihan dan jasa K3',
  '/pelatihan/': 'pelatihan K3',
  '/jasa/': 'jasa riksa uji K3',
  '/peraturan/': 'peraturan K3',
  '/blog/': 'artikel K3',
  ...Object.fromEntries(KOTA.map((k) => [`/kota/${k.slug}/`, `jasa K3 di ${k.nama}`])),
  ...Object.fromEntries(KOTA.map((k) => [`/pelatihan/${k.slug}/`, `pelatihan K3 ${k.nama}`])),
  ...Object.fromEntries(KOTA.map((k) => [`/jasa/${k.slug}/`, `jasa riksa uji K3 ${k.nama}`])),
  '/en/': 'K3 training and services',
  '/en/training/': 'K3 training',
  '/en/services/': 'K3 inspection services',
  '/en/regulations/': 'K3 regulations',
  '/en/blog/': 'K3 articles',
  ...Object.fromEntries(KOTA.map((k) => [`/en/cities/${k.slug}/`, `K3 in ${k.nama}`])),
  ...Object.fromEntries(KOTA.map((k) => [`/en/training/${k.slug}/`, `K3 training ${k.nama}`])),
  ...Object.fromEntries(KOTA.map((k) => [`/en/services/${k.slug}/`, `K3 inspection services ${k.nama}`])),
};
