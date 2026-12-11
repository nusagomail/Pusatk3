---
name: cek-situs
description: Gunakan sebelum commit, sebelum push, atau sebelum menyatakan perubahan di situs Pusat K3 selesai. Menjalankan tes unit, tes hasil build, dan tes end-to-end, lalu melaporkan hasilnya apa adanya.
---

# Verifikasi sebelum selesai

Jalankan berurutan dari root repo. Bila `node_modules` belum ada, jalankan `npm ci` dulu.

```bash
npm test                                  # unit, ±10 detik
npm run test:dist                         # astro build 2x + cek dist/, ±1–2 menit
npx playwright test --trace off           # e2e + axe + responsif, beberapa menit
```

- `npm run test:dist` gagal di `astro check` → ada kesalahan tipe atau frontmatter tidak sesuai skema
  (`src/content.config.ts`). Baca pesan errornya, perbaiki sumbernya.
- Gagal di `keywords.test.ts` → kata kunci utama hilang dari title, H1, meta description, atau paragraf pembuka.
- Gagal di `pages.test.ts` → halaman inti hilang, judul lebih dari 75 karakter, atau ada formulir/iframe
- Gagal di `links.test.ts` → link internal salah (cek garis miring di akhir).
- Gagal CSP/inline style → ada `style="..."` atau `<style>`; pindahkan ke kelas di `src/styles/global.css`.

Aturan:

- Jangan mengubah, melewati, atau menghapus tes agar lulus. Ubah tes hanya bila perilaku situs memang sengaja
  diubah atas permintaan pemilik, dan sebutkan itu di laporan.
- Bila perubahan menyentuh tampilan, lihat screenshot di `test-results/responsive/`.
- Laporkan hasil apa adanya: tes mana yang lulus, mana yang gagal, dan mana yang tidak dijalankan beserta alasannya.
- Setelah tes, kembalikan `dist/` ke build normal bila perlu: `npm run build` (e2e membangun `dist/` dengan fixture).
