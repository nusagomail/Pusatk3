// Peraturan K3 yang ditautkan situs: data resmi dari JDIH (data/peraturan.json, dibuat scripts/ambil_peraturan.py).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export interface Rujukan { jns: string; no: string; thn: string; tentang: string; url: string }
export interface Peraturan {
  id: string;
  jns: string;
  jenis: string;
  no: string;
  thn: string;
  singkat: string;
  tentang: string;
  ditetapkan: string | null;
  url: string;
  /** Nama situs sumber resmi, mis. "JDIH Kementerian Ketenagakerjaan". */
  sumber: string;
  /** Status seperti tertulis di JDIH Kemnaker ("Berlaku"/"Tidak Berlaku"). */
  statusSumber?: string;
  relasi: Partial<Record<'dicabutOleh' | 'dicabutSebagianOleh' | 'diubahOleh' | 'diubahSebagianOleh' | 'mencabut' | 'mengubah', Rujukan[]>>;
  peran: 'dasar' | 'pjk3' | 'teknis';
  catatan: string;
  /** Catatan dalam bahasa Inggris (kurasi, di data/peraturan-daftar.json). */
  catatanEn: string;
}

interface Berkas { diambil: string; peraturan: Peraturan[] }
let _b: Berkas | undefined;
const berkas = (): Berkas => (_b ??= JSON.parse(readFileSync(join(process.cwd(), 'data/peraturan.json'), 'utf8')) as Berkas);

export const semuaPeraturan = () => berkas().peraturan;
export const tanggalAmbil = () => berkas().diambil;
export const peraturan = (id: string) => semuaPeraturan().find((p) => p.id === id);
export const perPeran = (peran: Peraturan['peran']) => semuaPeraturan().filter((p) => p.peran === peran);
export const dicabut = (p: Peraturan) => Boolean(p.relasi.dicabutOleh?.length) || p.statusSumber === 'Tidak Berlaku';
