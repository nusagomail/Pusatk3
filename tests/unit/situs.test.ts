import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { MENU, pesanKoreksi, situs, waLink } from '../../src/data/situs';

const walk = (d: string): string[] =>
  readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));

describe('situs', () => {
  it('identitas dan nomor WhatsApp', () => {
    expect(situs.nama).toBe('Pusat K3');
    expect(situs.domain).toBe('pusatk3.id');
    expect(situs.waNomor).toBe('6285186800193');
    expect(situs.waTampil).toBe('+62 851-8680-0193');
  });

  it('waLink mengode pesan', () => {
    expect(waLink('a b')).toBe('https://wa.me/6285186800193?text=a%20b');
  });

  it('nomor WhatsApp hanya ditulis di src/data/situs.ts', () => {
    const lain = walk('src').filter((f) => !f.endsWith('situs.ts') && /6285186800193|851-8680-0193/.test(readFileSync(f, 'utf8')));
    expect(lain).toEqual([]);
  });

  it('menu memakai alamat dengan garis miring di akhir, dalam dua bahasa', () => {
    for (const l of ['id', 'en'] as const) {
      for (const m of MENU(l)) expect(m.href).toMatch(/^\/([a-z-]+\/)*$/);
    }
    expect(MENU('en').every((m) => m.href.startsWith('/en/'))).toBe(true);
  });

  it('pesan koreksi dalam bahasa halaman', () => {
    expect(pesanKoreksi('Data', 'https://pusatk3.id/')).toMatch(/^Halo Pusat K3/);
    expect(pesanKoreksi('Data', 'https://pusatk3.id/en/', 'en')).toMatch(/^Hello Pusat K3/);
  });
});
