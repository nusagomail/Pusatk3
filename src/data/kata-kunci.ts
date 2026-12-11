// Kata kunci utama per halaman. Wajib ada di <title>, <h1>, meta description, dan paragraf pembuka
// (dijaga tests/dist/keywords.test.ts). Artikel memakai kata pertama `kataKunci` di frontmatter.
import { KOTA } from './kota';

export const KATA_KUNCI: Record<string, string> = {
  '/': 'pelatihan dan jasa K3',
  '/pelatihan/': 'pelatihan K3',
  '/jasa/': 'jasa riksa uji K3',
  '/peraturan/': 'peraturan K3',
  '/blog/': 'artikel K3',
  ...Object.fromEntries(KOTA.map((k) => [`/kota/${k.slug}/`, `pelatihan K3 ${k.nama}`])),
};
