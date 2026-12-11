import { getCollection, type CollectionEntry } from 'astro:content';
import { blogIndexPath, blogPath } from '../i18n/routes';
import { lain, type Locale } from '../i18n/ui';
import { tanggalPanjang } from './tanggal';

export type Artikel = CollectionEntry<'blog'>;
export const PER_HALAMAN = 9;

/** Id koleksi = `<bahasa>/<slug>`. */
export const localeArtikel = (a: Artikel): Locale => (a.id.startsWith('en/') ? 'en' : 'id');
export const slugArtikel = (a: Artikel) => a.id.replace(/^(id|en)\//, '');
export const urlArtikel = (a: Artikel) => blogPath(slugArtikel(a), localeArtikel(a));
export const urlHalamanBlog = (n: number, locale: Locale = 'id') => blogIndexPath(locale, n);

/** Artikel terbit dalam satu bahasa, terbaru dulu. Draf hanya tampil di `npm run dev`. */
export async function semuaArtikel(locale: Locale = 'id'): Promise<Artikel[]> {
  const all = await getCollection('blog', (e) => (import.meta.env.DEV || !e.data.draft) && localeArtikel(e) === locale);
  return all.sort((a, b) => b.data.terbit.valueOf() - a.data.terbit.valueOf());
}

/** Artikel yang sama dalam bahasa lain, bila ada dan terbit. */
export async function pasangan(a: Artikel): Promise<Artikel | undefined> {
  if (!a.data.terjemahan) return undefined;
  return (await semuaArtikel(lain(localeArtikel(a)))).find((x) => slugArtikel(x) === a.data.terjemahan);
}

export const jumlahHalamanBlog = async (locale: Locale = 'id') =>
  Math.max(1, Math.ceil((await semuaArtikel(locale)).length / PER_HALAMAN));

/** Tanggal artikel (frontmatter tanpa zona waktu = UTC). */
export const tanggalArtikel = (d: Date, locale: Locale = 'id') => tanggalPanjang(d.toISOString().slice(0, 10), locale);
