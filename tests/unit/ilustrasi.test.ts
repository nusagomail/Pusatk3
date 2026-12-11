// Aturan ilustrasi bergerak (src/components/ilustrasi/Ilustrasi.astro), lihat CLAUDE.md "Ilustrasi".
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { ADEGAN } from '../../src/components/ilustrasi/adegan';

const sumber = readFileSync('src/components/ilustrasi/Ilustrasi.astro', 'utf8');
const css = readFileSync('src/styles/global.css', 'utf8');

describe('ilustrasi', () => {
  it('svg disembunyikan dari pembaca layar dan memakai kelas ilus palet-terang', () => {
    const svg = sumber.match(/<svg\b[^>]*>/)![0];
    expect(svg).toContain('aria-hidden="true"');
    expect(svg).toMatch(/class=\{?[`"'][^`"']*\bilus\b/);
    expect(svg).toMatch(/palet-terang/);
  });

  it('setiap adegan punya cabang gambar', () => {
    expect(ADEGAN.length).toBeGreaterThanOrEqual(6);
    for (const a of ADEGAN) expect(sumber, a).toContain(`adegan === '${a}'`);
  });

  it('elemen bergerak (kelas g-*) tidak punya atribut transform', () => {
    const tags = sumber.match(/<[a-z]+\b[^>]*\bg-[a-z]+[^>]*>/g) ?? [];
    expect(tags.length).toBeGreaterThan(5);
    for (const t of tags) expect(t, t).not.toMatch(/\stransform=/);
  });

  it('setiap kelas g-* yang dipakai punya aturan animasi di global.css', () => {
    const dipakai = new Set([...sumber.matchAll(/\b(g-[a-z]+)\b/g)].map((m) => m[1]));
    for (const g of dipakai) expect(css, g).toMatch(new RegExp(`\\.${g}\\s*\\{[^}]*animation`));
  });

  it('tanpa atribut style dan tanpa blok <style>', () => {
    expect(sumber).not.toMatch(/\sstyle=|<style/);
  });

  it('prefers-reduced-motion mematikan gerak ilustrasi sepenuhnya', () => {
    expect(css).toMatch(/prefers-reduced-motion: reduce\)[\s\S]*\.ilus[^{]*\{[^}]*animation:\s*none/);
  });
});
