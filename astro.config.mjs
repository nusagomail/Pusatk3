import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { getSiteUrl } from './src/lib/site.ts';
import { pusatk3Headers } from './integrations/headers.ts';
import { pasanganAlamat } from './src/i18n/routes.ts';

const site = getSiteUrl();

export default defineConfig({
  output: 'static',
  site: site.href,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'never' },
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  integrations: [mdx(), sitemap({
      filter: (page) => !/\/404\/?$/.test(page),
      // Pasangan bahasa (xhtml:link hreflang). Alamat ID dan EN berbeda (/pelatihan/ ↔ /en/training/), jadi
      // pasangannya diambil dari src/i18n/routes.ts, bukan opsi i18n bawaan plugin.
      serialize(item) {
        const alt = pasanganAlamat(new URL(item.url).pathname);
        if (alt?.id && alt.en) {
          item.links = [
            { lang: 'id-ID', url: new URL(alt.id, site).href },
            { lang: 'en-US', url: new URL(alt.en, site).href },
            { lang: 'x-default', url: new URL(alt.id, site).href },
          ];
        }
        return item;
      },
    }), pusatk3Headers()],
  vite: { plugins: [tailwindcss()] },
});
