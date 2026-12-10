import { getPageContent } from '@/lib/pageContent';
import { EditableSections } from '@/components/EditableSections';
import { formatCadFromCents } from '@/lib/format';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ShieldCheck,
  Award,
  Briefcase,
  GraduationCap,
  HeartHandshake,
  ArrowDown,
  ChevronRight,
  Info,
  Check,
} from 'lucide-react';
import { fetchProfile, fetchServices, fetchSiteSettings } from '@/lib/api';
import type { ProfileSection } from '@/lib/defaults';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { StickyEnquiryForm } from '@/components/StickyEnquiryForm';
import { EnquiryFormLink } from '@/components/EnquiryFormLink';
import { ContactActions } from '@/components/ContactActions';
import { createPageMetadata } from '@/lib/siteMetadata';

export async function generateMetadata(): Promise<Metadata> {
  return createPageMetadata(
    'Workplace HSE Consulting & COR / SECOR Preparation in Edmonton',
    'Alberta workplace health, safety and environment consulting in Greater Edmonton. Safety program setup from scratch, Alberta OHS compliance, and COR / SECOR readiness.',
    '/hse-consulting',
  );
}

const SECTION_META: {
  key: ProfileSection;
  label: string;
  Icon: typeof GraduationCap;
}[] = [
  { key: 'certifications', label: 'Certifications & Designations', Icon: Award },
  { key: 'education', label: 'Education', Icon: GraduationCap },
  { key: 'projects', label: 'Relevant Projects', Icon: Briefcase },
  { key: 'volunteering', label: 'Volunteering, NAIT Mentorship & Guest Lectures', Icon: HeartHandshake },
];

export default async function HseConsultingPage() {
  const [settings, services, profile] = await Promise.all([
    fetchSiteSettings(),
    fetchServices(),
    fetchProfile(),
  ]);
  const content = getPageContent(settings);
  const hseService = services.find((s) => s.serviceType === 'hse');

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
          <span className="font-semibold text-espresso">HSE Consulting</span>
        </nav>

        {/* Mobile jump-to-form CTA */}
        <div className="mt-5 lg:hidden">
          <EnquiryFormLink
            href="#enquiry-form"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-espresso px-5 py-3 text-sm font-semibold text-ivory shadow-sm"
          >
            Jump to Employer Enquiry Form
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
                {content.hseImage && <img
                  src={content.hseImage}
                  alt="Workplace HSE consulting and safety program walkthrough in Greater Edmonton, Alberta"
                  className="h-full w-full object-cover"
                />}
                <div className="absolute inset-0 bg-gradient-to-t from-espresso/85 via-espresso/30 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6">
                  <span className="inline-flex rounded-full bg-cream/95 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.15em] text-espresso">
                    Discipline 02 • Employers &amp; Site Managers
                  </span>
                  <h1 className="mt-3 font-serif text-3xl font-bold leading-tight text-ivory sm:text-4xl">{content.hseTitle}</h1>
                </div>
              </div>

              <div className="p-6 sm:p-8">
                <p className="text-base leading-relaxed text-taupe">
                  {hseService?.description ||
                    'We partner with Greater Edmonton employers, contractors, and operational leaders to build practical Alberta OHS-compliant safety programs from scratch, tighten field compliance, and prepare organizations for COR or SECOR certification.'}
                </p>

                {hseService && <p className="mt-3 font-semibold">{hseService.startingPriceCadCents === null ? 'Quoted on enquiry' : 'From ' + formatCadFromCents(hseService.startingPriceCadCents)}</p>}
                {hseService?.documentExamples && <p className="mt-2 text-sm">{hseService.documentExamples}</p>}
                <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold text-bark">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-ivory px-3.5 py-1.5">
                    <Check className="h-3.5 w-3.5 text-brass" />
                    Safety Program Setup from Scratch
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-ivory px-3.5 py-1.5">
                    <Check className="h-3.5 w-3.5 text-brass" />
                    Alberta OHS Code Alignment
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-ivory px-3.5 py-1.5">
                    <Check className="h-3.5 w-3.5 text-brass" />
                    COR / SECOR Preparation
                  </span>
                </div>
              </div>
            </section>

            <EditableSections items={content.hseSections} />
            <ContactActions settings={settings} />

            {content.hseOfferings.length > 0 && <section aria-labelledby="hse-disciplines-heading">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brass">
                HSE Consulting Disciplines
              </span>
              <h2
                id="hse-disciplines-heading"
                className="mt-2 font-serif text-3xl font-bold text-espresso"
              >
                Practical safety systems built for real worksites.
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-taupe">
                Whether you are establishing your very first health and safety manual or closing
                compliance gaps ahead of a client pre-qualification, every deliverable is tailored
                to your workforce.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {content.hseOfferings.map((item, index) => (
                  <article key={index} className="editorial-card rounded-2xl p-5">
                    <div className="flex items-start gap-2.5">
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brass" />
                      <div>
                        <h3 className="font-serif text-lg font-bold text-espresso">{item.title}</h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-taupe">{item.body}</p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>}

            {/* COR vs SECOR Explainer Table (PRD Module 2.2) */}
            <section
              id="cor-secor"
              className="scroll-mt-24 rounded-3xl border border-gold/40 bg-espresso p-6 text-ivory sm:p-8"
            >
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
                Alberta Certificate of Recognition
              </span>
              <h2 className="mt-2 font-serif text-2xl font-bold text-ivory sm:text-3xl">
                COR vs. SECOR — What Alberta employers need to know.
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ivory/80">
                A Certificate of Recognition (COR) or Small Employer COR (SECOR) demonstrates that
                your health and safety management system meets Alberta&apos;s standards, issued
                jointly by a Certifying Partner and the Government of Alberta.
              </p>

              <div className="mt-5 overflow-x-auto rounded-2xl border border-ivory/15">
                <table className="w-full text-left text-xs max-sm:[&_td]:px-2 max-sm:[&_th]:px-2">
                  <thead className="bg-ivory/10 text-[11px] uppercase tracking-wider text-sand">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Criteria</th>
                      <th className="px-4 py-3 font-semibold">COR</th>
                      <th className="px-4 py-3 font-semibold">SECOR</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ivory/10 text-ivory/90">
                    <tr>
                      <td className="px-4 py-3 font-semibold text-ivory">Company Size</td>
                      <td className="px-4 py-3">ACSA accepts COR applications from employers with two or more employees.</td>
                      <td className="px-4 py-3">Up to 10 employees at any point in the past 12 months, counting everyone covered by the employer’s WCB account.</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-semibold text-ivory">Review / Audit Type</td>
                      <td className="px-4 py-3">External audit by a certified auditor</td>
                      <td className="px-4 py-3">Self-assessment reviewed by Certifying Partner</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-semibold text-ivory">Records to prepare</td>
                      <td className="px-4 py-3" colSpan={2}>ACSA asks employers in either program to put their safety system into practice and collect at least three months of records before the first audit or evaluation.</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3 text-sm font-semibold text-gold underline underline-offset-4">
                <a href="https://www.youracsa.ca/cor-secor/cor-process/">ACSA’s COR process</a>
                <a href="https://www.youracsa.ca/cor-secor/secor-process/">ACSA’s SECOR process</a>
                <a href="https://www.alberta.ca/find-employers-with-cor">Find an employer’s COR in the Alberta directory</a>
              </div>

{content.corCertificate && <a href={content.corCertificate} className="mt-5 inline-block font-semibold text-gold underline">View ACSA COR certificate</a>}
              <div className="mt-5 flex items-start gap-3 rounded-2xl border border-gold/40 bg-ivory/[0.06] p-4 text-xs leading-relaxed text-ivory/85">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <p>
                  <strong className="text-ivory">Audit Independence Compliance:</strong> Under
                  Alberta&apos;s COR program rules, a consultant who helps build an employer&apos;s
                  safety management system cannot perform that employer&apos;s external COR audit.
                  Our role is to build, implement, and prepare your system so you are ready for an
                  independent Certifying Partner audit.
                </p>
              </div>
            </section>

            {/* Dynamic Consultant Profile Section (PRD Module 2.3) */}
            <section aria-labelledby="profile-heading" className="editorial-card rounded-3xl p-6 sm:p-8">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brass">
                Consultant Background
              </span>
              <h2
                id="profile-heading"
                className="mt-2 font-serif text-2xl font-bold text-espresso sm:text-3xl"
              >
                Consultant credentials &amp; community leadership.
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-taupe">
                <Link href="/about" className="font-semibold text-bark underline underline-offset-4">Meet Prashant Sharma</Link> and explore his safety training, project experience and mentorship.
              </p>

              <div className="mt-6 space-y-6">
                {SECTION_META.map(({ key, label, Icon }) => {
                  const entries = profile[key] || [];
                  if (entries.length === 0) return null;
                  return (
                    <div key={key} className="border-t border-hairline pt-5 first:border-t-0 first:pt-0">
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4 text-brass" />
                        <h3 className="text-xs font-bold uppercase tracking-[0.15em] text-brass">
                          {label}
                        </h3>
                      </div>
                      <div className="mt-3 space-y-3">
                        {entries.map((entry) => (
                          <div
                            key={entry.id}
                            className="rounded-2xl border border-hairline bg-ivory/75 p-4"
                          >
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <h4 className="font-semibold text-espresso">{entry.title}</h4>
                              {entry.year && (
                                <span className="tabular-nums text-xs font-semibold text-brass">
                                  {entry.year}
                                </span>
                              )}
                            </div>
                            {entry.organisation && !entry.organisation.includes("Editable in Admin") && (
                              <p className="mt-0.5 text-xs font-medium text-stone">
                                {entry.organisation}
                              </p>
                            )}
                            {entry.summary && (
                              <p className="mt-2 text-xs leading-relaxed text-taupe">
                                {entry.summary}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* RIGHT STICKY / STATIC ENQUIRY FORM COLUMN */}
          <div className="min-w-0 ">
            <StickyEnquiryForm services={services} mode="hse" settings={settings} />
          </div>
        </div>
      </main>

      <Footer settings={settings} />
    </>
  );
}
