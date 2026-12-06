export function formatCadFromCents(cents: number | null | undefined): string | null {
  if (cents === null || cents === undefined) return null;
  const dollars = cents / 100;
  return Number.isInteger(dollars) ? `CAD $${dollars}` : `CAD $${dollars.toFixed(2)}`;
}

export function formatEdmontonDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Edmonton',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(date);
}

export function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function cleanPhoneHref(phone: string): string {
  return phone.replace(/[^\d+]/g, '');
}

export const SERVICE_TYPE_LABELS: Record<string, string> = {
  oath: 'Oath & Document Commissioning',
  printing: 'Document Printing',
  printing_and_oath: 'Printing + Commissioning',
  hse: 'Workplace HSE Consulting',
  oath_and_hse: 'Both Document & HSE Services',
};

export const TIMING_LABELS: Record<string, string> = {
  weekday_daytime: 'Weekday Daytime',
  evening: 'Evening (After Hours)',
  weekend: 'Weekend Appointment',
  urgent_same_day: 'Urgent Same-Day',
};

export function edmontonAppointmentInstant(local: string): string | null {
  const formatter = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/Edmonton', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  });
  const candidates = ['-06:00', '-07:00'].map(offset => new Date(local + ':00' + offset))
    .filter(date => Number.isFinite(date.getTime()) && formatter.format(date).replace(' ', 'T') === local);
  return candidates.length === 1 ? candidates[0].toISOString() : null;
}
