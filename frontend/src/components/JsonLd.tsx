import { getPageContent } from '@/lib/pageContent';
import { OFFICE_ADDRESS, OFFICE_ADDRESS_LINE, type SiteSettings } from '@/lib/defaults';
import { getSiteUrl } from '@/lib/siteMetadata';

interface JsonLdProps {
  settings: SiteSettings;
}

export function JsonLd({ settings }: JsonLdProps) {
  const content = getPageContent(settings);
  const siteUrl = getSiteUrl();
  const logo = content.logo && URL.canParse(content.logo, siteUrl) ? new URL(content.logo, siteUrl).href : undefined;
  const addressText = content.officeAddress.trim();
  const addressParts = addressText.match(/^(.+),\s*([^,]+),\s*([A-Z]{2})\s+([A-Z]\d[A-Z][ -]?\d[A-Z]\d)$/i);
  const address = {
    '@type': 'PostalAddress',
    ...(addressParts
      ? {
          streetAddress: addressParts[1].trim(),
          addressLocality: addressParts[2].trim(),
          addressRegion: addressParts[3].toUpperCase(),
          postalCode: addressParts[4].toUpperCase(),
        }
      : { streetAddress: addressText || OFFICE_ADDRESS_LINE }),
    addressCountry: OFFICE_ADDRESS.addressCountry,
  };

  const sameAs = [
    settings.socialLinks.facebook,
    settings.socialLinks.google,
    settings.socialLinks.linkedin,
  ].filter(Boolean);

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${siteUrl}/#localbusiness`,
    name: settings.businessName,
    logo,
    image: logo,
    founder: {
      '@type': 'Person',
      name: content.personName,
      honorificSuffix: content.personCredentials,
      jobTitle: content.personRole,
      ...(settings.socialLinks.linkedin ? { sameAs: settings.socialLinks.linkedin } : {}),
    },
    description:
      settings.seo.metaDescription ||
      'Commissioner for Oaths document commissioning and workplace HSE consulting in Greater Edmonton, Alberta.',
    url: siteUrl,
    telephone: settings.contactPhone,
    email: settings.contactEmail,
    address,
    areaServed: [
      'Edmonton, Alberta',
      'South Edmonton',
      'Mill Woods',
      'Leduc, Alberta',
      'Sherwood Park, Alberta',
      'St. Albert, Alberta',
      'Nisku, Alberta',
      'Spruce Grove, Alberta',
      'Stony Plain, Alberta',
      'Fort Saskatchewan, Alberta',
    ],
    knowsAbout: [
      'Commissioner for Oaths services in Alberta',
      'Workplace health, safety and environment consulting',
      'Alberta OHS compliance',
      'COR and SECOR readiness',
    ],
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
    />
  );
}
