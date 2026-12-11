// Daftar adegan ilustrasi halaman (src/components/ilustrasi/Ilustrasi.astro).
export const ADEGAN = ['beranda', 'pelatihan', 'jasa', 'kota', 'peraturan', 'blog'] as const;
export type Adegan = (typeof ADEGAN)[number];
