import { getPageContent } from '@/lib/pageContent';
import { EditableSections } from '@/components/EditableSections';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  FileText,
  Scale,
  ClipboardCheck,
  MapPin,
  ArrowDown,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';
import { fetchServices, fetchSiteSettings } from '@/lib/api';
import { formatCadFromCents } from '@/lib/format';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { StickyEnquiryForm } from '@/components/StickyEnquiryForm';
import { EnquiryFormLink } from '@/components/EnquiryFormLink';
import { createPageMetadata } from '@/lib/siteMetadata';

export async function generateMetadata(): Promise<Metadata> {
  return createPageMetadata(
    'Oath Commissioning in Greater Edmonton',
    'Alberta Commissioner for Oaths for affidavits, statutory declarations, travel consent letters, legal name changes, and affidavits of execution across Greater Edmonton.',
    '/document-services',
  );
}

export default async function DocumentServicesPage() {
  const [settings, services] = await Promise.all([fetchSiteSettings(), fetchServices()]);
  const content = getPageContent(settings);
  const oathService = services.find((s) => s.serviceType === 'oath');
  const documentServices = services.filter(s => ['oath', 'oath_and_hse'].includes(s.serviceType));
  const oathPrice = formatCadFromCents(oathService?.startingPriceCadCents);
  return (
    <>
      <Navbar settings={settings} />

      <main id="main-content" tabIndex={-1} className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 sm:pt-12">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-stone">
          <Link href="/" className="hover:text-espresso">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-espresso">Document Services</span>
        </nav>

        {/* Mobile jump-to-form button */}
        <div className="mt-5 lg:hidden">
          <EnquiryFormLink
            href="#enquiry-form"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-espresso px-5 py-3 text-sm font-semibold text-ivory shadow-sm"
          >
            Jump to Enquiry Form
            <ArrowDown className="h-4 w-4 text-gold" />
          </EnquiryFormLink>
        </div>

        {/* 2-COLUMN SPLIT LAYOUT: SCROLLABLE LEFT CONTENT + STICKY/STATIC RIGHT ENQUIRY FORM */}
        <div className="mt-6 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_430px] xl:grid-cols-[minmax(0,1fr)_460px]">
          {/* LEFT SCROLLABLE COLUMN */}
          <div className="min-w-0 space-y-10">
            {/* Editorial Hero Card */}
            <section className="overflow-hidden rounded-[2rem] border border-hairline bg-cream shadow-editorial">
              <div className="relative h-64 w-full sm:h-72">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {content.documentImage && <img
                  src={content.documentImage}
                  alt="The Alberta Legislature Building in Edmonton in winter"
                  className="h-full w-full object-cover object-[center_12%]"
                />}
                <div className="absolute inset-0 bg-gradient-to-t from-espresso/85 via-espresso/30 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6">
                  <span className="inline-flex rounded-full bg-cream/95 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.15em] text-espresso">
                    Discipline 01 • Greater Edmonton, Alberta
                  </span>
                  <h1 className="mt-3 font-serif text-3xl font-bold leading-tight text-ivory sm:text-4xl">{content.documentTitle}</h1>
                </div>
              </div>

              <div className="p-6 sm:p-8">
                <p className="text-base leading-relaxed text-taupe">
                  {oathService?.description ||
                    'Arrange formal commissioning for personal, family, and business documents across Greater Edmonton. We verify government photo ID, administer oaths or affirmations, and stamp affidavits and statutory declarations under the Alberta Notaries and Commissioners Act.'}
                </p>

                {/* 3 Service Sub-Pillars */}
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {documentServices.map(service => <article key={service.serviceType} id={service.serviceType} className="scroll-mt-24 rounded-2xl border border-hairline bg-ivory p-4">
                    <FileText className="h-5 w-5 text-brass" />
                    <h2 className="mt-2.5 text-sm font-bold">{service.displayName}</h2>
                    <p className="mt-1 text-xs text-taupe">{service.startingPriceCadCents === null ? 'Quoted on enquiry' : 'From ' + formatCadFromCents(service.startingPriceCadCents)}</p>
                  </article>)}
                </div>
              </div>
            </section>

<EditableSections items={content.documentSections} />
            <section aria-labelledby="doc-types-heading">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brass">
                Commissioning Scope &amp; Documents
              </span>
              <h2
                id="doc-types-heading"
                className="mt-2 font-serif text-3xl font-bold text-espresso"
              >
                Documents we commission.
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-taupe">
                Every document is handled with strict confidentiality. If you are unsure whether
                your paperwork requires a Commissioner for Oaths or a Notary Public, mention the
                document type in the enquiry form.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {documentServices.filter(service => service.documentExamples).map(service => (
                  <article key={service.serviceType} className="editorial-card rounded-2xl p-5">
                    <h3 className="font-serif text-lg font-bold">{service.displayName}</h3>
                    <p className="mt-2 text-sm text-taupe">{service.documentExamples}</p>
                  </article>))}
              </div>
            </section>

            {/* What to Bring Checklist (PRD Module 1.3) */}
            <section className="editorial-card rounded-3xl p-6 sm:p-8">
              <div className="flex items-center gap-2.5">
                <ClipboardCheck className="h-5 w-5 text-brass" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brass">
                  Before Your Appointment
                </span>
              </div>
              <h2 className="mt-2 font-serif text-2xl font-bold text-espresso sm:text-3xl">
                What to bring with you.
              </h2>

              <ol className="mt-5 space-y-4">
                <li className="flex gap-4 rounded-2xl border border-hairline bg-ivory/75 p-4">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-espresso text-xs font-bold text-ivory">
                    1
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-espresso">
                      Valid Government-Issued Photo ID
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-taupe">
                      Bring an original, unexpired Alberta driver&apos;s licence, Alberta ID card,
                      passport, or permanent resident card so your identity can be verified.
                    </p>
                  </div>
                </li>
                <li className="flex gap-4 rounded-2xl border border-hairline bg-ivory/75 p-4">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-espresso text-xs font-bold text-ivory">
                    2
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-espresso">
                      Completed — But Unsigned — Document
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-taupe">
                      Fill in all factual fields beforehand, but <strong>do not sign</strong> until
                      you are physically in front of the Commissioner for Oaths.
                    </p>
                  </div>
                </li>
                <li className="flex gap-4 rounded-2xl border border-hairline bg-ivory/75 p-4">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-espresso text-xs font-bold text-ivory">
                    3
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-espresso">
                      Every Exhibit Referenced in Your Affidavit
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-taupe">
                      If your affidavit refers to attachments (Exhibit A, B, etc.), bring each
                      exhibit so it can be stamped separately during your session.
                    </p>
                  </div>
                </li>
              </ol>
            </section>

            {/* Commissioner vs Notary Explainer (PRD Module 1.2) */}
            <section id="commissioner-vs-notary" className="scroll-mt-24 rounded-3xl border border-gold/40 bg-espresso p-6 text-ivory sm:p-8">
              <div className="flex items-center gap-2.5 text-gold">
                <Scale className="h-5 w-5" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em]">
                  Alberta Legal Scope
                </span>
              </div>
              <h2 className="mt-2 font-serif text-2xl font-bold text-ivory">
                Commissioner for Oaths vs. Notary Public
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ivory/80">
                To save you time and avoid rejected paperwork, please review what an Alberta
                Commissioner for Oaths can and cannot do:
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-ivory/15 bg-ivory/[0.05] p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-gold">
                    We Can Assist With
                  </p>
                  <ul className="mt-2.5 space-y-2 text-xs text-ivory/90">
                    <li>• Administering oaths and formal affirmations</li>
                    <li>• Taking affidavits and statutory declarations for use in Alberta</li>
                    <li>• Commissioning Affidavits of Execution (e.g., wills)</li>
                  </ul>
                </div>
                <div className="rounded-2xl border border-ivory/15 bg-ivory/[0.05] p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                    Requires a Notary Public or Lawyer
                  </p>
                  <ul className="mt-2.5 space-y-2 text-xs text-ivory/80">
                    <li>• Certifying true copies of original documents</li>
                    <li>• Notarizing signatures for foreign jurisdictions</li>
                    <li>• Providing legal advice or drafting legal arguments</li>
                    <li>
                      • International child travel consent letters (Government of Canada strongly
                      recommends a notary witness)
                    </li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Transparent Pricing & Mobile Service (PRD Module 1.4 & 1.5) */}
            <section className="editorial-card rounded-3xl p-6 sm:p-8">
              <div className="flex items-center gap-2.5">
                <MapPin className="h-5 w-5 text-brass" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brass">
                  Pricing &amp; Mobile Visits
                </span>
              </div>
              <h2 className="mt-2 font-serif text-2xl font-bold text-espresso">
                Clear fees agreed before we meet.
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-hairline bg-ivory p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-stone">
                    Commissioning Baseline
                  </p>
                  <p className="mt-2 font-serif text-3xl font-bold text-brass">
                    {oathPrice ? `From ${oathPrice}` : 'Quoted upfront'}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-taupe">
                    Final total—including additional signatures, exhibit stamps,
                    or mobile travel—is confirmed directly by staff before your appointment.
                  </p>
                </div>
                <div className="rounded-2xl border border-hairline bg-ivory p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-stone">
                    Mobile &amp; Urgent Same-Day
                  </p>
                  <p className="mt-2 font-serif text-xl font-bold text-espresso">
                    Edmonton, St. Albert, Leduc &amp; Sherwood Park
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-taupe">
                    Evening, weekend, and urgent same-day visits are available by arrangement.
                    Travel fees depend on distance and are always disclosed upfront.
                  </p>
                </div>
              </div>
              <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-linen/80 p-3.5 text-xs text-taupe">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-brass" />
                <span>
                  Online payment is not taken on this portal. Fees are agreed with staff once your
                  document scope and meeting location are confirmed.
                </span>
              </div>
            </section>
          </div>

          {/* RIGHT STICKY / STATIC ENQUIRY FORM COLUMN */}
          <div className="min-w-0 ">
            <StickyEnquiryForm services={services} mode="document" settings={settings} />
          </div>
        </div>
      </main>

      <Footer settings={settings} />
    </>
  );
}
