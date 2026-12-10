import type { Metadata } from 'next';

const DEFAULT_SITE_URL = 'https://sealsignoaths.ca';
const SOCIAL_IMAGE = '/alberta-legislature-spring.jpg';

export function getSiteUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL;
  let url: URL;

  try {
    url = new URL(configuredUrl);
  } catch {
    throw new Error('NEXT_PUBLIC_SITE_URL must be an absolute HTTP or HTTPS origin.');
  }

  if (
    !['http:', 'https:'].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.pathname !== '/' ||
    url.search ||
    url.hash
  ) {
    throw new Error('NEXT_PUBLIC_SITE_URL must be an absolute HTTP or HTTPS origin.');
  }

  return url.origin;
}

export function createPageMetadata(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      type: 'website',
      url: path,
      locale: 'en_CA',
      siteName: 'Seal & Sign',
      images: [SOCIAL_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [SOCIAL_IMAGE],
    },
  };
}
