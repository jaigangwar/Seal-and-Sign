import { getPageContent } from '@/lib/pageContent';
import { Mail, MessageSquare, Phone } from 'lucide-react';
import type { SiteSettings } from '@/lib/defaults';
import { cleanPhoneHref } from '@/lib/format';

export function ContactActions({ settings }: { settings: SiteSettings }) {
  const bookingUrl = getPageContent(settings).bookingUrl;
  const phone = cleanPhoneHref(settings.contactPhone);
  return (
    <div className="mt-5 flex flex-wrap items-center gap-3 text-sm font-semibold">
      <a href={`tel:${phone}`} aria-label={`Call now at ${settings.contactPhone}`}
        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-espresso px-5 text-ivory hover:bg-bark">
        <Phone size={16} aria-hidden="true" /> Call Now
      </a>
      <a href={`sms:${phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-hairline bg-cream px-4 text-bark hover:border-gold">
        <MessageSquare size={16} aria-hidden="true" /> Text {settings.contactPhone}
      </a>
      <a href={`mailto:${settings.contactEmail}`} className="inline-flex min-h-11 items-center gap-2 text-bark underline decoration-gold underline-offset-4">
        <Mail size={16} aria-hidden="true" /> {settings.contactEmail}
      </a>
      {bookingUrl && <a href={bookingUrl} className="inline-flex min-h-11 items-center font-semibold text-bark underline underline-offset-4">Book on Calendly</a>}
    </div>
  );
}
