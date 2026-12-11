import { describe, expect, it } from 'vitest';
import sharp from 'sharp';
import { imageSize } from '../../src/lib/ukuran-gambar';

describe('imageSize', () => {
  it('membaca SVG dari viewBox atau width/height', () => {
    expect(imageSize(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 100"></svg>'), 'a.svg')).toEqual({ width: 300, height: 100 });
    expect(imageSize(Buffer.from('<svg width="120px" height="40"></svg>'), 'a.svg')).toEqual({ width: 120, height: 40 });
  });
  it('membaca PNG dan WebP', async () => {
    const dasar = sharp({ create: { width: 37, height: 19, channels: 4, background: '#fff' } });
    expect(imageSize(await dasar.clone().png().toBuffer(), 'a.png')).toEqual({ width: 37, height: 19 });
    expect(imageSize(await dasar.clone().webp().toBuffer(), 'a.webp')).toEqual({ width: 37, height: 19 });
    expect(imageSize(await dasar.clone().webp({ lossless: true }).toBuffer(), 'a.webp')).toEqual({ width: 37, height: 19 });
  });
  it('menolak format lain', () => {
    expect(() => imageSize(Buffer.from('GIF89a'), 'a.gif')).toThrow();
  });
});
