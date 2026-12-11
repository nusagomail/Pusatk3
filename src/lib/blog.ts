import { getCollection, type CollectionEntry } from 'astro:content';

export type Artikel = CollectionEntry<'blog'>;
export const PER_HALAMAN = 9;

export const urlArtikel = (a: Artikel | string) => `/blog/${typeof a === 'string' ? a : a.id}/`;
export const urlHalamanBlog = (n: number) => (n <= 1 ? '/blog/' : `/blog/halaman/${n}/`);

/** Artikel terbit, terbaru dulu. Draf hanya tampil di `npm run dev`. */
export async function semuaArtikel(): Promise<Artikel[]> {
  const all = await getCollection('blog', (e) => import.meta.env.DEV || !e.data.draft);
  return all.sort((a, b) => b.data.terbit.valueOf() - a.data.terbit.valueOf());
}

export const jumlahHalamanBlog = async () => Math.max(1, Math.ceil((await semuaArtikel()).length / PER_HALAMAN));

/** Tanggal artikel (frontmatter tanpa zona waktu = UTC). */
export const tanggalArtikel = (d: Date) =>
  new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeZone: 'UTC' }).format(d);
