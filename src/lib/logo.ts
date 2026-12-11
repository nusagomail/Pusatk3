// Ukuran tampil logo perusahaan (width/height untuk <img>, agar tata letak tidak bergeser).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { imageSize } from './ukuran-gambar';

const cache = new Map<string, { width: number; height: number }>();

/** Ukuran logo yang muat dalam kotak `lebar`×`tinggi` px, menjaga perbandingan aslinya. */
export function ukuranLogo(berkas: string, lebar: number, tinggi: number): { width: number; height: number } {
  let asli = cache.get(berkas);
  if (!asli) {
    asli = imageSize(readFileSync(join(process.cwd(), 'public/logo', berkas)), berkas);
    cache.set(berkas, asli);
  }
  const skala = Math.min(lebar / asli.width, tinggi / asli.height);
  return { width: Math.max(1, Math.round(asli.width * skala)), height: Math.max(1, Math.round(asli.height * skala)) };
}
