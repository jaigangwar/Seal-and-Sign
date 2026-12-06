import Link from 'next/link';

const reviews = [
  { name: 'Assis Martyris', age: '4 days ago', quote: 'Prompt and excellent service provided by Prashant. Was very satisfied with the service. Would definitely recommend.' },
  { name: 'Shyana Dhall', age: '6 days ago', quote: 'Excellent customer service! Prashant is very friendly and helpful. Highly recommend!' },
  { name: 'A L (Local Guide)', age: '5 weeks ago', quote: 'So quick and he came to our house! Prashant was able to get our affidavit completed within an hour of me messaging him.' },
  { name: 'David Koch', age: '6 weeks ago', quote: "Needed help on Saturday to witness signing of mom's will, came to our place in 15 minutes after phone call. Professional job for great price." },
  { name: 'Anh Pham', age: '31 weeks ago', quote: 'Prashant is very professional, efficient, and very accommodating. He agreed to meet up with me at 6:30am on short notice. Highly recommended!' },
];

export function ClientReviews({googleUrl}: {googleUrl: string | null}) {
  if (!googleUrl) return null;

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-12 sm:px-6 sm:py-16">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <h2 id="reviews-title" className="font-serif text-3xl font-bold sm:text-4xl">What Clients Are Saying</h2>

        </div>
        <a className="text-sm font-semibold underline" href={googleUrl} target="_blank" rel="noreferrer">Read reviews on Google</a>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {reviews.map(({ name, age, quote }) => (
          <figure key={name} className="editorial-card flex flex-col rounded-2xl p-5 sm:p-6">
            <span aria-label="5 out of 5 stars" className="tracking-widest text-brass">★★★★★</span>
            <blockquote className="my-4 flex-1 leading-relaxed text-bark">“{quote}”</blockquote>
            <figcaption className="border-t border-hairline pt-3 text-sm">
              <strong className="block">{name}</strong><span className="text-taupe">{age}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="mt-4 text-xs leading-relaxed text-taupe">
        These reviews describe client experiences with commissioning services. Seal &amp; Sign is a
        Commissioner for Oaths, not a Notary Public;{' '}
        <Link href="/document-services#commissioner-vs-notary" className="font-semibold underline">
          see what the service can and cannot do
        </Link>
        .
      </p>
      <p className="mt-4 text-xs text-taupe">Review ages are shown as supplied on December 5, 2026.</p>
    </section>
  );
}
