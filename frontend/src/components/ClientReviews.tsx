'use client';

import { useState } from 'react';
import type { Feedback } from '@/lib/pageContent';

const googleCategories = [['all', 'All reviews'], ['mobile', 'Mobile visits'], ['evening-urgent', 'Evening and urgent'], ['documents', 'Documents']];
const linkedInCategories = [['all', 'All recommendations'], ['clients', 'Clients'], ['leaders', 'Safety leaders'], ['mentorship', 'Mentorship']];

export function ClientReviews({ kind, items, sourceUrl }: { kind: 'google' | 'linkedin'; items: Feedback[]; sourceUrl: string | null }) {
  const [category, setCategory] = useState('all');
  const [expanded, setExpanded] = useState(false);
  const google = kind === 'google';
  if (!items.length) return null;
  const filtered = category === 'all' ? items : items.filter(item => item.category === category);
  const shown = category === 'all' && !expanded ? filtered.slice(0, 6) : filtered;
  return (
    <section id={google ? 'reviews' : 'prashant-recommendations'} className="mx-auto max-w-7xl scroll-mt-24 px-4 py-12 sm:px-6">
      <h2 className="font-serif text-3xl font-bold sm:text-4xl">{google ? 'What clients say about Seal & Sign' : 'What clients and colleagues say about Prashant'}</h2>
      <div className="my-5 flex flex-wrap items-center gap-2" aria-label={google ? 'Filter Google reviews' : 'Filter LinkedIn recommendations'} role="group">
        {(google ? googleCategories : linkedInCategories).map(([value, label]) => (
          <button key={value} type="button" aria-pressed={category === value} onClick={() => { setCategory(value); setExpanded(false); }}
            className={`min-h-11 rounded-full border px-4 py-2 text-sm font-semibold ${category === value ? 'border-espresso bg-espresso text-ivory' : 'border-hairline bg-cream text-bark'}`}>{label}</button>
        ))}
      </div>
      <p className="mb-4 text-sm" aria-live="polite">Showing {shown.length} of {filtered.length} {google ? 'Google reviews' : 'LinkedIn recommendations'}</p>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((item, index) => (
          <figure key={index} className="editorial-card flex min-w-0 flex-col break-words rounded-2xl p-5 sm:p-6">
            {google && <span aria-label="5 out of 5 stars" className="text-amber-700">★★★★★</span>}
            <blockquote className="my-4 flex-1 text-sm leading-relaxed">“{item.quote}”</blockquote>
            <figcaption className="border-t border-slate-400/40 pt-3 text-sm"><strong>{item.author}</strong>
              {'role' in item && typeof item.role === 'string' && <span className="block">{item.role}</span>}
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-5 text-sm font-bold">
        {category === 'all' && items.length > 6 && <button type="button" className="rounded-full bg-espresso px-5 py-3 text-ivory" aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}>{expanded ? 'Show fewer' : `Show all ${items.length}`}</button>}
        {sourceUrl && <a href={sourceUrl} className="underline underline-offset-4">{google ? 'View Google Business Profile' : 'View Prashant on LinkedIn'}</a>}
      </div>
    </section>
  );
}
