# pusatk3.id: aturan kerja untuk Claude Code

Direktori K3 yang netral: perusahaan pelatihan K3, riksa uji, audit SMK3, dan konsultan K3 di kota-kota besar
Indonesia, jadwal pelatihan, peraturan K3 dari JDIH, dan blog. Dwibahasa: Indonesia (`/`) dan Inggris (`/en/`). Pengunjung menghubungi
perusahaan langsung; koreksi data lewat WhatsApp. Astro 7 statis + Tailwind 4 + MDX, di-hosting sebagai static assets
di Cloudflare Workers (`wrangler.jsonc`). Kerangkanya sama dengan repo Coverbanserep, Multitangki, Samatva, dan
Urusizin; pola peraturan meniru Urusizin.

## Urutan sumber kebenaran

1. **Tes** (`tests/`) dan skema konten (`src/content.config.ts`): kalau dokumen lain bertentangan, tes yang benar.
2. **`docs/fakta-bisnis.md`**: fakta tentang situs. Data perusahaan hanya dari sumber yang ditautkan di berkasnya.
3. File ini dan README.

Jangan membuat dokumen rencana, spec, catatan sesi, atau daftar konfirmasi baru di repo. Keputusan baru dari pemilik
dicatat di file ini; fakta tentang situs di `docs/fakta-bisnis.md`.

## Keputusan pemilik (2026-12-11)

- Netral: pemilik tidak punya kaitan dengan perusahaan mana pun. Tanpa listing berbayar, tanpa "perusahaan unggulan";
  perusahaan urut abjad, jadwal urut tanggal.
- Perusahaan dulu, jadwal mengikuti perusahaan: jadwal diambil dari situs perusahaan itu sendiri.
- Data dari sumber publik di kota besar saja (Jabodetabek, Bandung, Semarang, Surabaya, Medan, Batam, Balikpapan,
  Makassar). Tidak mengambil dari Google Maps atau direktori yang melarang pengambilan.
- Pengunjung: karyawan yang mencari pelatihan dan HRD/HSE yang mencari jasa riksa uji, audit, atau konsultan.
- Belum ada model pendapatan; situs hanya direktori. Tanpa formulir, tanpa akun.
- Desain: hijau K3 dan kuning rambu, kesan profesional. Kepala halaman hijau dengan garis rambu (`.strip-rambu`), isi
  terang dengan kartu bersih. Logo: tulisan "Pusat" + label kuning "K3" berbingkai rambu (`Logo.astro`, `LabelK3.astro`).
- Blog wajib ada (artikel K3 dari teks peraturan, dengan pasal).
- Pelatihan dan jasa tidak dicampur (2026-12-11): halaman wilayah terpisah `/pelatihan/<kota>/` (jadwal yang diadakan di
  wilayah itu menurut `tempat`, penyelenggara yang berkantor di sana) dan `/jasa/<kota>/` (perusahaan jasa yang berkantor
  di sana). `/kota/<kota>/` hanya pintu ke keduanya. Kartu perusahaan di halaman pelatihan menampilkan pelatihannya saja,
  di halaman jasa layanan jasanya saja. Kolom cari dan filter (bulan untuk pelatihan, jenis jasa untuk jasa) menyaring
  di peramban tanpa mengirim apa pun (`Saring.astro`, `src/scripts/saring.ts`, `src/lib/saring.ts`), tersimpan di alamat
  (`?q=&bulan=&jenis=`); tanpa JavaScript semua data tampil.
- Dua bahasa untuk seluruh situs, termasuk blog: klien bisa perusahaan PMA, bukan hanya PMDN. Bahasa Indonesia tetap
  utama (`/`, `x-default`); bahasa Inggris di `/en/` dengan alamat Inggris (`/en/training/`, `/en/companies/<slug>/`).

## Aturan yang paling sering dilanggar

- **Dua bahasa selalu bersamaan.** Setiap perubahan teks halaman, label, kategori, catatan peraturan, deskripsi
  perusahaan, atau artikel dilakukan di ID dan EN. Data sumber (nama pelatihan, judul jadwal, alamat, judul resmi
  peraturan) tidak diterjemahkan: tampil apa adanya dengan `lang="id"` dan `data-sumber`.

- **Data perusahaan hanya yang tertulis di sumbernya.** Setiap berkas `data/perusahaan/<slug>.json` punya `sumber`
  (https) dan `dicek` (tanggal dibuka, maksimal 365 hari). Jadwal hanya yang tanggalnya eksplisit di situs perusahaan.
- **Tanpa klaim status.** Jangan menulis "PJK3 resmi", "terdaftar", "terakreditasi", "terpercaya", atau "terbaik"
  tentang perusahaan, walaupun situs perusahaan sendiri menulisnya. Klaim status hanya di `klaim[]` dengan sumber
  resmi (mis. SK Kemnaker yang dipublikasikan pemerintah), dijaga `tests/unit/data-perusahaan.test.ts`.
- Situs dengan nomor contoh (mis. `555-0198`, `812-3456-7890`) atau testimoni karangan tidak dimasukkan.
- **Nomor WhatsApp Pusat K3 hanya di `src/data/situs.ts`.** Nomor perusahaan hanya di berkas datanya; tidak ikut ke
  `llms.txt`.
- **Peraturan** dari JDIH lewat skrip, bukan diketik tangan (lihat "Peraturan").
- **Kata kunci utama** tiap halaman ID dan EN (`src/data/kata-kunci.ts`) wajib ada di `<title>`, H1, meta description,
  dan paragraf pembuka.
- **Keamanan dan performa**: tanpa atribut `style` inline, tanpa blok `<style>`, tanpa `unsafe-inline` (CSP dihasilkan
  `integrations/headers.ts`); JavaScript < 15 KB gzip per halaman; tanpa embed peta atau iframe.

## Data perusahaan

- Satu berkas per perusahaan: `data/perusahaan/<slug>.json`, slug = `slugDari(nama)`. Field: `nama`, `kota` (slug di
  `src/data/kota.ts`), `alamat?`, `telepon?`, `wa?`, `situs?`, `layanan` (slug di `src/data/kategori.ts`),
  `pelatihan?`, `jadwal[]` (`judul`, `mulai`, `selesai`, `tempat`, `sumber`, `dicek`), `klaim?`, `sumber[]`, `dicek`,
  `deskripsi` (`id`, `en`), `deskripsiSumber`, `logo?`, `logoSumber?`.
- Profil (permintaan pemilik, 2026-12-11): deskripsi 1–2 kalimat ID dan EN ditulis sendiri dari halaman "Tentang kami"
  perusahaan, hanya fakta (kegiatan, layanan, kota, tahun berdiri bila tertulis), tanpa kata klaim di kedua bahasa. Logo
  diambil dari situs perusahaan itu sendiri (domain sama), disimpan di `public/logo/<slug>.webp|svg` (raster maks
  240×120 webp, SVG dibersihkan dari skrip/gaya/tautan), ditampilkan lewat `<img>`; tanpa logo yang jelas terbaca
  (logo putih, teks terpotong, merek lain, situs memblokir) tampil inisial (`inisial()`).
- Satu kota per perusahaan (kantor yang tertulis di sumbernya). Kantor pusat di luar delapan kota tetapi punya cabang di
  salah satunya: pakai kota cabang dan tulis keduanya di `alamat`. Jadwal boleh di kota lain (`tempat`).
- Mengambil data: satu halaman per permintaan, dengan jeda. Kategori: pelatihan (Jasa Pembinaan K3), riksa uji (Jasa
  Pemeriksaan dan Pengujian Teknik), audit SMK3 (Jasa Audit K3), konsultasi (Jasa Konsultan K3), dari Permenaker 4/1995
  Pasal 3. Layanan hanya yang disebut di situs perusahaan.
- Jadwal yang sudah lewat disaring saat build dan disembunyikan skrip kecil di peramban (`src/scripts/jadwal-lewat.ts`).
  Perbarui data secara berkala dengan skill `ubah-data` ("perbarui jadwal pelatihan").
- Fixture tes ada di `tests/fixtures/perusahaan/` (tanggal 2090) dan hanya dimuat saat `INCLUDE_FIXTURES=1`.

## Peraturan

- Daftar kurasi `data/peraturan-daftar.json` (id, `peran`: dasar/pjk3/teknis, `catatan`, `catatanEn`, `url` JDIH
  Kemnaker bila ada). Data resmi diambil `python3 scripts/ambil_peraturan.py` ke `data/peraturan.json`: JDIH Setneg lewat API untuk
  entri tanpa `url`, JDIH Kemnaker (halaman detail) untuk entri dengan `url`. Judul harus memuat nomor dan tahun yang
  sama; status ditampilkan apa adanya.
- Relasi diubah/dicabut di JDIH Kemnaker dimuat JavaScript, jadi tidak diambil. `catatan` hanya menyebut kaitan yang
  pasti (judul) atau pasal yang sudah dibaca dari teks resminya.
- PDF tidak di-hosting; tautan selalu ke halaman detail JDIH.

## Ilustrasi

- Gambar bergerak (permintaan pemilik, 2026-12-11): ilustrasi SVG inline buatan sendiri, tanpa berkas gambar atau foto stok,
  di hero beranda dan kepala halaman pelatihan, jasa, kota, peraturan, dan blog (`PageHeader` prop `adegan`). Satu gaya:
  garis tinta, isian lembut, panggung bergaris rambu kuning-hitam. Warna hanya token `il-*` di `global.css` (tetap terang di
  mode gelap, kelas `palet-terang`). Ilustrasi dan ikon selalu `aria-hidden`.
- Gerak lewat kelas `g-*` di `global.css` (hanya transform, opacity, `stroke-dashoffset`). Elemen bergerak tidak boleh punya
  atribut `transform` (bungkus dengan `<g>`). Keadaan dasar selalu gambar utuh: `prefers-reduced-motion` mematikan gerak
  dan menampilkan gambar lengkap. `src/scripts/ilustrasi-diam.ts` menjeda gerak di luar layar (`data-diam`). Ikon kategori
  (`Ikon.astro`) diam. Dijaga `tests/unit/ilustrasi.test.ts` dan `tests/e2e/ilustrasi.spec.ts`.

## Dua bahasa

- Alamat pasangan ID/EN hanya dari `src/i18n/routes.ts` (`pagePath`, `kotaPath`, `perusahaanPath`, `blogPath`,
  `jasaPath`, `pasanganAlamat` untuk sitemap). Label UI bersama di `src/i18n/id.ts` dan `en.ts` (kunci sama, dijaga
  `tests/unit/routes.test.ts`). Teks halaman di objek `copy` (`id`, `en`) di setiap view; komponen membaca bahasa dari
  alamat halaman (`localeDari`).
- Setiap halaman mengirim `alternates` ke `BaseLayout`: hreflang `id`, `en`, `x-default` (= ID) dan tombol bahasa di header.
  Satu `404.html` untuk kedua bahasa.
- Artikel: `src/content/blog/id/<slug>.mdx` dan `src/content/blog/en/<slug>.mdx`, saling menunjuk lewat `terjemahan`
  dengan `terkait` yang sama (dijaga `tests/unit/blog.test.ts`). RSS `/rss.xml` dan `/en/rss.xml`; llms `/llms.txt` dan
  `/en/llms.txt`.
- `tests/dist/i18n.test.ts` menolak label Indonesia (Beranda, dicek, Jadwal, ...) di halaman `/en/` di luar data sumber.

## Peta kode

| Ingin mengubah | File |
|---|---|
| Teks halaman ID dan EN (beranda, pelatihan, jasa, kota, perusahaan, peraturan, tentang, kontak, privasi, 404) | `src/views/*View.astro` (objek `copy`) |
| Alamat ID/EN, label UI bersama | `src/i18n/routes.ts`, `src/i18n/{ui,id,en}.ts` |
| Data perusahaan dan jadwal | `data/perusahaan/*.json`, `src/lib/perusahaan.ts` |
| Wilayah per jenis, kolom cari dan filter | `src/components/{PilihWilayah,Saring}.astro`, `src/scripts/saring.ts`, `src/lib/saring.ts`, `wilayahTempat()` di `src/lib/perusahaan.ts` |
| Kategori layanan (label ID/EN), kota | `src/data/kategori.ts`, `src/data/kota.ts` |
| Peraturan | `data/peraturan-daftar.json`, `scripts/ambil_peraturan.py`, `src/lib/peraturan.ts`, `src/views/PeraturanView.astro` |
| Artikel blog | `src/content/blog/{id,en}/*.mdx`, `src/lib/blog.ts`, `src/views/{BlogIndexView,PostView}.astro` |
| Kata kunci per halaman | `src/data/kata-kunci.ts` |
| Nama situs, WhatsApp, menu | `src/data/situs.ts` |
| SEO, JSON-LD, sitemap, llms.txt, robots, RSS | `src/components/Seo.astro`, `src/lib/{jsonld,llms,robots,rss}.ts` |
| Warna dan gaya | `src/styles/global.css` (token `--color-*`, mode terang/gelap) |
| Logo, favicon | `src/components/{Logo,LabelK3}.astro`, `public/favicon.svg` |
| Ilustrasi bergerak dan ikon kategori | `src/components/ilustrasi/` (`Ilustrasi.astro`, `Ikon.astro`, `adegan.ts`), kelas `g-*` di `global.css` |

`src/pages/` hanya pembungkus tipis yang memanggil view dengan `locale` (`src/pages/en/` untuk bahasa Inggris).

## Perintah

```bash
npm run dev                       # http://localhost:4321
npm test                          # unit (cepat)
npm run test:dist                 # build preview + produksi, cek SEO/CSP/kata kunci/link
npx playwright test --trace off   # e2e, aksesibilitas, responsif (build ulang dist/ dengan fixture)
python3 scripts/ambil_peraturan.py   # ambil ulang data peraturan
```

Sebelum menyatakan pekerjaan selesai, jalankan skill `cek-situs`. Jangan bilang "sudah beres" bila tes belum lulus.

## Skill proyek

- `ubah-data`: menambah, memperbarui, atau menghapus perusahaan dan jadwal pelatihan.
- `tulis-artikel`: menulis artikel blog dari teks peraturan (ID dan EN).
- `seo-geo`: pedoman SEO dan jawaban AI (judul, JSON-LD, robots, sitemap, IndexNow, cek "kenapa tidak muncul").
- `cek-situs`: verifikasi wajib sebelum commit.

## Infrastruktur

Cloudflare, domain, variabel build, deploy, rollback, dan pemantauan ada di `docs/infrastruktur.md` (strukturnya sama
di semua repo situs pemilik). Domain produksi didefinisikan di `wrangler.jsonc` (`routes`, Custom Domain); jangan
menyalakan `workers_dev`. Bila domain atau Worker berubah, perbarui `wrangler.jsonc`, `SITE_URL` di
`.github/workflows/ci.yml`, dan `docs/infrastruktur.md` bersamaan (dijaga `tests/unit/infrastruktur.test.ts`).

## Git

Commit kecil dengan pesan berbahasa Indonesia yang menjelaskan perubahan untuk pemilik. `dist/` dari
`npx playwright test` berisi fixture: jangan di-deploy, deploy selalu lewat `npm run build` di Workers Builds.
