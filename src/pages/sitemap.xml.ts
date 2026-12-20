import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  const homepage = site ? new URL(`${import.meta.env.BASE_URL.replace(/\/$/, '')}/`, site).href : '';
  const location = homepage ? `<url><loc>${homepage.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</loc></url>` : '';
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${location}</urlset>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
