// Aturan artikel blog: frontmatter valid, tautan "terkait" menunjuk data yang ada, dan tanpa klaim akreditasi.
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { KOTA } from '../../src/data/kota';
import { KATEGORI } from '../../src/data/kategori';
import { semuaPeraturan } from '../../src/lib/peraturan';

const dirs = ['src/content/blog', 'tests/fixtures/blog'];
const artikel = dirs.flatMap((d) =>
  readdirSync(d).filter((f) => f.endsWith('.mdx')).map((f) => {
    const teks = readFileSync(join(d, f), 'utf8');
    const m = teks.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (!m) throw new Error(`${f}: frontmatter tidak ditemukan`);
    return { f: `${d}/${f}`, data: parse(m[1]) as Record<string, any>, isi: m[2] };
  }),
);

describe('blog', () => {
  it('ada minimal satu artikel asli', () => {
    expect(artikel.filter((a) => a.f.startsWith('src/')).length).toBeGreaterThan(0);
  });
  it.each(artikel.map((a) => [a.f, a] as const))('%s: frontmatter dan tautan terkait', (_, a) => {
    expect(a.data.deskripsi.length, 'deskripsi').toBeLessThanOrEqual(160);
    expect(a.data.deskripsi.length).toBeGreaterThanOrEqual(50);
    expect(Array.isArray(a.data.kataKunci) && a.data.kataKunci.length > 0, 'kataKunci').toBe(true);
    const t = a.data.terkait ?? {};
    for (const k of t.kota ?? []) expect(KOTA.map((x) => x.slug), `kota ${k}`).toContain(k);
    for (const k of t.layanan ?? []) expect(KATEGORI.map((x) => x.slug), `layanan ${k}`).toContain(k);
    for (const k of t.peraturan ?? []) expect(semuaPeraturan().map((x) => x.id), `peraturan ${k}`).toContain(k);
  });
  it.each(artikel.map((a) => [a.f, a] as const))('%s: tanpa klaim "PJK3 resmi"/"terakreditasi" di luar kutipan', (_, a) => {
    const tanpaKutipan = a.isi.split('\n').filter((l) => !l.startsWith('>')).join('\n');
    expect(tanpaKutipan).not.toMatch(/PJK3 resmi|terakreditasi|terpercaya|terbaik/i);
  });
});
