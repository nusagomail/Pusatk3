import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Id artikel = nama berkas tanpa folder dan ekstensi (mis. `apa-itu-pjk3`), juga untuk fixture.
const generateId = ({ entry }: { entry: string }) => entry.replace(/^.*\//, '').replace(/\.mdx$/, '');

const blog = defineCollection({
  // Fixture tes hanya dimuat saat INCLUDE_FIXTURES=1 (npm run test:e2e).
  loader: glob({
    pattern: process.env.INCLUDE_FIXTURES === '1' ? ['src/content/blog/*.mdx', 'tests/fixtures/blog/*.mdx'] : ['src/content/blog/*.mdx'],
    base: '.',
    generateId,
  }),
  schema: z.object({
    judul: z.string().min(10),
    judulSeo: z.string().max(75).optional(),
    deskripsi: z.string().min(50).max(160),
    terbit: z.coerce.date(),
    diperbarui: z.coerce.date().optional(),
    kataKunci: z.array(z.string()).min(1),
    terkait: z
      .object({
        kota: z.array(z.string()).default([]),
        layanan: z.array(z.string()).default([]),
        peraturan: z.array(z.string()).default([]),
      })
      .default({ kota: [], layanan: [], peraturan: [] }),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
