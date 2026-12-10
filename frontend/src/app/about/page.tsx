import { getPageContent } from '@/lib/pageContent';
import { EditableSections } from '@/components/EditableSections';
import { officeDirections } from '@/lib/pageContent';
import { ClientReviews } from '@/components/ClientReviews';
import type { Metadata } from 'next';
import Image from 'next/image';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { fetchProfile, fetchSiteSettings } from '@/lib/api';
import { ContactActions } from '@/components/ContactActions';
import { createPageMetadata } from '@/lib/siteMetadata';

export const metadata: Metadata = createPageMetadata(
  'About Prashant Sharma',
  'Meet Prashant Sharma, the owner of Seal & Sign in Greater Edmonton. Explore his safety credentials, field experience and community work.',
  '/about',
);

export default async function AboutPage() {
  const [settings, profile] = await Promise.all([fetchSiteSettings(), fetchProfile()]);
  const content = getPageContent(settings);
  return (
    <>
      <Navbar settings={settings} />
      <main id="main-content" tabIndex={-1} className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
        <section className="flex flex-col items-start gap-6 rounded-3xl border border-hairline bg-cream p-6 sm:flex-row sm:gap-8 sm:p-10">
          {content.portrait && <Image src={content.portrait} unoptimized priority alt={content.personName} width={180} height={180} className="h-auto w-32 shrink-0 rounded-2xl sm:w-[180px]" />}
          <div className="min-w-0 break-words">
            <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">{content.personName}</h1>
            <p className="mt-3 text-taupe">{content.personRole}</p>
            {(content.badge || content.personCredentials) && <div className="mt-5 flex flex-wrap items-center gap-4">
              {content.badge && <Image src={content.badge} unoptimized alt={content.badge === '/CRSP.png' ? 'Canadian Registered Safety Professional (CRSP) badge' : 'Professional designation badge'} width={88} height={88} className="h-auto w-[88px]" />}
              {content.personCredentials && <p className="font-semibold text-bark">{content.personCredentials}</p>}
            </div>}
            <p className="mt-5 max-w-prose leading-relaxed text-taupe">{content.biography}</p>
            {settings.socialLinks.linkedin && <a className="mt-5 inline-block font-semibold text-bark underline decoration-gold underline-offset-4" href={settings.socialLinks.linkedin}>View professional profile on LinkedIn</a>}
          </div>
        </section>

        <section aria-labelledby="office-title" className={`mt-10 grid items-center gap-6 ${content.officePhoto ? 'sm:grid-cols-2 sm:gap-10' : ''}`}>
          {content.officePhoto && <figure>
            <Image src={content.officePhoto} unoptimized width={960} height={720} sizes="(min-width: 1152px) 540px, (min-width: 640px) 48vw, 100vw"
              alt="Desk, printer and visitor chair in the Seal & Sign home office" className="h-auto w-full rounded-2xl" />
            {content.officePhoto === "/edmonton-home-office.jpg" && <figcaption className="mt-2 text-xs text-taupe">
              Photo from the <a className="underline underline-offset-2" href="https://www.yelp.ca/biz_photos/seal-and-sign-oath-services-edmonton-2?select=oe6wWolkTSWXjfmxsZnkWQ">Seal &amp; Sign business listing</a>.
            </figcaption>}
          </figure>}
          <div>
            <h2 id="office-title" className="font-serif text-3xl font-bold">Edmonton home office</h2>
            <address className="mt-3 not-italic text-taupe">{content.officeAddress}</address>
            <a href={officeDirections(content.officeAddress)} className="mt-2 inline-block text-sm font-semibold text-bark underline decoration-gold underline-offset-4">Get directions</a>
            <p className="mt-5 leading-relaxed text-taupe">{content.officeHours}</p>
            <ContactActions settings={settings} />
          </div>
        </section>

        <div className="mt-10"><EditableSections items={content.aboutSections} /></div>
        <div className="mt-8"><EditableSections items={Object.values(profile).flat().map(item => ({ title: item.title, body: [item.organisation, item.year, item.summary].filter(Boolean).join(" · ") }))} /></div>
        <ClientReviews kind="linkedin" items={content.recommendations} sourceUrl={settings.socialLinks.linkedin} />
      </main>
      <Footer settings={settings} />
    </>
  );
}
