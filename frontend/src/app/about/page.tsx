import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { fetchSiteSettings } from '@/lib/api';

export const metadata: Metadata = {
  title: 'About Us | Prashant Sharma',
  description: 'Meet Prashant Sharma, the owner of Seal & Sign in Greater Edmonton. Explore his safety credentials, field experience and community work.',
};

const credentials = [
  ['Canadian Registered Safety Professional (CRSP)', 'Board of Canadian Registered Safety Professionals', 'March 2019'],
  ['National Construction Safety Officer (NCSO)', 'Alberta Construction Safety Association'],
  ['Construction Safety Specialist (CSS)', 'BC Construction Safety Alliance', 'May 2015'],
  ['Certified Health and Safety Auditor', 'Energy Safety Canada', 'November 2019'],
  ['Incident Command System 100', 'Government of Alberta', 'July 2015'],
  ['COVID-19 coursework', 'World Health Organization', 'April 2020'],
  ['Common Safety Orientation', 'Energy Safety Canada'],
  ['Confined Space Entry and Monitor', 'Energy Safety Canada'],
  ['Ground Disturbance Level II – Alberta', 'Alberta Construction Safety Association'],
  ['Mine Supervisor Education Program', 'Alberta Mine Safety Association'],
];

const courses = [
  ['Field safety', 'CSTS 2020, confined space, fall protection, H2S Alive, back injury prevention, hazard management, NORMS and Oil Sand Safety Association training.'],
  ['Leadership and instruction', 'Leadership in Safety Excellence, Basic Instructional Technique, WHMIS Train the Trainer, Syncrude LPS Leadership Training and Leadership Loss Prevention Self-Assessment.'],
  ['Auditing and administration', 'Auditors Training Program, Peer Auditor, construction safety administration, I-CAB, Legislation Awareness, Prime Contractor and Principles of Health and Safety.'],
  ['Emergency response and service', 'Basic Emergency Management, Incident Command System 100, Standard First Aid and CPR, and ProServe.'],
];

export default async function AboutPage() {
  const settings = await fetchSiteSettings();
  return (
    <>
      <Navbar settings={settings} />
      <main id="main-content" tabIndex={-1} className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
        <section className="grid overflow-hidden rounded-3xl border border-hairline bg-cream md:grid-cols-[3fr_2fr]">
          <div className="p-6 sm:p-10">
            <p className="text-sm font-semibold text-brass">About Us</p>
            <h1 className="mt-3 font-serif text-4xl font-bold tracking-tight sm:text-6xl">Prashant Sharma</h1>
            <p className="mt-3 font-medium text-bark">Owner, Seal &amp; Sign · Greater Edmonton, Alberta</p>
            <p className="mt-5 max-w-prose leading-relaxed text-taupe">
              Prashant works with individuals and families who need documents commissioned or printed, and with employers who need help managing workplace safety. His safety experience covers petroleum retail sites, industrial turnarounds and construction projects across Western Canada.
            </p>
            <a className="mt-5 inline-block font-semibold text-bark underline decoration-gold underline-offset-4" href="https://www.linkedin.com/in/prashant-sharma-crsp-ncso-css/">Prashant’s professional profile on LinkedIn</a>
          </div>
          <div className="bg-espresso p-6 text-ivory sm:p-10">
            <h2 className="font-serif text-2xl font-bold">Field experience</h2>
            <ul className="mt-4 list-disc space-y-3 pl-5 leading-relaxed">
              <li>Safety coordination during the conversion of 51 Husky retail locations to Federated Co-operatives branding.</li>
              <li>Site safety support during Cenovus Travel Centre upgrades.</li>
              <li>Industrial turnaround work at Yara Belle Plaine.</li>
            </ul>
          </div>
        </section>

        <section className="mt-12">
          <h2 className="font-serif text-3xl font-bold">Designations, certificates and training</h2>
          <p className="mt-2 text-taupe">Prashant lists the following on his professional profile. Dates indicate when a credential was issued.</p>
          <dl className="mt-5 grid gap-x-8 sm:grid-cols-2">
            {credentials.map(([name, issuer, issued]) => (
              <div key={name} className="border-t border-hairline py-4">
                <dt className="font-semibold text-espresso">{name}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-taupe">{issuer}{issued && ` · ${issued}`}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-10 rounded-3xl border border-hairline bg-cream p-6 sm:p-8">
          <h2 className="font-serif text-3xl font-bold">Education and courses</h2>
          <p className="mt-3 text-taupe">Prashant’s education includes studies at Ryerson University, now Toronto Metropolitan University. His professional coursework spans the following areas.</p>
          <dl className="mt-5 grid gap-6 sm:grid-cols-2">
            {courses.map(([area, training]) => (
              <div key={area}><dt className="font-semibold">{area}</dt><dd className="mt-1 leading-relaxed text-taupe">{training}</dd></div>
            ))}
          </dl>
        </section>

        <section className="mt-12 max-w-3xl">
          <h2 className="font-serif text-3xl font-bold">Mentorship and community work</h2>
          <p className="mt-3 leading-relaxed text-taupe">Prashant has mentored occupational health and safety students at NAIT and internationally trained professionals through the Edmonton Region Immigrant Employment Council.</p>
          <p className="mt-3 leading-relaxed text-taupe">His committee work includes the Alberta Construction Safety Association’s Edmonton Regional Safety Committee and the Ontario Petroleum Contractors Association’s POST Advisory Committee. He has also supported community meal distribution with Sanatan Seva Mission.</p>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 font-semibold text-bark underline decoration-gold underline-offset-4">
            <Link href="/document-services">Document services</Link><Link href="/hse-consulting">Workplace HSE consulting</Link>
            {settings.socialLinks.google && <Link href="/#reviews">Read client reviews</Link>}
          </div>
        </section>
      </main>
      <Footer settings={settings} />
    </>
  );
}
