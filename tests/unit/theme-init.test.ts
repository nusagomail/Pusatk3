import { describe, it, expect } from 'vitest';
import { themeInitScript } from '../../src/scripts/theme-init';

function run(opts: { stored?: string | null; throws?: boolean; dark?: boolean }) {
  const root = { dataset: {} as Record<string, string> };
  const localStorage = {
    getItem: () => {
      if (opts.throws) throw new Error('blocked');
      return opts.stored ?? null;
    },
  };
  const window = { matchMedia: () => ({ matches: Boolean(opts.dark) }) };
  new Function('document', 'localStorage', 'window', themeInitScript)(
    { documentElement: root },
    localStorage,
    window,
  );
  return root.dataset.theme;
}

describe('themeInitScript', () => {
  it('uses a stored light/dark preference', () => {
    expect(run({ stored: 'dark' })).toBe('dark');
    expect(run({ stored: 'light', dark: true })).toBe('light');
  });
  it('follows the system preference otherwise', () => {
    expect(run({ stored: null, dark: true })).toBe('dark');
    expect(run({ stored: 'bogus', dark: false })).toBe('light');
  });
  it('survives blocked storage', () => {
    expect(run({ throws: true, dark: true })).toBe('dark');
  });
});
