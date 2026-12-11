// Empat kategori layanan direktori, mengikuti jenis Perusahaan Jasa K3 (PJK3) di Permenaker 4/1995 Pasal 3
// (dibaca dari teks di JDIH Kemnaker, 2026-12-11): a. jasa konsultan K3; c. jasa pemeriksaan dan pengujian teknik;
// e. jasa audit K3; f. jasa pembinaan K3. Huruf b (pabrikasi, pemeliharaan, reparasi, instalasi teknik K3) dan
// d (pemeriksaan/pengujian dan pelayanan kesehatan kerja) belum dipakai direktori.
export type SlugKategori = 'pelatihan' | 'riksa-uji' | 'audit-smk3' | 'konsultasi';

export interface Kategori {
  slug: SlugKategori;
  label: string;
  labelEn: string;
  /** Contoh singkat untuk tombol dan kartu. */
  ringkas: string;
  ringkasEn: string;
  /** Nama jenis PJK3 persis seperti di Pasal 3. */
  istilahResmi: string;
  dasar: string;
}

export const KATEGORI: readonly Kategori[] = [
  { slug: 'pelatihan', label: 'Pelatihan K3', labelEn: 'K3 training', ringkas: 'Ahli K3 Umum, operator, juru ikat, dan lainnya', ringkasEn: 'General K3 expert (Ahli K3 Umum), equipment operators, riggers, and more', istilahResmi: 'Jasa Pembinaan K3', dasar: 'Permenaker 4/1995 Pasal 3 huruf f' },
  { slug: 'riksa-uji', label: 'Riksa uji K3', labelEn: 'K3 inspection and testing', ringkas: 'Pemeriksaan dan pengujian pesawat angkat, bejana tekan, listrik, penyalur petir', ringkasEn: 'Inspection and testing of lifting equipment, pressure vessels, electrical installations, lightning protection', istilahResmi: 'Jasa Pemeriksaan dan Pengujian Teknik', dasar: 'Permenaker 4/1995 Pasal 3 huruf c' },
  { slug: 'audit-smk3', label: 'Audit SMK3', labelEn: 'SMK3 audit', ringkas: 'Audit Sistem Manajemen K3', ringkasEn: 'Audit of the K3 management system (SMK3)', istilahResmi: 'Jasa Audit K3', dasar: 'Permenaker 4/1995 Pasal 3 huruf e' },
  { slug: 'konsultasi', label: 'Konsultasi K3', labelEn: 'K3 consulting', ringkas: 'Konsultan K3 untuk perusahaan', ringkasEn: 'K3 consultants for companies', istilahResmi: 'Jasa Konsultan K3', dasar: 'Permenaker 4/1995 Pasal 3 huruf a' },
];

export const kategori = (slug: string) => KATEGORI.find((k) => k.slug === slug);

/** Label dan ringkasan dalam bahasa halaman. */
export const labelKategori = (k: Kategori, locale: 'id' | 'en') => (locale === 'en' ? k.labelEn : k.label);
export const ringkasKategori = (k: Kategori, locale: 'id' | 'en') => (locale === 'en' ? k.ringkasEn : k.ringkas);
