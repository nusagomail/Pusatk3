// Ukuran asli gambar logo (SVG, PNG, WebP) tanpa pustaka tambahan.

export function imageSize(buf: Buffer, nama: string): { width: number; height: number } {
  if (nama.endsWith('.svg')) {
    const teks = buf.toString('utf8');
    const tag = teks.match(/<svg\b[^>]*>/i)?.[0] ?? '';
    const vb = tag.match(/viewBox\s*=\s*"([^"]+)"/i)?.[1].trim().split(/[\s,]+/).map(Number);
    if (vb && vb.length === 4 && vb[2] > 0 && vb[3] > 0) return { width: vb[2], height: vb[3] };
    const w = Number.parseFloat(tag.match(/\swidth\s*=\s*"([\d.]+)/i)?.[1] ?? '');
    const h = Number.parseFloat(tag.match(/\sheight\s*=\s*"([\d.]+)/i)?.[1] ?? '');
    if (w > 0 && h > 0) return { width: w, height: h };
    throw new Error(`${nama}: SVG tanpa viewBox atau width/height`);
  }
  if (buf.subarray(1, 4).toString('ascii') === 'PNG') return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  if (buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') {
    const jenis = buf.subarray(12, 16).toString('ascii');
    if (jenis === 'VP8 ') return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
    if (jenis === 'VP8L') {
      const b = buf.readUInt32LE(21);
      return { width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 };
    }
    if (jenis === 'VP8X') return { width: buf.readUIntLE(24, 3) + 1, height: buf.readUIntLE(27, 3) + 1 };
  }
  throw new Error(`${nama}: format gambar tidak dikenal`);
}
