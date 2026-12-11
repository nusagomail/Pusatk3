import { buatLlmsFull } from '../../lib/llms';
import { semuaArtikel, urlArtikel } from '../../lib/blog';
import { semuaPerusahaan } from '../../lib/perusahaan';
import { getSiteUrl } from '../../lib/site';

export const GET = async () => {
  const artikel = (await semuaArtikel('en')).map((a) => ({ judul: a.data.judul, deskripsi: a.data.deskripsi, path: urlArtikel(a) }));
  return new Response(buatLlmsFull(getSiteUrl(), semuaPerusahaan(), artikel, 'en'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
