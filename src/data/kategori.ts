// Empat kategori layanan direktori, mengikuti bidang Perusahaan Jasa K3 (PJK3). Label difinalkan dari teks
// Permenaker 4/1995 di tahap peraturan; `dasar` diisi pasalnya.
export type SlugKategori = 'pelatihan' | 'riksa-uji' | 'audit-smk3' | 'konsultasi';

export interface Kategori {
  slug: SlugKategori;
  label: string;
  /** Contoh singkat untuk tombol dan kartu. */
  ringkas: string;
  dasar?: string;
}

export const KATEGORI: readonly Kategori[] = [
  { slug: 'pelatihan', label: 'Pelatihan K3', ringkas: 'Ahli K3 Umum, operator, juru ikat, dan lainnya' },
  { slug: 'riksa-uji', label: 'Riksa uji K3', ringkas: 'Pemeriksaan dan pengujian pesawat angkat, bejana tekan, listrik, penyalur petir' },
  { slug: 'audit-smk3', label: 'Audit SMK3', ringkas: 'Audit Sistem Manajemen K3' },
  { slug: 'konsultasi', label: 'Konsultasi K3', ringkas: 'Konsultan dan pembinaan K3 di perusahaan' },
];

export const kategori = (slug: string) => KATEGORI.find((k) => k.slug === slug);
