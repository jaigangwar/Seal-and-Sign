import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/siteMetadata';

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();

  return [
    { url: `${siteUrl}/`, changeFrequency: 'weekly', priority: 1.0 },
    {
      url: `${siteUrl}/document-services`,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${siteUrl}/hse-consulting`,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    { url: `${siteUrl}/about`, changeFrequency: 'monthly', priority: 0.8 },
    {
      url: `${siteUrl}/privacy`,
      changeFrequency: 'monthly',
      priority: 0.3,
    },
  ];
}
