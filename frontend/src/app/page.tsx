import Link from 'next/link';
import { ArrowRight, Phone, Mail, ShieldCheck, Clock, MapPin, UserCheck } from 'lucide-react';
import { fetchServices, fetchSiteSettings } from '@/lib/api';
import { IMAGES } from '@/lib/defaults';
import { cleanPhoneHref, formatCadFromCents } from '@/lib/format';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CoverageSection } from '@/components/CoverageSection';
import { ClientReviews } from '@/components/ClientReviews';
import { FaqAccordion } from '@/components/FaqAccordion';

export default async function HomePage() {
  const [settings, services] = await Promise.all([fetchSiteSettings(), fetchServices()]);
  const oathService = services.find((s) => s.serviceType === 'oath');
  const oathStartingPrice = formatCadFromCents(oathService?.startingPriceCadCents ?? null);
  const documentService = oathService ?? services.find(s => s.serviceType !== 'hse');
  const hseService = services.find(s => s.serviceType === 'hse') ?? services.find(s => s.serviceType === 'oath_and_hse');
  const phoneDigits = cleanPhoneHref(settings.contactPhone);

  return (
    <>
      <Navbar settings={settings} />

      <main id="main-content" tabIndex={-1}>
        {/* HERO + TWO PROMINENT HIGH-RES SERVICE ENTRY PANELS RIGHT BELOW NAVBAR */}
        <section className="mx-auto max-w-7xl px-4 pb-8 pt-10 sm:px-6 sm:pt-14">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brass">Greater Edmonton, Alberta</p>
            <h1 className="mt-3 font-serif text-[clamp(2.25rem,5vw,4.25rem)] font-bold leading-[1.1] tracking-tight text-espresso">
              <span className="inline-block">Your documents.</span>{' '}
              <span className="block font-normal italic text-brass sm:inline-block">Your workplace.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-taupe sm:text-lg">
              Mobile oath commissioning and printing for individuals and families. Workplace health and safety consulting for Alberta employers.
            </p>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-bark sm:hidden">
              <Link href="/document-services" className="inline-flex min-h-11 items-center gap-1">Document services <ArrowRight size={15} /></Link>
              <Link href="/hse-consulting" className="inline-flex min-h-11 items-center gap-1">HSE consulting <ArrowRight size={15} /></Link>
            </div>
          </div>
          <div className="mt-5 grid gap-5 sm:mt-8 md:grid-cols-2">
            {[
              { href: '/document-services', service: documentService, title: documentService?.displayName, audience: 'Individuals & families',
                image: IMAGES.documentHero, price: formatCadFromCents(documentService?.startingPriceCadCents) || 'Quoted on enquiry',
                detail: documentService?.description,
                action: 'Explore document services' },
              { href: '/hse-consulting', service: hseService, title: hseService?.displayName, audience: 'Employers & contractors',
                image: IMAGES.hseHero, price: formatCadFromCents(hseService?.startingPriceCadCents) || 'Quoted on enquiry',
                detail: hseService?.description,
                action: 'Explore HSE consulting' },
            ].filter(practice => practice.service).map((practice) => (
              <Link key={practice.href} href={practice.href} className="group flex min-w-0 flex-col overflow-hidden rounded-3xl border border-hairline bg-cream shadow-editorial transition hover:border-gold focus-visible:outline-2 focus-visible:outline-brass">
                <div className="relative aspect-[2/1] overflow-hidden bg-espresso">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={practice.image} alt="" className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]" />
                  <span className="absolute bottom-4 left-4 rounded-full bg-cream px-3 py-1 text-xs font-semibold text-bark">{practice.price}</span>
                </div>
                <div className="flex flex-1 flex-col items-start p-5 sm:p-7">
                  <p className="text-xs font-semibold uppercase tracking-wider text-brass">{practice.audience}</p>
                  <h2 className="mt-2 font-serif text-2xl font-bold leading-tight sm:text-3xl">{practice.title}</h2>
                  <p className="mb-5 mt-3 text-sm leading-relaxed text-taupe">{practice.detail}</p>
                  <span className="mt-auto inline-flex items-center gap-2 border-t border-hairline pt-4 text-sm font-semibold text-bark">
                    {practice.action}<ArrowRight className="h-4 w-4 text-brass" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* 4-COLUMN EDITORIAL TRUST BAR (Matches reference image 1) */}
          <div className="editorial-card mt-10 grid gap-6 rounded-3xl p-6 sm:grid-cols-2 sm:p-8 lg:grid-cols-4">
            <div className="flex items-start gap-3.5">
              <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-brass" />
              <div>
                <p className="font-serif text-2xl font-bold text-brass">
                  {oathStartingPrice || 'Transparent'}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-espresso">
                  {oathStartingPrice ? `Commissioning from ${oathStartingPrice}` : 'Upfront Fee Quote'}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-taupe">
                  Clear baseline fee agreed before your appointment is confirmed.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <MapPin className="mt-1 h-5 w-5 shrink-0 text-brass" />
              <div>
                <p className="font-serif text-2xl font-bold text-brass">Mobile</p>
                <p className="mt-0.5 text-sm font-semibold text-espresso">Direct Mobile Service</p>
                <p className="mt-1 text-xs leading-relaxed text-taupe">
                  Greater Edmonton, Downtown, Windermere, Leduc &amp; Sherwood Park.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <Clock className="mt-1 h-5 w-5 shrink-0 text-brass" />
              <div>
                <p className="font-serif text-2xl font-bold text-brass">7 Days</p>
                <p className="mt-0.5 text-sm font-semibold text-espresso">Evenings &amp; Weekends</p>
                <p className="mt-1 text-xs leading-relaxed text-taupe">
                  Flexible appointments by arrangement around your workday or site shift.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <UserCheck className="mt-1 h-5 w-5 shrink-0 text-brass" />
              <div>
                <p className="font-serif text-2xl font-bold text-brass">1-on-1</p>
                <p className="mt-0.5 text-sm font-semibold text-espresso">Personal Attention</p>
                <p className="mt-1 text-xs leading-relaxed text-taupe">
                  Direct access to your Commissioner for Oaths &amp; HSE advisor from the start.
                </p>
              </div>
            </div>
          </div>

          {/* Quick direct contact row */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3 text-sm">
            <a
              href={`tel:${phoneDigits}`}
              className="inline-flex items-center gap-2 rounded-full border border-hairline bg-cream px-5 py-2.5 font-semibold text-espresso shadow-sm transition hover:border-gold"
            >
              <Phone className="h-4 w-4 text-brass" />
              Call {settings.contactPhone}
            </a>
            <a
              href={`mailto:${settings.contactEmail}`}
              className="inline-flex items-center gap-2 rounded-full border border-hairline bg-cream px-5 py-2.5 font-semibold text-espresso shadow-sm transition hover:border-gold"
            >
              <Mail className="h-4 w-4 text-brass" />
              {settings.contactEmail}
            </a>
          </div>
        </section>

        {/* GREATER EDMONTON DARK ESPRESSO COVERAGE SECTION */}
        <CoverageSection oathStartingPriceCents={oathService?.startingPriceCadCents ?? null} />
        <ClientReviews googleUrl={settings.socialLinks.google} />

        {/* GUIDANCE & BOUNDARIES FAQ ACCORDION */}
        <FaqAccordion settings={settings} />
      </main>

      <Footer settings={settings} />
    </>
  );
}
