// Pencocokan kolom cari di halaman pelatihan dan jasa (dipakai skrip peramban src/scripts/saring.ts dan tes unit).
// Setiap kata yang diketik harus menjadi awal salah satu kata di teks item; urutan bebas, tanpa aksen.

/** Huruf kecil, tanpa aksen dan tanda baca; "K-3"/"K 3" menjadi "k3". */
export function normal(s: string): string {
  return s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/([a-z])[\s-]+(\d)/g, '$1$2')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function cocok(teks: string, q: string): boolean {
  const kata = normal(q).split(' ').filter(Boolean);
  if (!kata.length) return true;
  const isi = ` ${normal(teks)}`;
  return kata.every((k) => isi.includes(` ${k}`));
}
