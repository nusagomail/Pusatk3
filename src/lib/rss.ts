import rss from '@astrojs/rss';
import { semuaArtikel, urlArtikel } from './blog';
import { getSiteUrl } from './site';

/** Umpan RSS artikel blog, dengan tautan absolut. */
export async function buatRss(): Promise<Response> {
  const site = getSiteUrl();
  return rss({
    title: 'Blog Pusat K3',
    description: 'Artikel K3 dari Pusat K3: PJK3, riksa uji, pelatihan, dan peraturan K3.',
    site: site.href,
    trailingSlash: true,
    customData: '<language>id</language>',
    items: (await semuaArtikel()).map((a) => ({
      title: a.data.judul,
      description: a.data.deskripsi,
      pubDate: a.data.terbit,
      link: new URL(urlArtikel(a), site).href,
    })),
  });
}
