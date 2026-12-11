import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { dicabut, semuaPeraturan } from '../../src/lib/peraturan';
import { KATEGORI } from '../../src/data/kategori';

const daftar = JSON.parse(readFileSync('data/peraturan-daftar.json', 'utf8')).peraturan as { jns: string; no: string; thn: string; catatan?: string }[];

describe('peraturan', () => {
  it('setiap butir daftar kurasi ada di data/peraturan.json dengan tautan https ke JDIH', () => {
    const data = semuaPeraturan();
    expect(data).toHaveLength(daftar.length);
    for (const d of daftar) {
      const p = data.find((x) => x.jns === d.jns && x.no === d.no && x.thn === d.thn);
      expect(p, `${d.jns} ${d.no}/${d.thn}`).toBeTruthy();
      expect(p!.url).toMatch(/^https:\/\/jdih\.(setneg|kemnaker)\.go\.id\//);
      expect(p!.tentang.length).toBeGreaterThan(5);
    }
  });

  it('id unik dan peran dari daftar yang dikenal', () => {
    const data = semuaPeraturan();
    expect(new Set(data.map((p) => p.id)).size).toBe(data.length);
    for (const p of data) expect(['dasar', 'pjk3', 'teknis']).toContain(p.peran);
  });

  it('dicabut() membaca relasi JDIH Setneg dan status JDIH Kemnaker', () => {
    const base = semuaPeraturan()[0]!;
    expect(dicabut({ ...base, relasi: {}, statusSumber: 'Berlaku' })).toBe(false);
    expect(dicabut({ ...base, relasi: {}, statusSumber: 'Tidak Berlaku' })).toBe(true);
    expect(dicabut({ ...base, relasi: { dicabutOleh: [{ jns: 'UU', no: '1', thn: '2000', tentang: 'x', url: 'https://x' }] } })).toBe(true);
  });

  it('PDF peraturan tidak di-hosting di public/', () => {
    const walk = (d: string): string[] =>
      existsSync(d) ? readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)])) : [];
    expect(walk('public').filter((f) => f.endsWith('.pdf'))).toEqual([]);
  });

  it('kategori layanan menyebut dasar pasalnya di Permenaker 4/1995', () => {
    for (const k of KATEGORI) expect(k.dasar, k.slug).toMatch(/^Permenaker 4\/1995 Pasal 3 huruf [a-f]$/);
  });
});
