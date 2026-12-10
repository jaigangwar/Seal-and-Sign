'use client';

import { getPageContent, officeDirections } from '@/lib/pageContent';
import Link from 'next/link';
import { Phone, Mail, MessageSquare, MapPin } from 'lucide-react';
import type { SiteSettings } from '@/lib/defaults';
import { cleanPhoneHref } from '@/lib/format';

interface FooterProps {
  settings: SiteSettings;
}

export function Footer({ settings }: FooterProps) {
  const content = getPageContent(settings);
  const phoneDigits = cleanPhoneHref(settings.contactPhone);

  return (
    <footer className="mt-24 border-t border-hairline bg-espresso text-ivory/90">
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-12 md:grid-cols-12">
          {/* Brand column */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              {content.logo && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={content.logo}
                  alt={`${settings.businessName} emblem`}
                  width={44}
                  height={44}
                  className="h-11 w-11 shrink-0 rounded-xl border border-gold/40 bg-bark object-cover"
                />
              )}
              <div>
                <p className="font-serif text-xl font-bold text-ivory">{settings.businessName}</p>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
                  Oath Services • Workplace HSE
                </p>
              </div>
            </div>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-ivory/75">
              {settings.tagline ||
                'Commissioner for Oaths document commissioning and workplace HSE consulting across Greater Edmonton, Alberta.'}
            </p>
            <p className="mt-4 flex items-center gap-2 text-xs text-ivory/65">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-gold" />
              {settings.serviceAreaText || 'Greater Edmonton, Alberta'}
            </p>
          </div>

          {/* Services links */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
              Practice Areas
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-ivory/80">
              <li>
                <Link href="/document-services" className="transition hover:text-gold">
                  Oath &amp; Document Commissioning
                </Link>
              </li>
              <li>
                <Link href="/hse-consulting" className="transition hover:text-gold">
                  Workplace HSE Consulting
                </Link>
              </li>
              <li>
                <Link href="/hse-consulting#cor-secor" className="transition hover:text-gold">
                  COR / SECOR Preparation
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition hover:text-gold">About Us</Link>
              </li>
              <li>
                <Link href="/privacy" className="transition hover:text-gold">
                  Privacy Policy (Alberta PIPA)
                </Link>
              </li>
            </ul>
          </div>

          {/* Direct contact */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
              Contact Prashant
            </h3>
            <p className="mt-4 text-xs text-ivory/65">
              {content.officeHours}
            </p>
            <div className="mt-4 space-y-2.5 text-sm">
              <a
                href={`tel:${phoneDigits}`}
                className="flex items-center gap-2.5 text-ivory transition hover:text-gold"
              >
                <Phone className="h-4 w-4 text-gold" />
                {settings.contactPhone}
              </a>
              <a
                href={`sms:${phoneDigits}`}
                className="flex items-center gap-2.5 text-ivory transition hover:text-gold"
              >
                <MessageSquare className="h-4 w-4 text-gold" />
                Send an SMS message
              </a>
              <a
                href={`mailto:${settings.contactEmail}`}
                className="flex items-center gap-2.5 text-ivory transition hover:text-gold"
              >
                <Mail className="h-4 w-4 text-gold" />
                {settings.contactEmail}
              </a>
            </div>

            <address className="mt-5 text-sm not-italic leading-relaxed text-ivory/80">
              <strong className="block text-ivory">Home office · By appointment only</strong>
              {content.officeAddress}
              <a href={officeDirections(content.officeAddress)}
                className="mt-1 block w-fit font-semibold text-gold underline underline-offset-4">
                Get directions to the office
              </a>
            </address>

            {settings.businessHours && Object.values(settings.businessHours).some(Boolean) && <details className="mt-5 text-sm">
              <summary className="cursor-pointer">Business hours</summary>
              <dl className="mt-2 space-y-1">{Object.entries(settings.businessHours).filter(([, hours]) => hours).map(([day, hours]) =>
                <div key={day}><dt className="inline font-semibold capitalize">{day} </dt><dd className="inline">{hours}</dd></div>)}</dl>
            </details>}
            {(settings.socialLinks.facebook ||
              settings.socialLinks.google ||
              settings.socialLinks.linkedin) && (
              <div className="mt-5 flex flex-wrap gap-3 text-xs font-medium">
                {settings.socialLinks.facebook && (
                  <a
                    href={settings.socialLinks.facebook}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-ivory/20 px-3 py-1 text-ivory/80 transition hover:border-gold hover:text-gold"
                  >
                    Facebook
                  </a>
                )}
                {settings.socialLinks.google && (
                  <a
                    href={settings.socialLinks.google}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-ivory/20 px-3 py-1 text-ivory/80 transition hover:border-gold hover:text-gold"
                  >
                    Google Business Profile
                  </a>
                )}
                {settings.socialLinks.linkedin && (
                  <a
                    href={settings.socialLinks.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-ivory/20 px-3 py-1 text-ivory/80 transition hover:border-gold hover:text-gold"
                  >
                    LinkedIn
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Legal disclaimer & bottom row */}
        <div className="mt-12 border-t border-ivory/15 pt-8 text-xs leading-relaxed text-ivory/60">
          <p>
            <strong className="text-ivory/85">Alberta Statutory Notice:</strong> A Commissioner for
            Oaths in and for Alberta administers oaths and takes affidavits, affirmations, and
            statutory declarations for use in Alberta. A Commissioner for Oaths is not a Notary
            Public and cannot certify true copies, notarize signatures, or provide legal advice.
          </p>
          <div className="mt-5 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <p>
              © {new Date().getFullYear()} {settings.businessName}. Greater Edmonton, Alberta.
            </p>
            <Link
              href="/admin"
              className="text-ivory/50 underline-offset-4 transition hover:text-gold hover:underline"
            >
              Staff Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
