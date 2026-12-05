import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/components/site';
import { posts } from './blog/posts';

// every public page, for search engines; unlisted series parts are included, since they are still published
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: 'monthly', priority: 1 },
    { url: `${SITE_URL}/blog`, changeFrequency: 'monthly', priority: 0.7 },
    ...posts.map((p) => ({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: p.date, priority: 0.6 }))
  ];
}
