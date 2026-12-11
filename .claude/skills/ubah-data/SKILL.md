---
name: ubah-data
description: Gunakan saat menambah, memperbarui, atau menghapus perusahaan dan jadwal pelatihan di pusatk3.id, termasuk permintaan "perbarui jadwal pelatihan" atau koreksi data dari WhatsApp. Data hanya dari situs perusahaan sendiri atau halaman resmi pemerintah.
---

# Ubah data perusahaan Pusat K3

## Memperbarui jadwal pelatihan (berkala)

1. Untuk setiap berkas `data/perusahaan/*.json` yang punya `jadwal` atau `pelatihan`, buka sumber jadwalnya (satu
   halaman per permintaan, beri jeda beberapa detik).
2. Hapus jadwal yang sudah lewat. Tambah jadwal baru hanya yang tanggalnya tertulis jelas di halaman itu. `tempat` =
   kota pelaksanaan, atau "Daring". Isi `sumber` dengan URL halaman jadwal dan `dicek` dengan tanggal hari ini.
3. Perbarui `dicek` perusahaan. Bila situs tidak bisa dibuka atau perusahaan tidak lagi menyebut layanan K3, laporkan
   ke pemilik; jangan menebak.

## Menambah perusahaan

1. Kota harus salah satu di `src/data/kota.ts`; layanan dari `src/data/kategori.ts`, hanya yang disebut situsnya.
2. Sumber: situs perusahaan sendiri atau halaman resmi pemerintah. Bukan Google Maps, bukan direktori pihak ketiga,
   bukan iklan lowongan. Lewati situs yang memakai nomor contoh (`555-...`, `812-3456-7890`), testimoni karangan, atau
   tidak menulis alamat.
3. Nama berkas = slug nama (`slugDari()` di `src/lib/perusahaan.ts`, mis. `pt-contoh-jaya.json`).
4. Jangan menyalin klaim "PJK3 resmi", "terakreditasi", "terpercaya", "terbaik". Klaim status hanya di `klaim[]`
   dengan sumber resmi pemerintah.
5. Nomor telepon dan WhatsApp perusahaan ditulis seperti di situsnya.

## Koreksi atau hapus atas permintaan

- Permintaan dari perusahaan sendiri: ubah atau hapus berkasnya, lalu catat di pesan commit (tanpa nomor pengirim).

## Setelah mengubah

```bash
npx vitest run tests/unit/data-perusahaan.test.ts
```

Lalu skill `cek-situs`. Commit per kota: "Data perusahaan K3: <kota>".
