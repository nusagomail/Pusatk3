// Halaman /peraturan/: setiap peraturan tampil dengan tautan ke JDIH, tanpa PDF yang di-hosting sendiri.
import { describe, expect, it } from 'vitest';
import { loadHtml } from './helpers';
import { semuaPeraturan } from '../../src/lib/peraturan';

describe('peraturan', () => {
  const root = loadHtml('peraturan/index.html');
  it('setiap peraturan tampil dengan tautan ke sumber resminya', () => {
    for (const p of semuaPeraturan()) {
      const li = root.querySelector(`li[id="${p.id}"]`);
      expect(li, p.id).toBeTruthy();
      expect(li!.querySelector(`a[href="${p.url}"]`), p.id).toBeTruthy();
      expect(p.url).toMatch(/^https:\/\/jdih\.(setneg|kemnaker)\.go\.id\//);
    }
  });
  it('tidak menautkan PDF di situs sendiri', () => {
    expect(root.querySelectorAll('a[href$=".pdf"]').filter((a) => !a.getAttribute('href')!.startsWith('http'))).toHaveLength(0);
  });
  it('menu dan /jasa/ menautkan /peraturan/', () => {
    expect(loadHtml('index.html').querySelector('a[href="/peraturan/"]')).toBeTruthy();
    expect(loadHtml('jasa/index.html').querySelector('a[href^="/peraturan/#permenaker-4-1995"]')).toBeTruthy();
  });
});
