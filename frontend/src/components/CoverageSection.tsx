'use client';

import { useState } from 'react';
import { MapPin, Check, Building2, Home } from 'lucide-react';
import { SERVICE_AREAS } from '@/lib/defaults';
import { formatCadFromCents } from '@/lib/format';

interface CoverageSectionProps {
  oathStartingPriceCents: number | null;
}

export function CoverageSection({ oathStartingPriceCents }: CoverageSectionProps) {
  const [selected, setSelected] = useState<string>('Edmonton');
  const startingPrice = formatCadFromCents(oathStartingPriceCents);

  return (
    <section id="coverage" className="mx-auto mt-20 max-w-7xl scroll-mt-24 px-4 sm:px-6">
      <div className="overflow-hidden rounded-[2rem] bg-espresso px-6 py-12 text-ivory shadow-elevated sm:px-12 sm:py-16">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left editorial copy */}
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-ivory/15 bg-ivory/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-sand">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              Direct Mobility Service
            </span>

            <h2 className="mt-5 font-serif text-4xl font-bold leading-[1.08] tracking-tight text-ivory sm:text-5xl">
              We come to you across Greater Edmonton.
            </h2>

            <p className="mt-5 text-sm leading-relaxed text-ivory/75 sm:text-base">
              No need to commute across town or disrupt your workday. We provide arranged mobile
              visits directly to your residence, business office, job site, or agreed local meeting
              spot.
            </p>

            <ul className="mt-6 space-y-2.5 text-sm text-ivory/90">
              {startingPrice && (
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-gold" />
                  Commissioning starting from {startingPrice}
                </li>
              )}
              <li className="flex items-center gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-gold" />
                Evenings &amp; weekends available by arrangement
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-gold" />
                Mobile travel fees disclosed upfront before confirmation
              </li>
            </ul>
          </div>

          {/* Right interactive area selector */}
          <div className="lg:col-span-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ivory/65">
              Primary Service Regions • Select an Area
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {SERVICE_AREAS.map((area, idx) => {
                const isActive = selected === area.name;
                const isWide = idx === SERVICE_AREAS.length - 1;
                const Icon =
                  area.name === 'Downtown Edmonton'
                    ? Building2
                    : area.name === 'Windermere'
                    ? Home
                    : MapPin;
                return (
                  <button
                    key={area.name}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSelected(area.name)}
                    className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition ${
                      isWide ? 'sm:col-span-2' : ''
                    } ${
                      isActive
                        ? 'border-gold bg-ivory/10 shadow-sm'
                        : 'border-ivory/15 bg-ivory/[0.03] hover:border-ivory/35'
                    }`}
                  >
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                        isActive
                          ? 'border-gold/60 bg-gold/20 text-gold'
                          : 'border-ivory/15 bg-ivory/5 text-gold/80'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <span className="block text-sm font-semibold text-ivory">{area.name}</span>
                      <span className="block text-xs text-ivory/65">{area.subtitle}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 rounded-xl border-l-2 border-gold bg-ivory/[0.05] px-4 py-3.5 text-xs leading-relaxed text-ivory/80">
              <strong className="text-ivory">Transparent Travel Fee Policy ({selected}):</strong>{' '}
              Mobile travel fees depend on distance and timing. Total fees—including printing or
              after-hours travel—are always agreed with you before confirming any appointment.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
