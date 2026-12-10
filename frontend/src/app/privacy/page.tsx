import type { Metadata } from 'next';
import Link from 'next/link';
import { fetchSiteSettings } from '@/lib/api';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { createPageMetadata } from '@/lib/siteMetadata';

export const metadata: Metadata = createPageMetadata(
  'Privacy Policy (Alberta PIPA)',
  'How Seal & Sign collects, uses, and protects your personal information under Alberta Personal Information Protection Act (PIPA).',
  '/privacy',
);

export default async function PrivacyPage() {
  const settings = await fetchSiteSettings();

  return (
    <>
      <Navbar settings={settings} />
      <main id="main-content" tabIndex={-1} className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="editorial-card rounded-3xl p-8 sm:p-10">
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brass">
            Alberta PIPA Compliance
          </span>
          <h1 className="mt-2 font-serif text-3xl font-bold text-espresso sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-3 text-sm text-taupe">
            {settings.businessName} respects your privacy and handles personal information in
            accordance with Alberta&apos;s Personal Information Protection Act (PIPA).
          </p>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-taupe">
            <section>
              <h2 className="font-serif text-xl font-bold text-espresso">
                1. Information We Collect
              </h2>
              <p className="mt-2">
                When you submit an online enquiry, we collect only the details reasonably needed to
                respond and arrange your appointment: your name, phone number and/or email address,
                service selection, general area in Greater Edmonton, preferred timeframe, and an
                optional brief note. Staff receive and store the note as entered. Please leave out ID numbers and confidential document details. If you included sensitive information by mistake, contact the privacy officer listed below.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-xl font-bold text-espresso">
                2. Why We Collect It
              </h2>
              <p className="mt-2">
                Your contact information is used solely to follow up on your enquiry, confirm
                appointment timing, location, and fees, and deliver the requested commissioning
                or workplace HSE consulting service.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-xl font-bold text-espresso">
                3. Storage &amp; Service Providers
              </h2>
              <p className="mt-2">
                Enquiry records are stored securely in a managed PostgreSQL database (Neon) and
                accessed only by authorized practice staff via authenticated sessions. Where cloud
                infrastructure providers operate outside Canada, personal information may be
                processed or stored in those jurisdictions in accordance with applicable data
                protection safeguards.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-xl font-bold text-espresso">
                4. Privacy Contact
              </h2>
              <p className="mt-2">
                If you have questions about how your personal information is handled, or wish to
                request access or correction, contact the Privacy Officer for{' '}
                <strong>{settings.businessName}</strong> at{' '}
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="font-semibold text-espresso underline"
                >
                  {settings.contactEmail}
                </a>{' '}
                or by phone at <strong>{settings.contactPhone}</strong>.
              </p>
            </section>
          </div>

          <div className="mt-8 border-t border-hairline pt-6">
            <Link
              href="/"
              className="text-sm font-semibold text-brass underline-offset-4 hover:underline"
            >
              ← Return to Home
            </Link>
          </div>
        </div>
      </main>
      <Footer settings={settings} />
    </>
  );
}
