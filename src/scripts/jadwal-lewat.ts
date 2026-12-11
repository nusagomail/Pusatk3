// Menyembunyikan jadwal yang sudah selesai setelah situs tayang (halaman dibangun sebelum tanggal itu).
// Bila semua jadwal di satu daftar tersembunyi, pesan "Belum ada jadwal" cadangan ditampilkan.
const hariIni = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date());
for (const daftar of document.querySelectorAll<HTMLElement>('[data-daftar-jadwal]')) {
  const kartu = [...daftar.querySelectorAll<HTMLElement>('[data-selesai]')];
  for (const k of kartu) if ((k.dataset.selesai ?? '') < hariIni) k.hidden = true;
  if (kartu.length && kartu.every((k) => k.hidden)) {
    const cadangan = daftar.querySelector<HTMLElement>('[data-kosong]');
    if (cadangan) cadangan.hidden = false;
  }
}
