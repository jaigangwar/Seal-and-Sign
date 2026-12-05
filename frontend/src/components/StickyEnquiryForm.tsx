'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  AlertCircle,
  Phone,
  Mail,
  MessageSquare,
  ShieldCheck,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { API_BASE } from '@/lib/api';
import type { ServiceType, SiteSettings, TimingPreference } from '@/lib/defaults';
import {
  cleanPhoneHref,
  formatEdmontonDateTime,
  generateUuid,
  SERVICE_TYPE_LABELS,
} from '@/lib/format';

declare global {
  interface Window {
    turnstile?: {
      render: (
        el: HTMLElement,
        opts: { sitekey: string; size: 'compact' | 'flexible'; callback: (token: string) => void; 'expired-callback'?: () => void }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

interface StickyEnquiryFormProps {
  mode: 'document' | 'hse';
  settings: SiteSettings;
}

interface EnquiryReceipt {
  enquiryId: string;
  status: string;
  createdAt: string;
}

const AREA_OPTIONS = [
  'Edmonton',
  'Downtown Edmonton',
  'Windermere',
  'Leduc',
  'Sherwood Park',
  'Other Greater Edmonton',
];

const TIMING_OPTIONS: { value: TimingPreference; label: string }[] = [
  { value: 'weekday_daytime', label: 'Weekday Daytime' },
  { value: 'evening', label: 'Evening (After Hours)' },
  { value: 'weekend', label: 'Weekend' },
  { value: 'urgent_same_day', label: 'Urgent Same-Day' },
];

export function StickyEnquiryForm({ mode, settings }: StickyEnquiryFormProps) {
  const serviceOptions: { value: ServiceType; label: string }[] =
    mode === 'document'
      ? [
          { value: 'oath', label: 'Oath Commissioning' },
          { value: 'printing', label: 'Document Printing' },
          { value: 'printing_and_oath', label: 'Printing + Commissioning' },
          { value: 'oath_and_hse', label: 'Both Oath & HSE' },
        ]
      : [
          { value: 'hse', label: 'Workplace HSE Consulting' },
          { value: 'oath_and_hse', label: 'HSE + Document Commissioning' },
          { value: 'oath', label: 'Oath Commissioning Only' },
        ];

  const defaultService: ServiceType = mode === 'document' ? 'oath' : 'hse';

  const [serviceType, setServiceType] = useState<ServiceType>(defaultService);
  const [serviceArea, setServiceArea] = useState<string>('Edmonton');
  const [timingPreference, setTimingPreference] = useState<TimingPreference>('weekday_daytime');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [message, setMessage] = useState('');
  const [turnstileToken, setTurnstileToken] = useState<string>('');

  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<EnquiryReceipt | null>(null);

  // Preserve Idempotency-Key across retries of the exact same payload; regenerate when edited or reset
  const idempotencyKeyRef = useRef<string>(generateUuid());
  const turnstileRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);

  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();

  useEffect(() => {
    if (receipt || !siteKey || !turnstileRef.current) return;

    const mountWidget = () => {
      if (window.turnstile && turnstileRef.current && !widgetIdRef.current) {
        widgetIdRef.current = window.turnstile.render(turnstileRef.current, {
          sitekey: siteKey,
          size: turnstileRef.current.clientWidth < 300 ? 'compact' : 'flexible',
          callback: (token: string) => setTurnstileToken(token),
          'expired-callback': () => setTurnstileToken(''),
        });
      }
    };

    const scriptId = 'cf-turnstile-script';
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (window.turnstile) {
      mountWidget();
    } else {
      if (!script) {
        script = document.createElement('script');
        script.id = scriptId;
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true;
        document.head.appendChild(script);
      }
      script.addEventListener('load', mountWidget);
    }
    return () => {
      script?.removeEventListener('load', mountWidget);
      if (widgetIdRef.current) window.turnstile?.remove(widgetIdRef.current);
      widgetIdRef.current = null;
    };
  }, [siteKey, receipt]);

  const markEdited = () => {
    idempotencyKeyRef.current = generateUuid();
  };

  function validateLocally(): Record<string, string> {
    const errs: Record<string, string> = {};
    const trimmedName = contactName.trim();
    if (trimmedName.length < 2 || trimmedName.length > 100) {
      errs.contactName = 'Please enter your name (2 to 100 characters).';
    }
    const trimmedEmail = contactEmail.trim();
    const trimmedPhone = contactPhone.trim();
    if (!trimmedEmail && !trimmedPhone) {
      errs.contactPhone = 'Provide at least a phone number or an email address.';
      errs.contactEmail = 'Provide at least a phone number or an email address.';
    }
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errs.contactEmail = 'Please enter a valid email address.';
    }
    if (trimmedPhone) {
      const digits = (trimmedPhone.match(/\d/g) || []).length;
      if (digits < 10 || digits > 15) {
        errs.contactPhone = 'Phone number must include 10 to 15 digits.';
      }
    }
    const trimmedMessage = message.trim();
    if (trimmedMessage.length > 0 && (trimmedMessage.length < 10 || trimmedMessage.length > 1500)) {
      errs.message = 'If included, your note must be between 10 and 1500 characters.';
    }
    if (siteKey && !turnstileToken) {
      errs.turnstileToken = 'Please complete the security verification check.';
    }
    return errs;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBannerError(null);
    const localErrors = validateLocally();
    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      return;
    }
    setFieldErrors({});
    setSubmitting(true);

    // Optional fields left blank are omitted from the JSON per PRD Module 3.2
    const payload: Record<string, string> = {
      serviceType,
      contactName: contactName.trim(),
    };
    if (contactEmail.trim()) payload.contactEmail = contactEmail.trim();
    if (contactPhone.trim()) payload.contactPhone = contactPhone.trim();
    if (serviceArea.trim()) payload.serviceArea = serviceArea.trim();
    if (timingPreference) payload.timingPreference = timingPreference;
    if (message.trim()) payload.message = message.trim();
    if (turnstileToken) payload.turnstileToken = turnstileToken;

    try {
      const res = await fetch(`${API_BASE}/api/v1/enquiries`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKeyRef.current,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 201 && data.enquiryId) {
        setReceipt(data as EnquiryReceipt);
        return;
      }

      if (res.status === 422 && data.fields) {
        if (data.fields.turnstileToken && widgetIdRef.current) {
          window.turnstile?.reset(widgetIdRef.current);
          setTurnstileToken('');
        }
        setFieldErrors(data.fields);
        setBannerError('Please review the highlighted fields below.');
        return;
      }

      if (res.status === 429) {
        setBannerError('Too many enquiries sent recently. Please wait a minute or call us directly.');
        return;
      }

      if (res.status === 409 && data.code === 'idempotency_conflict') {
        idempotencyKeyRef.current = generateUuid();
        setBannerError('Your request changed since the last attempt. Please click Submit again.');
        return;
      }

      setBannerError(
        data.message ||
          'We could not submit your enquiry right now. Please try again or call/text us directly.'
      );
    } catch {
      setBannerError(
        'Network error while reaching the booking server. Your details are saved—click Submit to retry or call us directly.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  function resetForm() {
    setReceipt(null);
    setContactName('');
    setContactEmail('');
    setContactPhone('');
    setMessage('');
    setFieldErrors({});
    setBannerError(null);
    idempotencyKeyRef.current = generateUuid();
    setTurnstileToken('');
  }

  const phoneDigits = cleanPhoneHref(settings.contactPhone);

  return (
    <aside
      id="enquiry-form"
      aria-label="Service enquiry form"
      className="editorial-card scroll-mt-28 rounded-3xl p-6 sm:p-7"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-ivory px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-brass">
          <span className="h-1.5 w-1.5 rounded-full bg-gold" />
          {mode === 'document' ? 'Document Enquiry' : 'Employer HSE Enquiry'}
        </span>
        <span className="text-xs font-medium text-stone">By Arrangement</span>
      </div>

      <h2 className="mt-3 font-serif text-2xl font-bold tracking-tight text-espresso">
        {mode === 'document' ? 'Request Commissioning or Printing' : 'Discuss Your Workplace Safety'}
      </h2>
      <p className="mt-1.5 text-sm leading-relaxed text-taupe">
        {mode === 'document'
          ? 'Share your preferred area and timing. Staff confirm exact scheduling, meeting point, and total fee directly.'
          : 'Tell us about your team size or COR/SECOR priorities. We follow up promptly to scope your engagement.'}
      </p>

      {receipt ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-6 rounded-2xl border border-gold/40 bg-ivory p-5"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-brass" />
            <div>
              <h3 className="font-serif text-xl font-bold text-espresso">Enquiry received</h3>
              <p className="mt-1 text-sm text-taupe">
                Thank you. Staff will contact you shortly to agree on your time, meeting location,
                and fee.
              </p>
            </div>
          </div>

          <dl className="mt-4 space-y-2 rounded-xl border border-hairline bg-cream p-4 text-xs">
            <div className="flex justify-between gap-3">
              <dt className="font-semibold uppercase tracking-wider text-stone">Reference ID</dt>
              <dd className="break-all text-right font-mono font-semibold text-espresso">
                {receipt.enquiryId}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="font-semibold uppercase tracking-wider text-stone">Service</dt>
              <dd className="text-right font-medium text-espresso">
                {SERVICE_TYPE_LABELS[serviceType]}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="font-semibold uppercase tracking-wider text-stone">Status</dt>
              <dd className="text-right font-semibold capitalize text-brass">{receipt.status}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="font-semibold uppercase tracking-wider text-stone">Received</dt>
              <dd className="tabular-nums text-right text-taupe">
                {formatEdmontonDateTime(receipt.createdAt)}
              </dd>
            </div>
          </dl>

          <p className="mt-3 text-xs text-taupe">
            Note: Sending an enquiry registers your request but does not confirm a booking until
            time and fees are mutually agreed.
          </p>

          <button
            type="button"
            onClick={resetForm}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full border border-hairline bg-cream px-4 py-2.5 text-sm font-semibold text-espresso transition hover:border-gold"
          >
            <RotateCcw className="h-4 w-4" />
            Send another enquiry
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          {bannerError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-300 bg-red-50/90 p-3.5 text-xs text-red-900"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
              <span>{bannerError}</span>
            </div>
          )}

          {/* Step 1: Service selector */}
          <fieldset>
            <legend className="text-xs font-semibold uppercase tracking-[0.12em] text-bark">
              1. Service Required <span className="text-brass">*</span>
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {serviceOptions.map((opt) => {
                const active = serviceType === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setServiceType(opt.value);
                      markEdited();
                    }}
                    className={`rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                      active
                        ? 'bg-espresso text-ivory shadow-sm'
                        : 'border border-hairline bg-ivory text-bark hover:border-gold/60'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            {fieldErrors.serviceType && (
              <p className="mt-1 text-xs text-red-700">{fieldErrors.serviceType}</p>
            )}
          </fieldset>

          {/* Step 2: Location pills */}
          <fieldset>
            <legend className="text-xs font-semibold uppercase tracking-[0.12em] text-bark">
              2. Area in Greater Edmonton
            </legend>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {AREA_OPTIONS.map((area) => {
                const active = serviceArea === area;
                return (
                  <button
                    key={area}
                    type="button"
                    onClick={() => {
                      setServiceArea(area);
                      markEdited();
                    }}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'bg-bark text-ivory'
                        : 'border border-hairline bg-ivory text-taupe hover:border-gold/50 hover:text-espresso'
                    }`}
                  >
                    {area}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Step 3: Preferred timing */}
          <fieldset>
            <legend className="text-xs font-semibold uppercase tracking-[0.12em] text-bark">
              3. Preferred Timeframe
            </legend>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {TIMING_OPTIONS.map((t) => {
                const active = timingPreference === t.value;
                return (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => {
                      setTimingPreference(t.value);
                      markEdited();
                    }}
                    className={`rounded-xl px-3 py-2 text-left text-xs font-medium transition ${
                      active
                        ? 'bg-espresso text-ivory shadow-sm'
                        : 'border border-hairline bg-ivory text-taupe hover:border-gold/60 hover:text-espresso'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Contact details */}
          <div className="space-y-3 border-t border-hairline/80 pt-3">
            <div>
              <label htmlFor={`name-${mode}`} className="block text-xs font-semibold text-bark">
                Your Name <span className="text-brass">*</span>
              </label>
              <input
                id={`name-${mode}`}
                name="contactName"
                type="text"
                autoComplete="name"
                required
                value={contactName}
                onChange={(e) => {
                  setContactName(e.target.value);
                  markEdited();
                }}
                placeholder="e.g., Alex Chen"
                aria-invalid={Boolean(fieldErrors.contactName)}
                className="mt-1 w-full rounded-xl border border-hairline bg-ivory/70 px-3.5 py-2.5 text-sm text-espresso placeholder:text-stone/70 focus:border-gold focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold/20"
              />
              {fieldErrors.contactName && (
                <p className="mt-1 text-xs text-red-700">{fieldErrors.contactName}</p>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor={`phone-${mode}`} className="block text-xs font-semibold text-bark">
                  Phone Number
                </label>
                <input
                  id={`phone-${mode}`}
                  name="contactPhone"
                  type="tel"
                  autoComplete="tel"
                  value={contactPhone}
                  onChange={(e) => {
                    setContactPhone(e.target.value);
                    markEdited();
                  }}
                  placeholder="780-555-0199"
                  aria-invalid={Boolean(fieldErrors.contactPhone)}
                  className="mt-1 w-full rounded-xl border border-hairline bg-ivory/70 px-3.5 py-2.5 text-sm text-espresso placeholder:text-stone/70 focus:border-gold focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold/20"
                />
                {fieldErrors.contactPhone && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.contactPhone}</p>
                )}
              </div>

              <div>
                <label htmlFor={`email-${mode}`} className="block text-xs font-semibold text-bark">
                  Email Address
                </label>
                <input
                  id={`email-${mode}`}
                  name="contactEmail"
                  type="email"
                  autoComplete="email"
                  value={contactEmail}
                  onChange={(e) => {
                    setContactEmail(e.target.value);
                    markEdited();
                  }}
                  placeholder="you@example.ca"
                  aria-invalid={Boolean(fieldErrors.contactEmail)}
                  className="mt-1 w-full rounded-xl border border-hairline bg-ivory/70 px-3.5 py-2.5 text-sm text-espresso placeholder:text-stone/70 focus:border-gold focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold/20"
                />
                {fieldErrors.contactEmail && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.contactEmail}</p>
                )}
              </div>
            </div>
            <p className="text-[11px] text-stone">
              Provide at least a phone number or an email address so we can reach you.
            </p>

            <div>
              <label htmlFor={`msg-${mode}`} className="block text-xs font-semibold text-bark">
                {mode === 'document' ? 'Document Type / Brief Note (Optional)' : 'Workplace Scope / Goals (Optional)'}
              </label>
              <textarea
                id={`msg-${mode}`}
                name="message"
                rows={3}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  markEdited();
                }}
                placeholder={
                  mode === 'document'
                    ? 'e.g., Statutory declaration + 2 exhibits, need evening visit in Windermere.'
                    : 'e.g., 14-person trades team in Edmonton preparing for Alberta COR certification.'
                }
                aria-invalid={Boolean(fieldErrors.message)}
                className="mt-1 w-full rounded-xl border border-hairline bg-ivory/70 px-3.5 py-2.5 text-sm text-espresso placeholder:text-stone/70 focus:border-gold focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold/20"
              />
              {fieldErrors.message && (
                <p className="mt-1 text-xs text-red-700">{fieldErrors.message}</p>
              )}
              <p className="mt-1 text-[11px] text-stone">
                Please do <strong>not</strong> include passport numbers, driver&apos;s licence IDs,
                or confidential document contents.
              </p>
            </div>
          </div>

          {/* Cloudflare Turnstile slot (active when NEXT_PUBLIC_TURNSTILE_SITE_KEY is configured) */}
          {siteKey && (
            <div>
              <div ref={turnstileRef} />
              {fieldErrors.turnstileToken && (
                <p className="mt-1 text-xs text-red-700">{fieldErrors.turnstileToken}</p>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-espresso px-6 py-3.5 text-sm font-semibold text-ivory shadow-sm transition hover:bg-bark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Sending Enquiry…' : 'Submit Enquiry Request'}
            {!submitting && <ArrowRight className="h-4 w-4" />}
          </button>

          {/* Alberta PIPA one-line privacy notice */}
          <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-stone">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brass" />
            <span>
              We collect your contact details solely to arrange your service enquiry under Alberta
              PIPA. Questions? Contact the Privacy Officer at {settings.contactEmail}.{' '}
              <Link href="/privacy" className="font-semibold text-bark underline underline-offset-2">
                Privacy Policy
              </Link>
              .
            </span>
          </p>
        </form>
      )}

      {/* Direct zero-API contact channels */}
      <div className="mt-5 border-t border-hairline pt-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-stone">
          Prefer direct dispatch?
        </p>
        <div className="mt-2.5 grid grid-cols-3 gap-2">
          <a
            href={`tel:${phoneDigits}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-hairline bg-ivory px-2.5 py-2 text-xs font-semibold text-espresso transition hover:border-gold"
          >
            <Phone className="h-3.5 w-3.5 text-brass" />
            Call
          </a>
          <a
            href={`sms:${phoneDigits}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-hairline bg-ivory px-2.5 py-2 text-xs font-semibold text-espresso transition hover:border-gold"
          >
            <MessageSquare className="h-3.5 w-3.5 text-brass" />
            SMS
          </a>
          <a
            href={`mailto:${settings.contactEmail}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-hairline bg-ivory px-2.5 py-2 text-xs font-semibold text-espresso transition hover:border-gold"
          >
            <Mail className="h-3.5 w-3.5 text-brass" />
            Email
          </a>
        </div>
      </div>
    </aside>
  );
}
