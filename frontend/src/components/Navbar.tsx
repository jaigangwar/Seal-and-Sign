'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, ArrowRight } from 'lucide-react';
import { contentFields } from '@/lib/pageContent';
import type { SiteSettings } from '@/lib/defaults';
import { EnquiryFormLink } from './EnquiryFormLink';

interface NavbarProps {
  settings: SiteSettings;
}

export function Navbar({ settings }: NavbarProps) {
  const logo = settings.pageContent?.logo ?? contentFields.logo;
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuToggle = useRef<HTMLButtonElement>(null);

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/document-services', label: 'Document Services' },
    { href: '/hse-consulting', label: 'HSE Consulting' },
    { href: '/about', label: 'About Us' },
    { href: '/#coverage', label: 'Coverage' },
    { href: '/#faq', label: 'FAQ' },
  ];

  const ctaHref =
    pathname === '/document-services' || pathname === '/hse-consulting'
      ? '#enquiry-form'
      : '/document-services#enquiry-form';

  return (
    <header className="sticky top-0 z-40 border-b border-hairline/90 bg-ivory/95 backdrop-blur-md" onKeyDown={(event) => {
      if (event.key === 'Escape' && mobileOpen) {
        setMobileOpen(false);
        menuToggle.current?.focus();
      }
    }}>
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-cream focus:p-3">Skip to main content</a>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <Link href="/" className="group flex items-center gap-3">
          <div hidden={!logo} className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-gold/40 bg-espresso shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logo || undefined}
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
        <nav aria-label="Primary navigation" className="hidden items-center gap-5 lg:flex xl:gap-7">
          {navLinks.map((link) => {
            const isActive =
              link.href === '/'
                ? pathname === '/'
                : !link.href.startsWith('/#') && pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'page' : undefined}
                className={`whitespace-nowrap py-3 text-sm font-medium transition ${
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
        <div className="ml-auto hidden items-center sm:flex lg:ml-0">
          <EnquiryFormLink
            href={ctaHref}
            className="inline-flex items-center gap-2 rounded-full bg-espresso px-5 py-2.5 text-sm font-semibold text-ivory shadow-sm transition hover:bg-bark"
          >
            Request an appointment
            <ArrowRight className="h-4 w-4" />
          </EnquiryFormLink>
        </div>

        {/* Mobile menu trigger */}
        <button
          ref={menuToggle}
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-expanded={mobileOpen}
          aria-controls={mobileOpen ? 'mobile-navigation' : undefined}
          aria-label="Toggle navigation menu"
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-hairline bg-cream text-espresso lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="max-h-[calc(100dvh-72px)] overflow-y-auto border-t border-hairline bg-cream px-5 py-5 lg:hidden">
          <nav id="mobile-navigation" aria-label="Mobile navigation" className="flex flex-col gap-3">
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
            <EnquiryFormLink
              href={ctaHref}
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-espresso px-4 py-2.5 text-sm font-semibold text-ivory"
            >
              Arrange Appointment
              <ArrowRight className="h-4 w-4" />
            </EnquiryFormLink>
          </div>
        </div>
      )}
    </header>
  );
}
