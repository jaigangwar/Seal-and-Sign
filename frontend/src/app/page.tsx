import Link from 'next/link';
import { ArrowRight, Check, Phone, Mail, ShieldCheck, Clock, MapPin, UserCheck } from 'lucide-react';
import { fetchServices, fetchSiteSettings } from '@/lib/api';
import { IMAGES } from '@/lib/defaults';
import { cleanPhoneHref, formatCadFromCents } from '@/lib/format';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CoverageSection } from '@/components/CoverageSection';
import { FaqAccordion } from '@/components/FaqAccordion';

export default async function HomePage() {
  const [settings, services] = await Promise.all([fetchSiteSettings(), fetchServices()]);
  const oathService = services.find((s) => s.serviceType === 'oath');
  const oathStartingPrice = formatCadFromCents(oathService?.startingPriceCadCents ?? 2500);
  const phoneDigits = cleanPhoneHref(settings.contactPhone);

  return (
    <>
      <Navbar settings={settings} />

      <main>
        {/* HERO + TWO PROMINENT HIGH-RES SERVICE ENTRY PANELS RIGHT BELOW NAVBAR */}
        <section className="mx-auto max-w-7xl px-4 pb-8 pt-10 sm:px-6 sm:pt-14">
          {/* Compact Editorial Header */}
          <div className="mx-auto max-w-4xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-hairline bg-cream px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-brass shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              Edmonton • Alberta • Mobile &amp; By Arrangement
            </span>

            <h1 className="mt-5 font-serif text-4xl font-bold leading-[1.06] tracking-tight text-espresso sm:text-6xl">
              “Your documents.{' '}
              <span className="font-normal italic text-brass">Your workplace.”</span>
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-taupe sm:text-lg">
              Two dedicated practices under one Greater Edmonton roof —{' '}
              <strong className="font-semibold text-espresso">
                Alberta Oath Commissioning &amp; Printing
              </strong>{' '}
              for individuals and families, and{' '}
              <strong className="font-semibold text-espresso">Workplace HSE Consulting</strong> for
              employers. Choose your service below.
            </p>
          </div>

          {/* TWO LARGE, HIGH-QUALITY CLICKABLE SERVICE PANELS */}
          <div className="mt-10 grid gap-7 lg:grid-cols-2">
            {/* PANEL 01: DOCUMENT SERVICES */}
            <Link
              href="/document-services"
              className="group relative flex flex-col overflow-hidden rounded-[2rem] border border-hairline bg-cream shadow-editorial transition duration-300 hover:-translate-y-1 hover:border-gold/70 hover:shadow-elevated"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-espresso">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={IMAGES.documentHero}
                  alt="Commissioner for Oaths reviewing and signing formal legal affidavits at a desk in Edmonton"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-espresso/85 via-espresso/30 to-transparent" />

                {/* Top tags */}
                <div className="absolute left-5 right-5 top-5 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-cream/95 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.15em] text-espresso shadow-sm">
                    Discipline 01
                  </span>
                  {oathStartingPrice && (
                    <span className="rounded-full bg-espresso/90 px-3.5 py-1 text-xs font-semibold text-ivory backdrop-blur-sm">
                      From {oathStartingPrice}
                    </span>
                  )}
                </div>

                {/* Image bottom overlay title */}
                <div className="absolute bottom-5 left-6 right-6">
                  <p className="font-serif text-2xl font-bold italic text-ivory sm:text-3xl">
                    “Your documents.”
                  </p>
                  <p className="mt-1 text-xs font-medium uppercase tracking-[0.14em] text-gold">
                    Oath Commissioning • Affidavits • Document Printing
                  </p>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-espresso sm:text-3xl">
                    Oath &amp; Document Services
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-taupe">
                    Formal commissioning for affidavits, statutory declarations, travel consent
                    letters, legal name changes, insurance forms, and clean document printing—with
                    direct mobile visits across Greater Edmonton.
                  </p>

                  <ul className="mt-5 grid grid-cols-1 gap-2 text-xs font-medium text-bark sm:grid-cols-2">
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 shrink-0 text-brass" />
                      Affidavits &amp; Statutory Declarations
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 shrink-0 text-brass" />
                      Travel Consent &amp; Name Change
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 shrink-0 text-brass" />
                      Printing + Commissioning Option
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 shrink-0 text-brass" />
                      Mobile Evening &amp; Weekend Visits
                    </li>
                  </ul>
                </div>

                <div className="mt-7 flex items-center justify-between border-t border-hairline pt-5">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-stone">
                    Individuals &amp; Families
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full bg-espresso px-5 py-2.5 text-sm font-semibold text-ivory transition group-hover:bg-brass">
                    Explore Document Services
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </Link>

            {/* PANEL 02: HSE CONSULTING */}
            <Link
              href="/hse-consulting"
              className="group relative flex flex-col overflow-hidden rounded-[2rem] border border-hairline bg-cream shadow-editorial transition duration-300 hover:-translate-y-1 hover:border-gold/70 hover:shadow-elevated"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-espresso">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={IMAGES.hseHero}
                  alt="Workplace Health, Safety and Environment consultant conducting an Alberta jobsite safety walkthrough"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-espresso/85 via-espresso/30 to-transparent" />

                {/* Top tags */}
                <div className="absolute left-5 right-5 top-5 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-cream/95 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.15em] text-espresso shadow-sm">
                    Discipline 02
                  </span>
                  <span className="rounded-full bg-brass/95 px-3.5 py-1 text-xs font-semibold text-ivory shadow-sm">
                    Quoted on Enquiry
                  </span>
                </div>

                {/* Image bottom overlay title */}
                <div className="absolute bottom-5 left-6 right-6">
                  <p className="font-serif text-2xl font-bold italic text-ivory sm:text-3xl">
                    “Your workplace.”
                  </p>
                  <p className="mt-1 text-xs font-medium uppercase tracking-[0.14em] text-gold">
                    HSE Consulting • Safety Programs • COR / SECOR Readiness
                  </p>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-espresso sm:text-3xl">
                    Workplace HSE Consulting
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-taupe">
                    Hands-on Alberta OHS guidance for employers, contractors, and site leaders—from
                    building your Safety Management System from scratch to preparing for COR or
                    SECOR certification.
                  </p>

                  <ul className="mt-5 grid grid-cols-1 gap-2 text-xs font-medium text-bark sm:grid-cols-2">
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 shrink-0 text-brass" />
                      Safety Program Setup from Scratch
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 shrink-0 text-brass" />
                      COR &amp; SECOR Preparation
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 shrink-0 text-brass" />
                      Alberta OHS Audits &amp; Inspections
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 shrink-0 text-brass" />
                      WCB Claims &amp; Return-to-Work
                    </li>
                  </ul>
                </div>

                <div className="mt-7 flex items-center justify-between border-t border-hairline pt-5">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-stone">
                    Employers &amp; Site Leaders
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full bg-espresso px-5 py-2.5 text-sm font-semibold text-ivory transition group-hover:bg-brass">
                    Explore HSE Consulting
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </Link>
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
        <CoverageSection oathStartingPriceCents={oathService?.startingPriceCadCents ?? 2500} />

        {/* GUIDANCE & BOUNDARIES FAQ ACCORDION */}
        <FaqAccordion settings={settings} />
      </main>

      <Footer settings={settings} />
    </>
  );
}
