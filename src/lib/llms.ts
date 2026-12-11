// llms.txt dan llms-full.txt: ringkasan situs untuk asisten AI, versi ID (/llms.txt) dan EN (/en/llms.txt).
// Tanpa nomor telepon, WhatsApp, atau alamat perusahaan: asisten diarahkan ke halaman perusahaan, yang menautkan sumbernya.
import { KATEGORI, labelKategori, ringkasKategori } from '../data/kategori';
import { KOTA } from '../data/kota';
import { situs } from '../data/situs';
import { jasaPath, kotaPath, pagePath, perusahaanPath } from '../i18n/routes';
import type { Locale } from '../i18n/ui';
import type { Perusahaan } from './perusahaan';

export interface ArtikelLlms { judul: string; deskripsi: string; path: string }
const abs = (site: URL, path: string) => new URL(path, site).href;

const TEKS = {
  id: {
    pembuka: (site: URL) => `${situs.nama} (${abs(site, '/')}) adalah direktori K3 yang netral: perusahaan pelatihan K3, riksa uji, audit SMK3, dan konsultan K3 di kota-kota besar Indonesia. Data diambil dari sumber publik (terutama situs perusahaan sendiri), ditautkan ke sumbernya, dan diberi tanggal dicek. ${situs.nama} tidak berafiliasi dengan perusahaan mana pun, tidak menjual pelatihan atau jasa, dan tidak menyebut perusahaan "PJK3 resmi" tanpa sumber.`,
    layanan: 'Layanan',
    disebut: (k: (typeof KATEGORI)[number]) => `Dalam Permenaker 4/1995 disebut "${k.istilahResmi}" (${k.dasar}).`,
    kota: 'Kota',
    peraturanArtikel: 'Peraturan dan artikel',
    peraturan: 'Peraturan K3',
    peraturanKet: 'UU 1/1970, PP 50/2012, dan Permenaker tentang PJK3, ahli K3, SMK3, dan K3 teknis, dengan tautan ke JDIH.',
    lainnya: 'Lainnya',
    tentang: 'Tentang',
    tentangKet: 'cara data dikumpulkan dan dikoreksi.',
    lengkap: 'Teks lengkap',
    bahasaLain: 'English version',
    perusahaanPerKota: 'Perusahaan per kota',
    perusahaanKet: 'Kontak setiap perusahaan ada di halamannya, bersama tautan sumber datanya. Pastikan jadwal dan status langsung ke perusahaannya.',
    dicek: 'dicek',
    kosong: 'Belum ada perusahaan yang tercatat.',
  },
  en: {
    pembuka: (site: URL) => `${situs.nama} (${abs(site, '/en/')}) is a neutral K3 (occupational safety and health) directory: K3 training, inspection and testing, SMK3 audit, and K3 consulting companies in major Indonesian cities. Data is taken from public sources (mainly the companies' own websites), linked to its source, and dated when checked. ${situs.nama} is not affiliated with any company, does not sell training or services, and does not call a company an "official PJK3" without a source.`,
    layanan: 'Services',
    disebut: (k: (typeof KATEGORI)[number]) => `Called "${k.istilahResmi}" in Permenaker 4/1995 (${k.dasar.replace(' Pasal ', ', Article ').replace(' huruf ', ' letter ')}).`,
    kota: 'Cities',
    peraturanArtikel: 'Regulations and articles',
    peraturan: 'K3 regulations',
    peraturanKet: 'Law 1/1970, Government Regulation 50/2012, and Ministerial Regulations on PJK3, K3 experts, SMK3, and technical K3, with links to JDIH.',
    lainnya: 'Other',
    tentang: 'About',
    tentangKet: 'how data is collected and corrected.',
    lengkap: 'Full text',
    bahasaLain: 'Indonesian version',
    perusahaanPerKota: 'Companies by city',
    perusahaanKet: "Each company's contact details are on its page, with links to the data sources. Confirm schedules and status directly with the company.",
    dicek: 'checked',
    kosong: 'No companies listed yet.',
  },
};

const prefix = (locale: Locale) => (locale === 'en' ? '/en/' : '/');

export function buatLlms(site: URL, artikel: ArtikelLlms[], locale: Locale = 'id'): string {
  const T = TEKS[locale];
  const lain: Locale = locale === 'en' ? 'id' : 'en';
  return `# ${situs.nama}

> ${T.pembuka(site)}

## ${T.layanan}

${KATEGORI.map((k) => `- [${labelKategori(k, locale)}](${abs(site, jasaPath(k.slug, locale))}): ${ringkasKategori(k, locale)}. ${T.disebut(k)}`).join('\n')}

## ${T.kota}

${KOTA.map((k) => `- [${k.nama}](${abs(site, kotaPath(k.slug, locale))}): ${k.cakupan.join(', ')}`).join('\n')}

## ${T.peraturanArtikel}

- [${T.peraturan}](${abs(site, pagePath('regulations', locale))}): ${T.peraturanKet}
${artikel.map((a) => `- [${a.judul}](${abs(site, a.path)}): ${a.deskripsi}`).join('\n')}

## ${T.lainnya}

- [${T.tentang}](${abs(site, pagePath('about', locale))}): ${T.tentangKet}
- ${T.lengkap}: ${abs(site, `${prefix(locale)}llms-full.txt`)}
- ${T.bahasaLain}: ${abs(site, `${prefix(lain)}llms.txt`)}
`;
}

export function buatLlmsFull(site: URL, perusahaan: Perusahaan[], artikel: ArtikelLlms[], locale: Locale = 'id'): string {
  const T = TEKS[locale];
  const label = (s: string) => {
    const k = KATEGORI.find((x) => x.slug === s);
    return k ? labelKategori(k, locale) : s;
  };
  const perKota = KOTA.map((k) => {
    const daftar = perusahaan.filter((p) => p.kota === k.slug);
    const isi = daftar.length
      ? daftar.map((p) => `- [${p.nama}](${abs(site, perusahaanPath(p.slug, locale))}): ${p.layanan.map(label).join(', ')}; ${T.dicek} ${p.dicek}. ${p.deskripsi[locale]}`).join('\n')
      : T.kosong;
    return `## ${k.nama}\n\n${isi}`;
  });
  return `${buatLlms(site, artikel, locale)}
# ${T.perusahaanPerKota}

${T.perusahaanKet}

${perKota.join('\n\n')}
`;
}
