import type { Metadata } from 'next';
import { Playfair_Display, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { fetchSiteSettings } from '@/lib/api';
import { JsonLd } from '@/components/JsonLd';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await fetchSiteSettings().catch(() => null);
  if (!settings) return { title: "Seal & Sign" };
  const title =
    settings.seo.metaTitle ||
    `${settings.businessName} | Commissioner for Oaths & HSE Consulting Edmonton`;
  const description =
    settings.seo.metaDescription ||
    'Alberta Commissioner for Oaths, document printing, and workplace HSE & COR/SECOR consulting across Greater Edmonton. Evenings & weekends by arrangement.';
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: `%s | ${settings.businessName}`,
    },
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      locale: 'en_CA',
      siteName: settings.businessName,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await fetchSiteSettings().catch(() => null);

  return (
    <html lang="en-CA" className={`${playfair.variable} ${jakarta.variable}`}>
      <body className="min-h-screen font-sans text-espresso antialiased">
        {settings && <JsonLd settings={settings} />}
        {children}
      </body>
    </html>
  );
}
