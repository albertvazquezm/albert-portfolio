import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

const siteUrl = process.env.SITE_URL ? new URL(process.env.SITE_URL) : undefined;

export default defineConfig({
  site: siteUrl?.origin,
  base: siteUrl?.pathname ?? '/',
  vite: { plugins: [tailwindcss()] },
});
