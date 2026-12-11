import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Id artikel = `<bahasa>/<slug>` (mis. `id/apa-itu-pjk3`, `en/what-is-pjk3`), juga untuk fixture.
const generateId = ({ entry }: { entry: string }) => entry.replace(/^.*\/(id|en)\//, '$1/').replace(/\.mdx$/, '');

const blog = defineCollection({
  // Fixture tes hanya dimuat saat INCLUDE_FIXTURES=1 (npm run test:e2e).
  loader: glob({
    pattern: process.env.INCLUDE_FIXTURES === '1' ? ['src/content/blog/{id,en}/*.mdx', 'tests/fixtures/blog/{id,en}/*.mdx'] : ['src/content/blog/{id,en}/*.mdx'],
    base: '.',
    generateId,
  }),
  schema: z.object({
    judul: z.string().min(10),
    judulSeo: z.string().max(75).optional(),
    deskripsi: z.string().min(50).max(160),
    terbit: z.coerce.date(),
    /** Slug artikel yang sama dalam bahasa lain (wajib untuk artikel asli, dijaga tests/unit/blog.test.ts). */
    terjemahan: z.string().optional(),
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
