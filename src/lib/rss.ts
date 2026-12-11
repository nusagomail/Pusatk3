import rss from '@astrojs/rss';
import { semuaArtikel, urlArtikel } from './blog';
import { getSiteUrl } from './site';
import type { Locale } from '../i18n/ui';

const TEKS = {
  id: { title: 'Blog Pusat K3', description: 'Artikel K3 dari Pusat K3: PJK3, riksa uji, pelatihan, dan peraturan K3.' },
  en: { title: 'Pusat K3 Blog', description: 'K3 articles from Pusat K3: PJK3, inspection and testing, training, and K3 regulations in Indonesia.' },
};

/** Umpan RSS artikel blog per bahasa, dengan tautan absolut. */
export async function buatRss(locale: Locale = 'id'): Promise<Response> {
  const site = getSiteUrl();
  return rss({
    ...TEKS[locale],
    site: site.href,
    trailingSlash: true,
    customData: `<language>${locale}</language>`,
    items: (await semuaArtikel(locale)).map((a) => ({
      title: a.data.judul,
      description: a.data.deskripsi,
      pubDate: a.data.terbit,
      link: new URL(urlArtikel(a), site).href,
    })),
  });
}
