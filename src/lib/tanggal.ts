// Format tanggal Indonesia dan Inggris tanpa bergantung pada data locale peramban/Node.
import type { Locale } from '../i18n/ui';

const BULAN: Record<Locale, string[]> = {
  id: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};
const BULAN_PENDEK: Record<Locale, string[]> = {
  id: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

const urai = (iso: string) => {
  const [t, b, h] = iso.split('-').map(Number);
  return { t: t!, b: b! - 1, h: h! };
};

export const tanggalPanjang = (iso: string, locale: Locale = 'id') => {
  const { t, b, h } = urai(iso);
  return `${h} ${BULAN[locale][b]} ${t}`;
};

export const hariBulanPendek = (iso: string, locale: Locale = 'id') => {
  const { b, h } = urai(iso);
  return { hari: String(h), bulan: BULAN_PENDEK[locale][b]! };
};

export function rentang(mulai: string, selesai: string, locale: Locale = 'id'): string {
  const a = urai(mulai);
  const z = urai(selesai);
  const B = BULAN[locale];
  if (mulai === selesai) return tanggalPanjang(mulai, locale);
  if (a.t === z.t && a.b === z.b) return `${a.h}–${z.h} ${B[z.b]} ${z.t}`;
  if (a.t === z.t) return `${a.h} ${B[a.b]} – ${z.h} ${B[z.b]} ${z.t}`;
  return `${tanggalPanjang(mulai, locale)} – ${tanggalPanjang(selesai, locale)}`;
}

/** "2027-01" → "Januari 2027" (filter bulan jadwal). */
export const bulanTahun = (ym: string, locale: Locale = 'id') => {
  const [t, b] = ym.split('-').map(Number);
  return `${BULAN[locale][b! - 1]} ${t}`;
};
