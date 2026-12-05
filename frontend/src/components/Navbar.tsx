'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Phone, Mail, Menu, X, ArrowRight } from 'lucide-react';
import type { SiteSettings } from '@/lib/defaults';
import { cleanPhoneHref } from '@/lib/format';

interface NavbarProps {
  settings: SiteSettings;
}

export function Navbar({ settings }: NavbarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const phoneHref = `tel:${cleanPhoneHref(settings.contactPhone)}`;
  const emailHref = `mailto:${settings.contactEmail}`;

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About Us' },
    { href: '/document-services', label: 'Document Services' },
    { href: '/hse-consulting', label: 'HSE Consulting' },
    { href: '/#coverage', label: 'Edmonton Coverage' },
    { href: '/#faq', label: 'Questions & Legal' },
  ];

  const ctaHref =
    pathname === '/document-services' || pathname === '/hse-consulting'
      ? '#enquiry-form'
      : '/document-services#enquiry-form';

  return (
    <header className="sticky top-0 z-40 border-b border-hairline/90 bg-ivory/92 backdrop-blur-md">
      {/* Top editorial utility strip */}
      <div className="hidden border-b border-hairline/70 bg-linen/70 md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-2 text-xs text-taupe">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-semibold text-brass">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              Edmonton • Alberta
            </span>
            <span className="text-hairline">|</span>
            <span>Appointments by arrangement • Evenings &amp; weekends available</span>
          </div>
          <div className="flex items-center gap-5 font-medium text-bark">
            <a
              href={phoneHref}
              className="inline-flex items-center gap-1.5 transition hover:text-brass"
            >
              <Phone className="h-3.5 w-3.5 text-brass" />
              {settings.contactPhone}
            </a>
            <a
              href={emailHref}
              className="inline-flex items-center gap-1.5 transition hover:text-brass"
            >
              <Mail className="h-3.5 w-3.5 text-brass" />
              {settings.contactEmail}
            </a>
          </div>
        </div>
      </div>

      {/* Main navigation bar */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <Link href="/" className="group flex items-center gap-3">
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-gold/40 bg-espresso shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.jpg"
              alt={`${settings.businessName} emblem`}
              width={44}
              height={44}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="leading-tight">
            <span className="block font-serif text-xl font-bold tracking-tight text-espresso transition group-hover:text-brass">
              {settings.businessName}
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-brass">
              Oath Services • HSE
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-7 lg:flex">
          {navLinks.map((link) => {
            const isActive =
              link.href === '/'
                ? pathname === '/'
                : !link.href.startsWith('/#') && pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition ${
                  isActive
                    ? 'text-espresso underline decoration-gold decoration-2 underline-offset-8'
                    : 'text-taupe hover:text-espresso'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop right actions */}
        <div className="hidden items-center gap-3 md:flex">
          <a
            href={phoneHref}
            className="inline-flex items-center gap-2 rounded-full border border-hairline bg-cream px-4 py-2.5 text-sm font-semibold text-espresso shadow-sm transition hover:border-gold/60 hover:bg-white"
          >
            <Phone className="h-3.5 w-3.5 text-brass" />
            {settings.contactPhone}
          </a>
          <Link
            href={ctaHref}
            className="inline-flex items-center gap-2 rounded-full bg-espresso px-5 py-2.5 text-sm font-semibold text-ivory shadow-sm transition hover:bg-bark"
          >
            Arrange Appointment
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-hairline bg-cream text-espresso lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="border-t border-hairline bg-cream px-5 py-5 lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-base font-medium text-espresso hover:bg-linen"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2.5 border-t border-hairline pt-4">
            <a
              href={phoneHref}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-hairline bg-ivory px-4 py-2.5 text-sm font-semibold text-espresso"
            >
              <Phone className="h-4 w-4 text-brass" />
              Call {settings.contactPhone}
            </a>
            <Link
              href={ctaHref}
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-espresso px-4 py-2.5 text-sm font-semibold text-ivory"
            >
              Arrange Appointment
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
