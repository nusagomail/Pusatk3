import { situs } from '../data/situs';

const abs = (site: URL, p: string): string => new URL(p, site).href;

/** Organisasi pengelola situs: hanya nama, URL, logo, dan kontak WhatsApp (tanpa alamat; situs tanpa kantor). */
export function orgJsonLd(site: URL): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': abs(site, '/#organization'),
    name: situs.nama,
    url: abs(site, '/'),
    logo: abs(site, '/icon-512.png'),
    description: situs.ringkas,
    contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', url: `https://wa.me/${situs.waNomor}`, availableLanguage: 'id' },
  };
}

export function websiteJsonLd(site: URL): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': abs(site, '/#website'),
    name: situs.nama,
    url: abs(site, '/'),
    inLanguage: 'id',
    publisher: { '@id': abs(site, '/#organization') },
  };
}

export function breadcrumbJsonLd(site: URL, items: { name: string; path: string }[]): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(site, it.path) })),
  };
}

/** Daftar perusahaan di sebuah halaman (urut abjad, sama dengan tampilan). */
export function itemListJsonLd(site: URL, nama: string, items: { nama: string; path: string }[]): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: nama,
    numberOfItems: items.length,
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.nama, url: abs(site, it.path) })),
  };
}

/** Perusahaan di direktori: hanya data yang tertulis di sumber publiknya (tanpa rating atau ulasan). */
export function perusahaanJsonLd(
  site: URL,
  p: { nama: string; slug: string; situs?: string; telepon?: string; alamat?: string; kotaNama?: string },
): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: p.nama,
    url: abs(site, `/perusahaan/${p.slug}/`),
    ...(p.situs ? { sameAs: [p.situs] } : {}),
    ...(p.telepon ? { telephone: p.telepon } : {}),
    ...(p.alamat || p.kotaNama
      ? { address: { '@type': 'PostalAddress', ...(p.alamat ? { streetAddress: p.alamat } : {}), ...(p.kotaNama ? { addressLocality: p.kotaNama } : {}), addressCountry: 'ID' } }
      : {}),
  };
}
