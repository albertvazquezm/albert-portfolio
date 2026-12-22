import type { APIRoute } from 'astro';
import { articlePath, getArticles } from '../lib/articles';

export const GET: APIRoute = async ({ site }) => {
  const paths = [`${import.meta.env.BASE_URL.replace(/\/$/, '')}/`, ...(await getArticles()).map((article) => articlePath(article.id))];
  const location = site ? paths.map((path) => {
    const url = new URL(path, site).href.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    return `<url><loc>${url}</loc></url>`;
  }).join('') : '';
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${location}</urlset>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
