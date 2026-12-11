// Format tanggal Indonesia tanpa bergantung pada data locale peramban/Node.
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const BULAN_PENDEK = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

const urai = (iso: string) => {
  const [t, b, h] = iso.split('-').map(Number);
  return { t: t!, b: b! - 1, h: h! };
};

export const tanggalPanjang = (iso: string) => {
  const { t, b, h } = urai(iso);
  return `${h} ${BULAN[b]} ${t}`;
};

export const hariBulanPendek = (iso: string) => {
  const { b, h } = urai(iso);
  return { hari: String(h), bulan: BULAN_PENDEK[b]! };
};

export function rentang(mulai: string, selesai: string): string {
  const a = urai(mulai);
  const z = urai(selesai);
  if (mulai === selesai) return tanggalPanjang(mulai);
  if (a.t === z.t && a.b === z.b) return `${a.h}–${z.h} ${BULAN[z.b]} ${z.t}`;
  if (a.t === z.t) return `${a.h} ${BULAN[a.b]} – ${z.h} ${BULAN[z.b]} ${z.t}`;
  return `${tanggalPanjang(mulai)} – ${tanggalPanjang(selesai)}`;
}
