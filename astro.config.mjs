import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { getSiteUrl } from './src/lib/site.ts';
import { pusatk3Headers } from './integrations/headers.ts';

const site = getSiteUrl();

export default defineConfig({
  output: 'static',
  site: site.href,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'never' },
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  integrations: [mdx(), sitemap({ filter: (page) => !/\/404\/?$/.test(page) }), pusatk3Headers()],
  vite: { plugins: [tailwindcss()] },
});
