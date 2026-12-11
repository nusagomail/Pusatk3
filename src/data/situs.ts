import type { Locale } from '../i18n/ui';
import { pagePath, type PageKey } from '../i18n/routes';
import { t } from '../i18n/ui';

// Identitas situs dan kontak. Nomor WhatsApp hanya ditulis di sini (dijaga tests/unit/situs.test.ts).
export const situs = {
  nama: 'Pusat K3',
  domain: 'pusatk3.id',
  /** Satu kalimat tentang situs; dipakai di footer, JSON-LD, dan llms.txt. */
  ringkas: 'Direktori netral perusahaan pelatihan K3, riksa uji, audit SMK3, dan konsultasi K3 di kota-kota besar Indonesia.',
  waNomor: '6285186800193',
  waTampil: '+62 851-8680-0193',
} as const;

export function waLink(pesan: string): string {
  return `https://wa.me/${situs.waNomor}?text=${encodeURIComponent(pesan)}`;
}

/** Pesan awal untuk koreksi data, usul perusahaan, atau permintaan hapus. */
export function pesanKoreksi(topik: string, url: string, locale: Locale = 'id'): string {
  if (locale === 'en') {
    return ['Hello Pusat K3, I would like to send a data correction or suggestion.', '', `About: ${topik}`, `Page: ${url}`, '', 'Details:'].join('\n');
  }
  return ['Halo Pusat K3, saya ingin mengirim koreksi atau usulan data.', '', `Tentang: ${topik}`, `Halaman: ${url}`, '', 'Isi:'].join('\n');
}

export interface ItemMenu { key: PageKey; href: string; label: string }

const MENU_KEYS = ['training', 'services', 'cities', 'regulations', 'blog', 'about', 'contact'] as const;

/** Menu utama header dan footer, dalam bahasa halaman. */
export const MENU = (locale: Locale): ItemMenu[] =>
  MENU_KEYS.map((key) => ({ key, href: pagePath(key, locale), label: t(locale).nav[key] }));
