// Bahasa situs: Indonesia (utama, di /) dan Inggris (di /en/). Keputusan pemilik 2026-12-11: klien bisa PMA.
import { id } from './id';
import { en } from './en';

export type Locale = 'id' | 'en';
export const LOCALES: readonly Locale[] = ['id', 'en'];
export type Dict = typeof id;

const DICTS: Record<Locale, Dict> = { id, en };
export const t = (locale: Locale): Dict => DICTS[locale];
export const lain = (locale: Locale): Locale => (locale === 'id' ? 'en' : 'id');

/** Bahasa halaman dari alamatnya. Komponen memakai ini lewat Astro.url.pathname. */
export const localeDari = (pathname: string): Locale => (pathname === '/en/' || pathname.startsWith('/en/') ? 'en' : 'id');
