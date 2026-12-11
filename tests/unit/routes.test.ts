// Pasangan alamat ID/EN (src/i18n/routes.ts).
import { describe, expect, it } from 'vitest';
import { PAGE_KEYS, blogIndexPath, blogPath, jasaPath, kotaPath, pagePath, perusahaanPath } from '../../src/i18n/routes';
import { LOCALES, localeDari, t } from '../../src/i18n/ui';

describe('routes', () => {
  it('setiap halaman punya alamat ID dan EN; EN diawali /en/, ID tidak', () => {
    for (const k of PAGE_KEYS) {
      expect(pagePath(k, 'id'), k).toMatch(/^\/([a-z-]+\/)*$/);
      expect(pagePath(k, 'id').startsWith('/en/'), k).toBe(false);
      expect(pagePath(k, 'en').startsWith('/en/'), k).toBe(true);
    }
    expect(pagePath('home', 'id')).toBe('/');
    expect(pagePath('training', 'en')).toBe('/en/training/');
    expect(pagePath('privacy', 'en')).toBe('/en/privacy-policy/');
  });
  it('alamat turunan', () => {
    expect(kotaPath('batam', 'id')).toBe('/kota/batam/');
    expect(kotaPath('batam', 'en')).toBe('/en/cities/batam/');
    expect(perusahaanPath('pt-x', 'en')).toBe('/en/companies/pt-x/');
    expect(perusahaanPath('pt-x', 'id')).toBe('/perusahaan/pt-x/');
    expect(blogPath('what-is-pjk3', 'en')).toBe('/en/blog/what-is-pjk3/');
    expect(blogIndexPath('id', 2)).toBe('/blog/halaman/2/');
    expect(blogIndexPath('en', 2)).toBe('/en/blog/page/2/');
    expect(blogIndexPath('en', 1)).toBe('/en/blog/');
    expect(jasaPath('pelatihan', 'en')).toBe('/en/training/');
    expect(jasaPath('riksa-uji', 'en')).toBe('/en/services/#riksa-uji');
  });
  it('locale dari alamat', () => {
    expect(localeDari('/en/')).toBe('en');
    expect(localeDari('/en/training/')).toBe('en');
    expect(localeDari('/')).toBe('id');
    expect(localeDari('/entah/')).toBe('id');
  });
  it('kamus ID dan EN punya kunci yang sama', () => {
    expect(LOCALES).toEqual(['id', 'en']);
    expect(Object.keys(t('en')).sort()).toEqual(Object.keys(t('id')).sort());
  });
});

import { pasanganAlamat } from '../../src/i18n/routes';
describe('pasanganAlamat (sitemap)', () => {
  it('halaman tetap, kota, perusahaan', () => {
    expect(pasanganAlamat('/pelatihan/')).toEqual({ id: '/pelatihan/', en: '/en/training/' });
    expect(pasanganAlamat('/en/training/')).toEqual({ id: '/pelatihan/', en: '/en/training/' });
    expect(pasanganAlamat('/en/cities/batam/')).toEqual({ id: '/kota/batam/', en: '/en/cities/batam/' });
    expect(pasanganAlamat('/perusahaan/pt-x/')).toEqual({ id: '/perusahaan/pt-x/', en: '/en/companies/pt-x/' });
    expect(pasanganAlamat('/blog/apa-itu-pjk3/')).toBeUndefined();
  });
});

import { jasaKotaPath, pelatihanKotaPath } from '../../src/i18n/routes';
describe('wilayah per jenis: pelatihan dan jasa terpisah', () => {
  it('alamat wilayah pelatihan dan jasa', () => {
    expect(pelatihanKotaPath('bandung', 'id')).toBe('/pelatihan/bandung/');
    expect(pelatihanKotaPath('bandung', 'en')).toBe('/en/training/bandung/');
    expect(jasaKotaPath('batam', 'id')).toBe('/jasa/batam/');
    expect(jasaKotaPath('batam', 'en')).toBe('/en/services/batam/');
  });
  it('pasangan bahasa wilayah', () => {
    expect(pasanganAlamat('/pelatihan/medan/')).toEqual({ id: '/pelatihan/medan/', en: '/en/training/medan/' });
    expect(pasanganAlamat('/en/services/medan/')).toEqual({ id: '/jasa/medan/', en: '/en/services/medan/' });
  });
});
