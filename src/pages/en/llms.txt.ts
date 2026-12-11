import { buatLlms } from '../../lib/llms';
import { semuaArtikel, urlArtikel } from '../../lib/blog';
import { getSiteUrl } from '../../lib/site';

export const GET = async () => {
  const artikel = (await semuaArtikel('en')).map((a) => ({ judul: a.data.judul, deskripsi: a.data.deskripsi, path: urlArtikel(a) }));
  return new Response(buatLlms(getSiteUrl(), artikel, 'en'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
