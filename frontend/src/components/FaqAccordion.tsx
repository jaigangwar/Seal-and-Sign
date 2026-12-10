'use client';

import { getPageContent } from '@/lib/pageContent';
import { useState } from 'react';
import { Plus, X, Phone } from 'lucide-react';
import { type SiteSettings } from '@/lib/defaults';
import { cleanPhoneHref } from '@/lib/format';

interface FaqAccordionProps {
  settings: SiteSettings;
}

export function FaqAccordion({ settings }: FaqAccordionProps) {
  const items = getPageContent(settings).faqs;
  const [openIndex, setOpenIndex] = useState<number>(0);

  if (!items.length) return null;
  return (
    <section id="faq" className="mx-auto mt-24 max-w-7xl scroll-mt-24 px-4 sm:px-6">
      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* Left guidance summary card */}
        <div className="editorial-card rounded-3xl p-7 sm:p-8 lg:col-span-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-ivory px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-brass">
            <span className="h-1.5 w-1.5 rounded-full bg-gold" />
            Guidance &amp; Boundaries
          </span>
          <h2 className="mt-4 font-serif text-3xl font-bold leading-tight text-espresso sm:text-4xl">
            Appointment questions.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-taupe">
            Clear, transparent details on Alberta commissioning scope, mobile arrangements, COR /
            SECOR boundaries, and fees.
          </p>

          <div className="mt-7 rounded-2xl border border-hairline bg-ivory/80 p-5">
            <p className="text-sm font-semibold text-brass">Need an urgent evening visit?</p>
            <p className="mt-1.5 text-xs leading-relaxed text-taupe">
              Call or text our mobile dispatch directly for same-day Greater Edmonton availability.
            </p>
            <a
              href={`tel:${cleanPhoneHref(settings.contactPhone)}`}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-espresso px-5 py-2.5 text-xs font-semibold text-ivory transition hover:bg-bark"
            >
              <Phone className="h-3.5 w-3.5 text-gold" />
              Call {settings.contactPhone}
            </a>
            <a className="ml-3 text-sm underline" href={`sms:${cleanPhoneHref(settings.contactPhone)}`}>Text us</a>
          </div>
        </div>

        {/* Right accordion items */}
        <div className="space-y-3 lg:col-span-8">
          {items.map(({ title: q, body: a }, idx) => {
            const isOpen = openIndex === idx;
            const panelId = `faq-panel-${idx}`;
            return (
              <div key={q} className="editorial-card rounded-2xl transition">
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                  >
                    <span className="text-base font-semibold text-espresso">{q}</span>
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition ${
                        isOpen
                          ? 'border-espresso bg-espresso text-ivory'
                          : 'border-hairline bg-ivory text-brass'
                      }`}
                    >
                      {isOpen ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    </span>
                  </button>
                </h3>
                {isOpen && (
                  <div id={panelId} className="px-6 pb-6 text-sm leading-relaxed text-taupe">
                    {a.replace('{phone}', settings.contactPhone).replace('{email}', settings.contactEmail)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
