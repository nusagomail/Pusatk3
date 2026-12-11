import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parse, type HTMLElement } from 'node-html-parser';

const root = (folder: string) => join(process.cwd(), folder);

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

/** Semua file .html di dist/, path relatif dari dist/. */
export function listHtml(folder = 'dist'): string[] {
  const DIST = root(folder);
  return walk(DIST)
    .filter((f) => f.endsWith('.html'))
    .map((f) => relative(DIST, f).split('\\').join('/'))
    .sort();
}

export function readDist(rel: string, folder = 'dist'): string {
  return readFileSync(join(root(folder), rel), 'utf8');
}

export function loadHtml(rel: string, folder = 'dist'): HTMLElement {
  return parse(readDist(rel, folder));
}
