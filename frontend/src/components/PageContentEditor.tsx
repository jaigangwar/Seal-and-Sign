'use client';

import { contentFields, getPageContent, sectionKeys, type Feedback, type PageContent } from '@/lib/pageContent';
import type { SiteSettings } from '@/lib/defaults';

const fields: Record<keyof typeof contentFields, string> = {
  homeTitle: 'Home heading', homeIntro: 'Home introduction', documentTitle: 'Document landing page heading',
  hseTitle: 'HSE landing page heading', personName: 'Consultant name', personCredentials: 'Credentials',
  personRole: 'Professional title', biography: 'Biography', officeAddress: 'Office address',
  officeHours: 'Appointment hours and instructions', logo: 'Logo image', portrait: 'Portrait image',
  badge: 'Credential badge image', officePhoto: 'Office image', coveragePhoto: 'Coverage image',
  documentImage: 'Document service image', hseImage: 'HSE service image', corCertificate: 'ACSA COR certificate link',
  bookingUrl: 'Calendly booking link',
};
const groupTitles = ['Home content cards', 'Document service content cards', 'HSE content cards', 'HSE consulting offerings', 'About content cards', 'Frequently asked questions'];
const input = 'mt-1 block w-full min-w-0 rounded-xl border border-hairline px-3 py-2';
const action = 'min-h-11 rounded-xl border border-hairline bg-ivory px-3 font-semibold';
const reviewCategories = { documents: 'Documents', mobile: 'Mobile visits', 'evening-urgent': 'Evening and urgent' };
const recommendationCategories = { clients: 'Clients', leaders: 'Safety leaders', mentorship: 'Mentorship' };

export function PageContentEditor({ settings, onChange }: { settings: SiteSettings; onChange: (patch: PageContent) => void }) {
  const content = getPageContent(settings);
  const set = (patch: PageContent) => onChange({ ...settings.pageContent, ...patch });
  return (
    <div className="mt-6 space-y-3">
      <h3 className="font-serif text-xl font-bold">Public page content</h3>
      <p className="text-sm text-taupe">Edit the sections below and select Save Website Settings to publish them. Use a local asset path or HTTPS link for media. Clear an image or link to hide it.</p>
      <details className="rounded-xl border border-hairline p-4">
        <summary className="cursor-pointer font-semibold">Headings, profile, images and booking</summary>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {(Object.keys(fields) as (keyof typeof fields)[]).map(key => (
            <label key={key} className="text-sm font-medium">{fields[key]}
              {key === 'biography' || key === 'homeIntro'
                ? <textarea className={input} rows={4} value={content[key] ?? ''} onChange={e => set({ [key]: e.target.value })} />
                : <input className={input} value={content[key] ?? ''} onChange={e => set({ [key]: e.target.value || (key === 'bookingUrl' ? null : '') })} />}
            </label>
          ))}
        </div>
      </details>
      {sectionKeys.map((key, group) => (
        <details key={key} className="rounded-xl border border-hairline p-4">
          <summary className="cursor-pointer font-semibold">{groupTitles[group]} ({content[key].length})</summary>
          {content[key].map((item, index) => (
            <div key={index} className="mt-4 space-y-2 rounded-xl border border-hairline p-3">
              <label className="block text-sm">Heading<input className={input} value={item.title} onChange={e => set({ [key]: content[key].map((entry, i) => i === index ? { ...entry, title: e.target.value } : entry) })} /></label>
              <label className="block text-sm">Text<textarea className={input} rows={3} value={item.body} onChange={e => set({ [key]: content[key].map((entry, i) => i === index ? { ...entry, body: e.target.value } : entry) })} /></label>
              <button className={action} type="button" onClick={() => set({ [key]: content[key].filter((_, i) => i !== index) })}>Remove item</button>
            </div>
          ))}
          <button className={`mt-3 ${action}`} type="button" onClick={() => set({ [key]: [...content[key], { title: '', body: '' }] })}>Add item</button>
        </details>
      ))}
      {(['reviews', 'recommendations'] as const).map(key => {
        const categories = key === 'reviews' ? reviewCategories : recommendationCategories;
        const update = (index: number, patch: Partial<Feedback>) => set({ [key]: content[key].map((item, i) => i === index ? { ...item, ...patch } : item) });
        return (
          <details key={key} className="rounded-xl border border-hairline p-4">
            <summary className="cursor-pointer font-semibold">{key === 'reviews' ? 'Google reviews' : 'LinkedIn recommendations'} ({content[key].length})</summary>
            {content[key].map((item, index) => (
              <div key={index} className="mt-4 space-y-2 rounded-xl border border-hairline p-3">
                <label className="block text-sm">Author<input className={input} value={item.author} onChange={e => update(index, { author: e.target.value })} /></label>
                {key === 'recommendations' && <label className="block text-sm">Role<input className={input} value={item.role ?? ''} onChange={e => update(index, { role: e.target.value })} /></label>}
                <label className="block text-sm">Quote<textarea className={input} rows={3} value={item.quote} onChange={e => update(index, { quote: e.target.value })} /></label>
                <label className="block text-sm">Category<select className={input} value={item.category} onChange={e => update(index, { category: e.target.value })}>
                  {Object.entries(categories).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select></label>
                <button className={action} type="button" onClick={() => set({ [key]: content[key].filter((_, i) => i !== index) })}>Remove item</button>
              </div>
            ))}
            <button className={`mt-3 ${action}`} type="button" onClick={() => set({ [key]: [...content[key], { author: '', quote: '', category: Object.keys(categories)[0] }] })}>Add {key === 'reviews' ? 'review' : 'recommendation'}</button>
          </details>
        );
      })}
    </div>
  );
}
