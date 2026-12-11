import { describe, expect, it } from 'vitest';
import { cocok, normal } from '../../src/lib/saring';

describe('saring: pencocokan kolom cari', () => {
  it('normal: huruf kecil, tanpa aksen dan tanda baca', () => {
    expect(normal('  Ahli K3 Umum (BNSP) ')).toBe('ahli k3 umum bnsp');
    expect(normal('Café')).toBe('cafe');
  });
  it('semua kata harus ada, urutan bebas', () => {
    expect(cocok('ahli k3 umum bnsp bandung pt garuda', 'k3 ahli')).toBe(true);
    expect(cocok('ahli k3 umum bnsp bandung', 'ahli listrik')).toBe(false);
  });
  it('awalan kata cukup; kosong selalu cocok', () => {
    expect(cocok('operator forklift', 'fork')).toBe(true);
    expect(cocok('operator forklift', '')).toBe(true);
    expect(cocok('pt bhakti katiga', 'PT. Bhakti')).toBe(true);
  });
  it('tidak mencocokkan potongan di tengah kata', () => {
    expect(cocok('pelatihan riksa uji', 'ksa')).toBe(false);
  });
  it('k3 juga cocok dengan "k 3" dan "k-3"', () => {
    expect(cocok('ahli k3 umum', 'ahli k-3')).toBe(true);
  });
});
