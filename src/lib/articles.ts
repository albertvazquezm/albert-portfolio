import { getCollection, type CollectionEntry } from 'astro:content';

const articlesEnabled = false;

export async function getArticles() {
  if (!articlesEnabled) return [];

  const articles = await getCollection('articles');
  return articles.sort((a, b) =>
    (b.data.publishedAt?.getTime() ?? 0) - (a.data.publishedAt?.getTime() ?? 0)
    || a.id.localeCompare(b.id),
  );
}

export function articlePath(id: string) {
  return `${import.meta.env.BASE_URL.replace(/\/$/, '')}/articles/${id}/`;
}

export function readingTime(article: CollectionEntry<'articles'>) {
  const words = article.body?.trim().split(/\s+/).length ?? 0;
  return `${Math.max(1, Math.ceil(words / 220))} min read`;
}

export function formatArticleDate(date: Date) {
  return new Intl.DateTimeFormat('en', {
    month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  }).format(date);
}
