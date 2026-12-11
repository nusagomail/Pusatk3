// Pasangan alamat halaman ID (/) dan EN (/en/). Semua tautan antarhalaman memakai fungsi ini.
import type { Locale } from './ui';

export const PAGE_KEYS = ['home', 'training', 'services', 'cities', 'regulations', 'blog', 'about', 'contact', 'privacy'] as const;
export type PageKey = (typeof PAGE_KEYS)[number];
/** Alamat halaman yang sama dalam bahasa lain (untuk hreflang dan tombol bahasa). */
export type Alternates = Partial<Record<Locale, string>>;

const PAGES: Record<PageKey, Record<Locale, string>> = {
  home: { id: '/', en: '/en/' },
  training: { id: '/pelatihan/', en: '/en/training/' },
  services: { id: '/jasa/', en: '/en/services/' },
  cities: { id: '/kota/', en: '/en/cities/' },
  regulations: { id: '/peraturan/', en: '/en/regulations/' },
  blog: { id: '/blog/', en: '/en/blog/' },
  about: { id: '/tentang/', en: '/en/about/' },
  contact: { id: '/kontak/', en: '/en/contact/' },
  privacy: { id: '/kebijakan-privasi/', en: '/en/privacy-policy/' },
};

export const pagePath = (key: PageKey, locale: Locale): string => PAGES[key][locale];
export const kotaPath = (slug: string, locale: Locale) => `${pagePath('cities', locale)}${slug}/`;
/** Halaman wilayah per jenis: pelatihan dan jasa tidak dicampur. */
export const pelatihanKotaPath = (slug: string, locale: Locale) => `${pagePath('training', locale)}${slug}/`;
export const jasaKotaPath = (slug: string, locale: Locale) => `${pagePath('services', locale)}${slug}/`;
export const perusahaanPath = (slug: string, locale: Locale) => `${locale === 'en' ? '/en/companies/' : '/perusahaan/'}${slug}/`;
export const blogPath = (slug: string, locale: Locale) => `${pagePath('blog', locale)}${slug}/`;
export const blogIndexPath = (locale: Locale, page = 1) =>
  page <= 1 ? pagePath('blog', locale) : `${pagePath('blog', locale)}${locale === 'en' ? 'page' : 'halaman'}/${page}/`;
/** Halaman jenis layanan: pelatihan punya halaman sendiri, jasa lain berupa bagian di halaman jasa. */
export const jasaPath = (slug: string, locale: Locale) =>
  slug === 'pelatihan' ? pagePath('training', locale) : `${pagePath('services', locale)}#${slug}`;
/** Alternates untuk halaman tetap. */
export const alternatesOf = (key: PageKey): Alternates => ({ id: pagePath(key, 'id'), en: pagePath(key, 'en') });

/**
 * Pasangan bahasa untuk sebuah alamat halaman tetap, kota, atau perusahaan (dipakai sitemap). Artikel blog tidak
 * dipetakan di sini; pasangannya ada di tag hreflang halaman artikel.
 */
export function pasanganAlamat(path: string): Alternates | undefined {
  for (const k of PAGE_KEYS) {
    if (PAGES[k].id === path || PAGES[k].en === path) return alternatesOf(k);
  }
  const m = /^\/(?:kota|en\/cities)\/([a-z0-9-]+)\/$/.exec(path) ?? undefined;
  if (m) return { id: kotaPath(m[1]!, 'id'), en: kotaPath(m[1]!, 'en') };
  const pk = /^\/(?:pelatihan|en\/training)\/([a-z0-9-]+)\/$/.exec(path) ?? undefined;
  if (pk) return { id: pelatihanKotaPath(pk[1]!, 'id'), en: pelatihanKotaPath(pk[1]!, 'en') };
  const jk = /^\/(?:jasa|en\/services)\/([a-z0-9-]+)\/$/.exec(path) ?? undefined;
  if (jk) return { id: jasaKotaPath(jk[1]!, 'id'), en: jasaKotaPath(jk[1]!, 'en') };
  const p = /^\/(?:perusahaan|en\/companies)\/([a-z0-9-]+)\/$/.exec(path) ?? undefined;
  if (p) return { id: perusahaanPath(p[1]!, 'id'), en: perusahaanPath(p[1]!, 'en') };
  return undefined;
}
