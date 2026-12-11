import { describe, it, expect } from 'vitest';
import { getSiteUrl, isIndexable } from '../../src/lib/site';

describe('site', () => {
  it('getSiteUrl default and env', () => {
    expect(getSiteUrl({}).href).toBe('http://localhost:4321/');
    expect(getSiteUrl({ SITE_URL: 'https://pusatk3.id' }).href).toBe('https://pusatk3.id/');
    expect(() => getSiteUrl({ SITE_URL: 'bukan-url' })).toThrow();
  });
  it('fails loudly when CI/WORKERS_CI is set without SITE_URL', () => {
    expect(() => getSiteUrl({ CI: 'true' })).toThrow(/SITE_URL/);
    expect(() => getSiteUrl({ WORKERS_CI: '1' })).toThrow(/SITE_URL/);
    expect(() => getSiteUrl({ CI: 'true', SITE_URL: '  ' })).toThrow(/SITE_URL/);
    expect(getSiteUrl({ CI: 'true', SITE_URL: 'http://localhost:8787' }).href).toBe('http://localhost:8787/');
    expect(getSiteUrl({ WORKERS_CI: '1', SITE_URL: 'https://pusatk3.id' }).hostname).toBe('pusatk3.id');
  });
  it('isIndexable', () => {
    expect(isIndexable(new URL('https://pusatk3.abc.workers.dev'))).toBe(false);
    expect(isIndexable(new URL('http://localhost:4321'))).toBe(false);
    expect(isIndexable(new URL('http://127.0.0.1:4321'))).toBe(false);
    expect(isIndexable(new URL('https://pusatk3.id'))).toBe(true);
  });
});
