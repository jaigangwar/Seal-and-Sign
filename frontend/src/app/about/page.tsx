import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  BookOpenCheck,
  BriefcaseBusiness,
  GraduationCap,
  HeartHandshake,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { fetchSiteSettings } from '@/lib/api';

export const metadata: Metadata = {
  title: 'About Prashant Sharma | Seal & Sign Edmonton',
  description:
    'Meet Prashant Sharma, CRSP®, NCSO® and construction safety professional serving Greater Edmonton. Explore his credentials, training, project experience and community work.',
};

const credentials = [
  { title: 'Canadian Registered Safety Professional (CRSP®)', issuer: 'Board of Canadian Registered Safety Professionals', year: '2019' },
  { title: 'Certified Health and Safety Auditor', issuer: 'Energy Safety Canada', year: '2019' },
  { title: 'National Construction Safety Officer (NCSO®)', issuer: 'Alberta Construction Safety Association' },
  { title: 'C.S.S.', issuer: 'BC Construction Safety Alliance', year: '2015' },
  { title: 'Incident Command System 100', issuer: 'Government of Alberta', year: '2015' },
];

const training = [
  'Auditors Training Program', 'CSTS 2020', 'Confined Space', 'Fall Protection', 'H2S Alive',
  'Hazard Management', 'Ground Disturbance Level II', 'Mine Supervisor Education Program',
  'Leadership in Safety Excellence', 'Basic Emergency Management', 'Standard First Aid & CPR',
  'WHMIS Train the Trainer', 'Common Safety Orientation', 'Peer Auditor',
];

const projects = [
  { name: 'Husky to Federated Co-operatives branding conversion', detail: 'Safety coordination across 51 retail locations in Western Canada.' },
  { name: 'Cenovus Travel Center upgrades', detail: 'Site safety support for interior, asphalt and ground-disturbance work.' },
  { name: 'Major energy and construction projects', detail: 'Project experience includes Syncrude, CNRL Coker Turnaround, Suncor Fort Hills and Nexen Long Lake.' },
];

const community = [
  { name: 'NAIT', role: 'Mentor to Occupational Health and Safety students' },
  { name: 'Alberta Construction Safety Association', role: 'Edmonton Regional Safety Committee member' },
  { name: 'Ontario Petroleum Contractors Association', role: 'POST Advisory Committee member' },
  { name: 'Edmonton Region Immigrant Employment Council', role: 'Volunteer supporting internationally trained safety professionals' },
  { name: 'Sanatan Seva Mission', role: 'Volunteer director supporting community meal programs' },
];

const reviews = [
  { quote: 'Prompt and excellent service provided by Prashant. Was very satisfied with the service. Would definitely recommend.', name: 'Assis Martyris', age: '4 days ago' },
  { quote: 'Excellent customer service! Prashant is very friendly and helpful. Highly recommend!', name: 'Shyana Dhall', age: '6 days ago' },
  { quote: 'So quick and he came to our house! Prashant was able to get our affidavit completed within an hour of me messaging him.', name: 'A L (Local Guide)', age: '5 weeks ago' },
  { quote: 'Needed help on Saturday to witness signing of mom’s will, came to our place in 15 minutes after phone call. Professional job for great price.', name: 'David Koch', age: '6 weeks ago' },
  { quote: 'Amazing service. I got both a declaration and an affidavit done quickly and professionally. Pricing was very reasonable.', name: 'Manjot Brar (Local Guide)', age: '11 weeks ago' },
  { quote: 'Prashant is very professional, efficient, and very accommodating. He agreed to meet up with me at 6:30am on short notice. Highly recommended!', name: 'Anh Pham', age: '31 weeks ago' },
];

export default async function AboutPage() {
  const settings = await fetchSiteSettings();

  return (
    <>
      <Navbar settings={settings} />
      <main className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-stone">
          <Link href="/" className="hover:text-espresso">Home</Link><span aria-hidden="true">/</span>
          <span className="font-semibold text-espresso">About Us</span>
        </nav>

        <section className="editorial-card mt-6 overflow-hidden rounded-[2rem]">
          <div className="grid lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.8fr)]">
            <div className="p-6 sm:p-10 lg:p-12">
              <span className="inline-flex items-center gap-2 rounded-full border border-hairline bg-cream px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-brass">
                <ShieldCheck className="h-3.5 w-3.5" /> Greater Edmonton • Alberta
              </span>
              <h1 className="mt-5 max-w-2xl font-serif text-4xl font-bold leading-tight tracking-tight text-espresso sm:text-5xl">
                Practical safety experience. Personal service.
              </h1>
              <p className="mt-5 text-base leading-relaxed text-taupe sm:text-lg">
                Seal &amp; Sign is led by <strong className="text-espresso">Prashant Sharma</strong>, a construction and workplace health and safety professional based in the Greater Edmonton area. His background spans major industrial and construction projects, safety auditing, field work and community mentorship.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-taupe">
                Through Seal &amp; Sign, Prashant brings that practical, people-focused approach to workplace HSE support, alongside convenient Commissioner for Oaths and document services for individuals and families.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {['CRSP®', 'NCSO®', 'Construction Safety', 'Greater Edmonton'].map((tag) => (
                  <span key={tag} className="rounded-full border border-hairline bg-ivory px-3.5 py-1.5 text-xs font-semibold text-bark">{tag}</span>
                ))}
              </div>
              <Link href="/hse-consulting" className="mt-7 inline-flex items-center gap-2 rounded-full bg-espresso px-5 py-3 text-sm font-semibold text-ivory transition hover:bg-bark">
                Explore HSE consulting <ArrowRight className="h-4 w-4" />
              </Link>
              <a href="https://www.linkedin.com/in/prashant-sharma-crsp-ncso-css/" target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brass underline decoration-gold/50 underline-offset-4 hover:text-espresso">
                View Prashant&apos;s LinkedIn profile <ArrowRight className="h-4 w-4" />
              </a>
            </div>
            <div className="flex flex-col justify-between border-t border-hairline bg-linen/60 p-6 sm:p-8 lg:border-l lg:border-t-0">
              <div>
                <GraduationCap className="h-7 w-7 text-brass" />
                <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-brass">Education</p>
                <h2 className="mt-2 font-serif text-2xl font-bold text-espresso">Toronto Metropolitan University</h2>
                <p className="mt-2 text-sm leading-relaxed text-taupe">Listed on Prashant’s profile under its former name, Ryerson University. Program details are not specified.</p>
              </div>
              <div className="mt-8 rounded-2xl border border-hairline bg-ivory/80 p-5">
                <p className="font-serif text-lg font-bold text-espresso">A field-informed perspective</p>
                <p className="mt-2 text-sm leading-relaxed text-taupe">From hazard assessments and site inspections to worker training and safety systems, the focus is on guidance that makes sense on the job.</p>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="credentials-heading" className="mt-14">
          <div className="max-w-3xl">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brass">Credentials &amp; learning</span>
            <h2 id="credentials-heading" className="mt-2 font-serif text-3xl font-bold text-espresso sm:text-4xl">Professional qualifications.</h2>
            <p className="mt-3 text-sm leading-relaxed text-taupe">Selected designations, certificates and safety training listed on Prashant’s public professional profile.</p>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {credentials.map((item) => (
              <article key={item.title} className="editorial-card rounded-2xl p-5">
                <Award className="h-5 w-5 text-brass" />
                <h3 className="mt-4 font-serif text-lg font-bold leading-snug text-espresso">{item.title}</h3>
                <p className="mt-1.5 text-sm text-taupe">{item.issuer}</p>
                {item.year && <p className="mt-3 text-xs font-semibold text-brass">Issued {item.year}</p>}
              </article>
            ))}
          </div>
          <div className="editorial-card mt-4 rounded-2xl p-5 sm:p-6">
            <div className="flex items-center gap-2"><BookOpenCheck className="h-5 w-5 text-brass" /><h3 className="font-serif text-xl font-bold text-espresso">Additional courses &amp; training</h3></div>
            <ul className="mt-4 flex flex-wrap gap-2">
              {training.map((item) => <li key={item} className="rounded-full border border-hairline bg-cream px-3.5 py-2 text-xs font-medium text-bark">{item}</li>)}
            </ul>
          </div>
        </section>

        <section aria-labelledby="experience-heading" className="mt-14 grid gap-8 lg:grid-cols-2">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brass">Selected work</span>
            <h2 id="experience-heading" className="mt-2 font-serif text-3xl font-bold text-espresso">Experience across active worksites.</h2>
            <div className="mt-6 space-y-3">
              {projects.map((item) => <article key={item.name} className="editorial-card rounded-2xl p-5"><div className="flex gap-3"><BriefcaseBusiness className="mt-0.5 h-5 w-5 shrink-0 text-brass" /><div><h3 className="font-semibold text-espresso">{item.name}</h3><p className="mt-1.5 text-sm leading-relaxed text-taupe">{item.detail}</p></div></div></article>)}
            </div>
          </div>
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brass">Community</span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-espresso">Sharing knowledge and giving back.</h2>
            <div className="mt-6 space-y-3">
              {community.map((item) => <article key={item.name} className="editorial-card rounded-2xl p-5"><div className="flex gap-3"><HeartHandshake className="mt-0.5 h-5 w-5 shrink-0 text-brass" /><div><h3 className="font-semibold text-espresso">{item.name}</h3><p className="mt-1 text-sm leading-relaxed text-taupe">{item.role}</p></div></div></article>)}
            </div>
          </div>
        </section>

        <section aria-labelledby="reviews-heading" className="mt-16 rounded-[2rem] border border-hairline bg-cream p-6 shadow-editorial sm:p-10">
          <div className="mx-auto max-w-3xl text-center">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brass">Client feedback</span>
            <h2 id="reviews-heading" className="mt-2 font-serif text-3xl font-bold text-espresso sm:text-4xl">What clients are saying</h2>
            <p className="mt-3 text-sm leading-relaxed text-taupe">A selection of kind words from Seal &amp; Sign clients.</p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {reviews.map((review) => (
              <figure key={review.name} className="flex h-full flex-col rounded-2xl border border-hairline bg-ivory p-5 sm:p-6">
                <div className="flex gap-1 text-gold" aria-label="5 out of 5 stars">{Array.from({ length: 5 }, (_, i) => <Star key={i} className="h-4 w-4 fill-current" aria-hidden="true" />)}</div>
                <blockquote className="mt-4 flex-1 text-sm italic leading-relaxed text-bark">“{review.quote}”</blockquote>
                <figcaption className="mt-5 border-t border-hairline pt-4">
                  <span className="block text-sm font-semibold text-espresso">{review.name}</span>
                  <span className="mt-1 block text-xs text-stone">{review.age}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="mt-8 flex flex-col items-center justify-center gap-2 border-t border-hairline pt-7 text-center sm:flex-row sm:gap-4">
            <span className="font-serif text-5xl font-bold text-brass">5.0</span>
            <div><div className="flex justify-center gap-0.5 text-gold" aria-label="5 out of 5 stars">{Array.from({ length: 5 }, (_, i) => <Star key={i} className="h-4 w-4 fill-current" aria-hidden="true" />)}</div><p className="mt-1 text-xs text-taupe">Based on 65+ Google reviews</p></div>
          </div>
        </section>
      </main>
      <Footer settings={settings} />
    </>
  );
}
