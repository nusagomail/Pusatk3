import { describe, expect, it } from 'vitest';
import { rentang, tanggalPanjang } from '../../src/lib/tanggal';

describe('tanggal', () => {
  it('rentang menggabungkan bulan dan tahun yang sama', () => {
    expect(rentang('2027-01-14', '2027-01-25')).toBe('14–25 Januari 2027');
    expect(rentang('2027-01-30', '2027-02-02')).toBe('30 Januari – 2 Februari 2027');
    expect(rentang('2026-12-30', '2027-01-02')).toBe('30 Desember 2026 – 2 Januari 2027');
    expect(rentang('2027-03-05', '2027-03-05')).toBe('5 Maret 2027');
  });
  it('tanggal panjang', () => {
    expect(tanggalPanjang('2026-12-10')).toBe('10 Desember 2026');
  });
});
