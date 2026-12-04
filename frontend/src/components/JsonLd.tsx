import type { SiteSettings } from '@/lib/defaults';

interface JsonLdProps {
  settings: SiteSettings;
}

export function JsonLd({ settings }: JsonLdProps) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://sealandSign.ca';

  const sameAs = [
    settings.socialLinks.facebook,
    settings.socialLinks.google,
    settings.socialLinks.linkedin,
  ].filter(Boolean);

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: settings.businessName,
    description:
      settings.seo.metaDescription ||
      'Commissioner for Oaths document commissioning, printing, and workplace HSE consulting in Greater Edmonton, Alberta.',
    url: siteUrl,
    telephone: settings.contactPhone,
    email: settings.contactEmail,
    priceRange: 'CAD $25+',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Edmonton',
      addressRegion: 'AB',
      addressCountry: 'CA',
    },
    areaServed: [
      'Edmonton',
      'Downtown Edmonton',
      'Windermere',
      'Leduc',
      'Sherwood Park',
    ],
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  );
}
