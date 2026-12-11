// Kata kunci utama tiap halaman ada di <title>, <h1>, meta description, dan paragraf pembuka.
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { parse } from 'yaml';
import type { HTMLElement } from 'node-html-parser';
import { loadHtml } from './helpers';
import { KATA_KUNCI } from '../../src/data/kata-kunci';

const norm = (s: string) => s.toLowerCase().replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const cases = Object.entries(KATA_KUNCI);
for (const locale of ['id', 'en']) {
  for (const f of readdirSync(`src/content/blog/${locale}`).filter((x) => x.endsWith('.mdx'))) {
    const fm = parse(readFileSync(`src/content/blog/${locale}/${f}`, 'utf8').split('---')[1]) as { kataKunci: string[]; draft?: boolean };
    if (!fm.draft) cases.push([`${locale === 'en' ? '/en' : ''}/blog/${f.replace(/\.mdx$/, '')}/`, fm.kataKunci[0]!]);
  }
}

/** Paragraf pertama yang cukup panjang setelah <h1>. */
function pembuka(main: HTMLElement): string {
  const all = main.querySelectorAll('*');
  const h1 = all.findIndex((el) => el.tagName === 'H1');
  return all.slice(h1 + 1).find((el) => el.tagName === 'P' && el.text.trim().length > 40)?.text ?? '';
}

describe.each(cases)('%s → "%s"', (path, kw) => {
  const root = loadHtml(`${path.replace(/^\//, '')}index.html`);
  const k = norm(kw);
  it('<title>', () => expect(norm(root.querySelector('title')!.text)).toContain(k));
  it('<h1>', () => expect(norm(root.querySelector('h1')!.text)).toContain(k));
  it('meta description', () => expect(norm(root.querySelector('meta[name="description"]')!.getAttribute('content')!)).toContain(k));
  it('paragraf pembuka', () => expect(norm(pembuka(root.querySelector('main')!))).toContain(k));
});
