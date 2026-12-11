// llms.txt dan llms-full.txt: ringkasan situs untuk asisten AI. Tanpa nomor telepon, WhatsApp, atau alamat
// perusahaan: asisten diarahkan ke halaman perusahaan, yang menautkan sumbernya.
import { KATEGORI } from '../data/kategori';
import { KOTA } from '../data/kota';
import { situs } from '../data/situs';
import type { Perusahaan } from './perusahaan';

export interface ArtikelLlms { judul: string; deskripsi: string; path: string }
const abs = (site: URL, path: string) => new URL(path, site).href;
const jasaPath = (slug: string) => (slug === 'pelatihan' ? '/pelatihan/' : `/jasa/#${slug}`);

const pembuka = (site: URL) => `# ${situs.nama}

> ${situs.nama} (${abs(site, '/')}) adalah direktori K3 yang netral: perusahaan pelatihan K3, riksa uji, audit SMK3, dan konsultan K3 di kota-kota besar Indonesia. Data diambil dari sumber publik (terutama situs perusahaan sendiri), ditautkan ke sumbernya, dan diberi tanggal dicek. ${situs.nama} tidak berafiliasi dengan perusahaan mana pun, tidak menjual pelatihan atau jasa, dan tidak menyebut perusahaan "PJK3 resmi" tanpa sumber.`;

export function buatLlms(site: URL, artikel: ArtikelLlms[]): string {
  return `${pembuka(site)}

## Layanan

${KATEGORI.map((k) => `- [${k.label}](${abs(site, jasaPath(k.slug))}): ${k.ringkas}. Dalam Permenaker 4/1995 disebut "${k.istilahResmi}" (${k.dasar}).`).join('\n')}

## Kota

${KOTA.map((k) => `- [${k.nama}](${abs(site, `/kota/${k.slug}/`)}): ${k.cakupan.join(', ')}`).join('\n')}

## Peraturan dan artikel

- [Peraturan K3](${abs(site, '/peraturan/')}): UU 1/1970, PP 50/2012, dan Permenaker tentang PJK3, ahli K3, SMK3, dan K3 teknis, dengan tautan ke JDIH.
${artikel.map((a) => `- [${a.judul}](${abs(site, a.path)}): ${a.deskripsi}`).join('\n')}

## Lainnya

- [Tentang](${abs(site, '/tentang/')}): cara data dikumpulkan dan dikoreksi.
- Teks lengkap: ${abs(site, '/llms-full.txt')}
`;
}

export function buatLlmsFull(site: URL, perusahaan: Perusahaan[], artikel: ArtikelLlms[]): string {
  const label = (s: string) => KATEGORI.find((k) => k.slug === s)?.label ?? s;
  const perKota = KOTA.map((k) => {
    const daftar = perusahaan.filter((p) => p.kota === k.slug);
    const isi = daftar.length
      ? daftar.map((p) => `- [${p.nama}](${abs(site, `/perusahaan/${p.slug}/`)}): ${p.layanan.map(label).join(', ')}; dicek ${p.dicek}. ${p.deskripsi.id}`).join('\n')
      : 'Belum ada perusahaan yang tercatat.';
    return `## ${k.nama}\n\n${isi}`;
  });
  return `${buatLlms(site, artikel)}
# Perusahaan per kota

Kontak setiap perusahaan ada di halamannya, bersama tautan sumber datanya. Pastikan jadwal dan status langsung ke perusahaannya.

${perKota.join('\n\n')}
`;
}
