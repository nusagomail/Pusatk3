---
name: tulis-artikel
description: Gunakan saat menulis atau mengubah artikel blog pusatk3.id. Menulis artikel K3 dari teks resmi peraturan dengan pasalnya, tanpa klaim akreditasi, lalu memeriksanya.
---

# Tulis artikel Pusat K3

1. Baca teks resmi peraturannya (unduh dari JDIH yang ditautkan di `data/peraturan.json`), bukan dari ingatan.
   Peraturan yang disebut harus ada di `data/peraturan-daftar.json`; bila belum, tambahkan lalu jalankan
   `python3 scripts/ambil_peraturan.py`.
2. Buat dua berkas sekaligus: `src/content/blog/id/<slug>.mdx` dan `src/content/blog/en/<slug-inggris>.mdx` (slug huruf
   kecil dan tanda hubung). Isi EN terjemahan setia dari ID: pasal, angka, dan batasan sama; istilah Indonesia (riksa uji,
   PJK3, SMK3) diberi penjelasan singkat sekali. Frontmatter:
   - `judul`: pertanyaan atau kalimat yang biasa diucapkan ("Apa itu PJK3 dan apa saja bidang jasanya?").
   - `deskripsi`: 50 sampai 160 karakter.
   - `terbit` (YYYY-MM-DD), `diperbarui` bila isi diubah (di kedua bahasa).
   - `terjemahan`: slug artikel pasangannya; kedua berkas saling menunjuk dan `terkait`-nya sama.
   - `kataKunci`: daftar istilah yang dicari orang.
   - `terkait`: `layanan` (slug di `src/data/kategori.ts`), `kota` (slug di `src/data/kota.ts`), `peraturan` (id di
     `data/peraturan.json`). Tampil sebagai "Baca juga".
3. Gaya: sapaan "Anda", paragraf pendek, judul bagian `##`. Setiap klaim dari peraturan diberi pasalnya dalam kurung
   ("(Pasal 2 ayat 1)"). Jangan menambah syarat, angka, atau jangka waktu yang tidak ada di pasal. Bila aturan
   lama mungkin sudah berubah, katakan dan arahkan ke sumber resmi.
4. Dilarang: "PJK3 resmi", "terakreditasi", "terpercaya", "terbaik" (EN: "official PJK3", "accredited", "trusted",
   "the best") di luar kutipan pasal (`>`); menilai atau
   menjagokan perusahaan; nomor telepon perusahaan; harga.
5. Jalankan `npx vitest run tests/unit/blog.test.ts`, lalu skill `cek-situs`.
