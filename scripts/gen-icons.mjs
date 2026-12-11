// Generates raster icons from public/favicon.svg (Astro copies the SVG itself) into the build output.
// Usage: node scripts/gen-icons.mjs [outDir=dist]
import sharp from 'sharp';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const outDir = resolve(process.argv[2] ?? 'dist');
const fav = readFileSync('public/favicon.svg');
const og = readFileSync('src/assets/brand/og.svg');
mkdirSync(outDir, { recursive: true });

const png = (svg, size) => sharp(svg, { density: 384 }).resize(size, size).png().toBuffer();

// Modern browsers accept PNG data in .ico; wrap a 32px PNG in a single-image ICO container.
const png32 = await png(fav, 32);
const ico = Buffer.alloc(22 + png32.length);
ico.writeUInt16LE(0, 0);
ico.writeUInt16LE(1, 2);
ico.writeUInt16LE(1, 4);
ico[6] = 32;
ico[7] = 32;
ico.writeUInt16LE(1, 10);
ico.writeUInt16LE(32, 12);
ico.writeUInt32LE(png32.length, 14);
ico.writeUInt32LE(22, 18);
png32.copy(ico, 22);
writeFileSync(join(outDir, 'favicon.ico'), ico);

writeFileSync(join(outDir, 'apple-touch-icon.png'), await png(fav, 180));
writeFileSync(join(outDir, 'icon-192.png'), await png(fav, 192));
writeFileSync(join(outDir, 'icon-512.png'), await png(fav, 512));
await sharp(og, { density: 192 }).resize(1200, 630).png().toFile(join(outDir, 'og-default.png'));
console.log(`gen-icons: wrote icons to ${outDir}`);
