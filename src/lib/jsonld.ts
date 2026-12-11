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
