import { describe, expect, it } from 'vitest';
import { hariBulanPendek, rentang, tanggalPanjang } from '../../src/lib/tanggal';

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
  it('bahasa Inggris', () => {
    expect(tanggalPanjang('2026-12-11', 'en')).toBe('11 December 2026');
    expect(rentang('2027-01-14', '2027-01-25', 'en')).toBe('14–25 January 2027');
    expect(rentang('2027-01-30', '2027-02-02', 'en')).toBe('30 January – 2 February 2027');
    expect(hariBulanPendek('2027-05-03', 'en')).toEqual({ hari: '3', bulan: 'May' });
    expect(hariBulanPendek('2027-05-03')).toEqual({ hari: '3', bulan: 'Mei' });
  });
});
