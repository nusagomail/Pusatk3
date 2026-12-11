# Pusat K3

Direktori K3 yang netral di [pusatk3.id](https://pusatk3.id): perusahaan pelatihan K3, riksa uji, audit SMK3, dan
konsultan K3 di kota-kota besar Indonesia, jadwal pelatihan dari situs perusahaan, peraturan K3 dari JDIH, dan blog.
Dibangun dengan Astro (statis) dan di-hosting di Cloudflare Workers.

- Fakta tentang situs: [docs/fakta-bisnis.md](docs/fakta-bisnis.md)
- Aturan kerja untuk Claude Code dan peta kode: [CLAUDE.md](CLAUDE.md)
- Infrastruktur, deploy, dan rollback: [docs/infrastruktur.md](docs/infrastruktur.md)
- Skill Claude Code di `.claude/skills/`: `ubah-data`, `tulis-artikel`, `cek-situs`

## Menjalankan

Butuh Node.js 22 atau lebih baru.

```bash
npm install
npm run dev                       # http://localhost:4321
npm run build                     # astro check + build ke dist/ + ikon
```

## Pengujian

```bash
npm test                          # unit (vitest)
npm run test:dist                 # build preview + produksi, lalu cek isi dist/
npx playwright test --trace off   # end-to-end, aksesibilitas (axe), responsif
```

`npx playwright test` membangun `dist/` dengan fixture pengujian; jangan deploy hasil itu secara manual.

## Data

- Perusahaan: `data/perusahaan/<slug>.json`, satu berkas per perusahaan, dengan sumber dan tanggal dicek.
- Peraturan: `data/peraturan-daftar.json` (kurasi) lalu `python3 scripts/ambil_peraturan.py` (JDIH Kemnaker dan
  JDIH Setneg).
- Artikel: `src/content/blog/id/<slug>.mdx` dan terjemahannya `src/content/blog/en/<slug>.mdx`.
