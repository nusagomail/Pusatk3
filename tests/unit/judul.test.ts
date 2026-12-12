import { describe, expect, it } from 'vitest';
import { judulHalaman } from '../../src/lib/judul';

describe('judulHalaman', () => {
  it('keeps a title that fits, suffix included', () => {
    expect(judulHalaman('Kontak | Merek')).toBe('Kontak | Merek');
  });
  it('drops the brand suffix from a long title', () => {
    const long = 'Cara membaca ukuran ban untuk menentukan ukuran cover ban serep | coverbanserep.com';
    expect(judulHalaman(long)).toBe('Cara membaca ukuran ban untuk menentukan ukuran cover ban serep');
  });
  it('leaves a long title without a suffix alone', () => {
    const long = 'PT Yudira Global Inspeksindo: K3 inspection and testing in Jabodetabek';
    expect(judulHalaman(long)).toBe(long);
  });
});
