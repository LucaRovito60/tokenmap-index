// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// GitHub Pages project site: https://<owner>.github.io/<repo>/
// Override with SITE_URL / BASE_PATH (e.g. BASE_PATH=/ for a custom domain).
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://lucarovito60.github.io',
  base: process.env.BASE_PATH ?? '/tokenmap-index',
  trailingSlash: 'ignore',
  output: 'static',
  vite: { plugins: [tailwindcss()] },
});
