import { getPageContent } from '@/lib/pageContent';
import type { SiteSettings } from '@/lib/defaults';

interface FaqJsonLdProps {
  settings: SiteSettings;
}

export function FaqJsonLd({ settings }: FaqJsonLdProps) {
  const content = getPageContent(settings);
  if (!content.faqs.length) return null;

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: content.faqs.map(({ title, body }) => ({
      '@type': 'Question',
      name: title,
      acceptedAnswer: {
        '@type': 'Answer',
        text: body.replace('{phone}', settings.contactPhone).replace('{email}', settings.contactEmail),
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
    />
  );
}
