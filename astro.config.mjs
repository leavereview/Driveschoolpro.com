import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import compress from 'astro-compress';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';
import nofollowCompetitors from './scripts/nofollow-competitors.mjs';
import { buildLastmodMap, lastmodSerializer } from './scripts/sitemap-lastmod.mjs';

const lastmod = buildLastmodMap(dirname(fileURLToPath(import.meta.url)));

export default defineConfig({
  site: 'https://driveschoolpro.com',
  // Astro 7 defaults to JSX-style whitespace stripping, which glued words to links
  // that start on a new line ("and theprivacy policy"). Keep HTML-style collapsing.
  compressHTML: true,
  integrations: [
    sitemap({
      // Keep noindex pages out of the sitemap: listing a noindex URL sends Google
      // conflicting signals (GSC "Excluded by noindex", 6 Oct 2026).
      filter: (page) =>
        !page.includes('/blog/tag/') &&
        !page.includes('/ads/') &&
        !/\/start\//.test(page) &&
        // Unpublished previews (noindex, nofollow), e.g. /preview/home/ while the new homepage is tested
        !page.includes('/preview/') &&
        !/\/(changelog|early-access|get-started)\/$/.test(page) &&
        // Google Ads landing page (noindex, follow) — competes with the homepage otherwise
        !/\/driving-school-software-uk\/$/.test(page) &&
        // US drivers-ed posts (noindex: true in frontmatter)
        !/\/blog\/(driver-ed-cars-guide|drivers-ed-franchise-guide)\/$/.test(page),
      serialize: lastmodSerializer(lastmod),
    }),
    // Must come before compress() so it sees unminified HTML.
    nofollowCompetitors(),
    compress({
      CSS: true,
      HTML: {
        'html-minifier-terser': {
          removeAttributeQuotes: false,
          collapseWhitespace: true,
          removeComments: true,
        }
      },
      Image: false, // We'll handle images separately
      JavaScript: true,
      SVG: true,
    })
  ],
  build: {
    inlineStylesheets: 'auto',
    assets: '_astro'
  },
  vite: {
    build: {
      cssCodeSplit: true,
      rollupOptions: {
        output: {
          manualChunks: undefined,
        }
      }
    }
  },
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover'
  }
});
