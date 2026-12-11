// Filter di peramban untuk halaman pelatihan dan jasa (komponen Saring.astro). Kata, bulan, dan jenis disimpan di
// alamat (?q=&bulan=&jenis=) agar hasil bisa dibagikan. Jadwal yang sudah lewat (atribut `hidden`, jadwal-lewat.ts)
// tetap tersembunyi; filter memakai `data-tersaring`.
import './jadwal-lewat'; // dijalankan lebih dulu: jadwal lewat sudah tersembunyi saat hasil dihitung
import { cocok } from '../lib/saring';
import { t, type Locale } from '../i18n/ui';

export function pasang(): void {
  const bar = document.querySelector<HTMLElement>('[data-saring]');
  if (!bar) return;
  const main = document.querySelector('main') ?? document.body;
  const jenisHalaman = bar.dataset.saring;
  const T = t((document.documentElement.lang === 'en' ? 'en' : 'id') as Locale);
  const q = bar.querySelector<HTMLInputElement>('[data-q]')!;
  const bulan = bar.querySelector<HTMLSelectElement>('[data-bulan-pilih]');
  const tombolJenis = [...bar.querySelectorAll<HTMLButtonElement>('[data-jenis-pilih]')];
  const hasil = bar.querySelector<HTMLElement>('[data-hasil]')!;
  const hapus = bar.querySelector<HTMLButtonElement>('[data-hapus]')!;
  const tanpaHasil = main.querySelector<HTMLElement>('[data-tanpa-hasil]');
  const items = [...main.querySelectorAll<HTMLElement>('[data-item]')];
  const grup = [...main.querySelectorAll<HTMLElement>('[data-grup]')];
  let jenis = '';

  // Bulan yang semua jadwalnya sudah lewat (disembunyikan jadwal-lewat) tidak ditawarkan.
  if (bulan) {
    for (const o of [...bulan.options]) {
      if (o.value && !items.some((el) => el.dataset.bulan === o.value && !el.hidden)) o.remove();
    }
  }

  const url = new URL(location.href);
  q.value = url.searchParams.get('q') ?? '';
  if (bulan) bulan.value = [...bulan.options].some((o) => o.value === url.searchParams.get('bulan')) ? url.searchParams.get('bulan')! : '';
  const jenisAwal = url.searchParams.get('jenis') ?? '';
  if (tombolJenis.some((b) => b.dataset.jenisPilih === jenisAwal)) jenis = jenisAwal;

  const tampil = (el: HTMLElement) => !el.hidden && !el.hasAttribute('data-tersaring');

  function terapkan(simpan = true): void {
    const kata = q.value;
    const b = bulan?.value ?? '';
    for (const el of items) {
      const ok =
        cocok(el.dataset.cari ?? '', kata) &&
        (!b || !el.dataset.bulan || el.dataset.bulan === b) &&
        (!jenis || !el.dataset.jenis || el.dataset.jenis.split(' ').includes(jenis));
      el.toggleAttribute('data-tersaring', !ok);
    }
    // Kelompok disembunyikan hanya karena filter: tanpa filter, pesan "Belum ada" di dalamnya tetap terlihat.
    const saringIsi = Boolean(kata.trim() || b);
    for (const g of grup) {
      const cocokJenis = !jenis || !g.dataset.grup || g.dataset.grup === jenis || g.dataset.grup === '*';
      const items = [...g.querySelectorAll<HTMLElement>('[data-item]')];
      const kosongKarenaFilter = saringIsi && items.length > 0 && !items.some(tampil);
      g.toggleAttribute('data-tersaring', !cocokJenis || kosongKarenaFilter);
    }
    for (const btn of tombolJenis) btn.setAttribute('aria-pressed', String(btn.dataset.jenisPilih === jenis));

    const terlihat = items.filter((el) => tampil(el) && !el.closest('[data-grup][data-tersaring]'));
    if (jenisHalaman === 'pelatihan') {
      const j = terlihat.filter((el) => el.dataset.item === 'jadwal').length;
      const p = terlihat.filter((el) => el.dataset.item === 'perusahaan').length;
      hasil.textContent = T.hasilPelatihan(j, p);
    } else {
      hasil.textContent = T.hasilJasa(new Set(terlihat.map((el) => el.dataset.slug)).size);
    }
    const aktif = Boolean(kata.trim() || b || jenis);
    hapus.hidden = !aktif;
    if (tanpaHasil) tanpaHasil.hidden = !(aktif && terlihat.length === 0);

    if (simpan) {
      const u = new URL(location.href);
      for (const [k, v] of [['q', kata.trim()], ['bulan', b], ['jenis', jenis]] as const) {
        if (v) u.searchParams.set(k, v);
        else u.searchParams.delete(k);
      }
      history.replaceState(history.state, '', u);
    }
  }

  q.addEventListener('input', () => terapkan());
  bulan?.addEventListener('change', () => terapkan());
  for (const btn of tombolJenis) {
    btn.addEventListener('click', () => {
      jenis = btn.dataset.jenisPilih ?? '';
      terapkan();
    });
  }
  hapus.addEventListener('click', () => {
    q.value = '';
    if (bulan) bulan.value = '';
    jenis = '';
    terapkan();
    q.focus();
  });
  bar.hidden = false;
  terapkan(false);
}
