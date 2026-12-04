'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  LogOut,
  RefreshCw,
  Phone,
  Mail,
  MessageSquare,
  AlertTriangle,
  CheckCircle2,
  Plus,
  Trash2,
  ExternalLink,
} from 'lucide-react';
import { API_BASE } from '@/lib/api';
import type {
  EnquiryStatus,
  GroupedProfile,
  ProfileEntry,
  ProfileSection,
  ServiceItem,
  SiteSettings,
} from '@/lib/defaults';
import {
  cleanPhoneHref,
  formatCadFromCents,
  formatEdmontonDateTime,
  SERVICE_TYPE_LABELS,
  TIMING_LABELS,
} from '@/lib/format';

interface StaffMe {
  staffId: string;
  name: string;
  email: string;
  role: 'owner' | 'staff';
}

interface EnquiryListItem {
  enquiryId: string;
  status: EnquiryStatus;
  createdAt: string;
  serviceType?: string;
  contactName?: string;
  serviceArea?: string;
  timingPreference?: string;
}

interface EnquiryDetail extends EnquiryListItem {
  version: number;
  updatedAt?: string;
  contactEmail?: string;
  contactPhone?: string;
  message?: string;
  scheduledAt?: string;
  meetingLocation?: string;
  agreedFeeCadCents?: number;
}

const STATUS_BADGE: Record<EnquiryStatus, string> = {
  received: 'bg-amber-100 text-amber-900 border-amber-300',
  contacted: 'bg-sky-100 text-sky-900 border-sky-300',
  confirmed: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  closed: 'bg-stone-200 text-stone-700 border-stone-300',
};

function edmontonLocalInputToIsoOffset(localDateTime: string): string {
  // Converts YYYY-MM-DDTHH:mm entered for America/Edmonton into an explicit ISO 8601 offset string
  const [datePart, timePart] = localDateTime.split('T');
  if (!datePart || !timePart) return localDateTime;
  const approxUtc = new Date(`${datePart}T${timePart}:00Z`);
  // Determine Edmonton offset (MDT -06:00 or MST -07:00) on that date
  const tzName = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Edmonton',
    timeZoneName: 'shortOffset',
  })
    .formatToParts(approxUtc)
    .find((p) => p.type === 'timeZoneName')?.value;
  // tzName is e.g. "GMT-7" or "GMT-6"
  const match = tzName?.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
  if (match) {
    const sign = match[1];
    const hh = match[2].padStart(2, '0');
    const mm = (match[3] || '00').padStart(2, '0');
    return `${datePart}T${timePart}:00${sign}${hh}:${mm}`;
  }
  return `${datePart}T${timePart}:00-07:00`;
}

export function AdminDashboardClient() {
  const router = useRouter();
  const [staff, setStaff] = useState<StaffMe | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState<'enquiries' | 'content' | 'services'>('enquiries');

  // Enquiries state
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [enquiries, setEnquiries] = useState<EnquiryListItem[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loadingList, setLoadingList] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState<EnquiryDetail | null>(null);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [detailMessage, setDetailMessage] = useState<string | null>(null);

  // Confirm appointment inputs
  const [confirmDateTime, setConfirmDateTime] = useState('');
  const [confirmLocation, setConfirmLocation] = useState('');
  const [confirmFeeDollars, setConfirmFeeDollars] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Owner content & services state
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [profile, setProfile] = useState<GroupedProfile | null>(null);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [contentMsg, setContentMsg] = useState<string | null>(null);
  const [newEntrySection, setNewEntrySection] = useState<ProfileSection>('certifications');
  const [newEntryTitle, setNewEntryTitle] = useState('');
  const [newEntryOrg, setNewEntryOrg] = useState('');
  const [newEntryYear, setNewEntryYear] = useState('');
  const [newEntrySummary, setNewEntrySummary] = useState('');

  const loadEnquiries = useCallback(
    async (cursor?: string | null, append = false) => {
      setLoadingList(true);
      try {
        const params = new URLSearchParams();
        if (statusFilter) params.set('status', statusFilter);
        if (cursor) params.set('cursor', cursor);
        const qs = params.toString() ? `?${params.toString()}` : '';
        const res = await fetch(`${API_BASE}/api/v1/enquiries${qs}`, { credentials: 'include' });
        if (res.status === 401) {
          router.replace('/admin/login');
          return;
        }
        const data = await res.json();
        setEnquiries((prev) => (append ? [...prev, ...(data.items || [])] : data.items || []));
        setNextCursor(data.nextCursor ?? null);
      } finally {
        setLoadingList(false);
      }
    },
    [statusFilter, router]
  );

  const loadOwnerResources = useCallback(async () => {
    const [sRes, pRes, srvRes] = await Promise.all([
      fetch(`${API_BASE}/api/v1/site-settings`, { credentials: 'include' }),
      fetch(`${API_BASE}/api/v1/profile`, { credentials: 'include' }),
      fetch(`${API_BASE}/api/v1/services?includeHidden=true`, { credentials: 'include' }),
    ]);
    if (sRes.ok) setSettings(await sRes.json());
    if (pRes.ok) setProfile(await pRes.json());
    if (srvRes.ok) {
      const d = await srvRes.json();
      setServices(d.items || []);
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/api/v1/auth/me`, { credentials: 'include' });
        if (!res.ok) {
          router.replace('/admin/login');
          return;
        }
        const me = (await res.json()) as StaffMe;
        setStaff(me);
      } catch {
        router.replace('/admin/login');
      } finally {
        setLoadingAuth(false);
      }
    })();
  }, [router]);

  useEffect(() => {
    if (!staff) return;
    loadEnquiries();
    if (staff.role === 'owner') {
      loadOwnerResources();
    }
  }, [staff, loadEnquiries, loadOwnerResources]);

  async function openEnquiry(enquiryId: string) {
    setDetailError(null);
    setDetailMessage(null);
    const res = await fetch(`${API_BASE}/api/v1/enquiries/${enquiryId}`, {
      credentials: 'include',
    });
    if (res.status === 401) {
      router.replace('/admin/login');
      return;
    }
    if (!res.ok) {
      setDetailError('Could not load enquiry details.');
      return;
    }
    const detail = (await res.json()) as EnquiryDetail;
    setSelectedDetail(detail);
    setConfirmLocation(detail.meetingLocation || detail.serviceArea || '');
    setConfirmFeeDollars(
      detail.agreedFeeCadCents !== undefined ? String(detail.agreedFeeCadCents / 100) : ''
    );
    setConfirmDateTime('');
  }

  async function transitionEnquiry(nextStatus: EnquiryStatus) {
    if (!selectedDetail) return;
    setUpdatingStatus(true);
    setDetailError(null);
    setDetailMessage(null);

    const body: Record<string, unknown> = {
      version: selectedDetail.version,
      status: nextStatus,
    };

    if (nextStatus === 'confirmed') {
      const feeNum = Number(confirmFeeDollars);
      if (!confirmDateTime || !confirmLocation.trim() || Number.isNaN(feeNum) || feeNum < 0) {
        setDetailError(
          'To confirm, provide an Edmonton date/time, agreed meeting location, and agreed fee in CAD.'
        );
        setUpdatingStatus(false);
        return;
      }
      body.scheduledAt = edmontonLocalInputToIsoOffset(confirmDateTime);
      body.meetingLocation = confirmLocation.trim();
      body.agreedFeeCadCents = Math.round(feeNum * 100);
    }

    try {
      const res = await fetch(`${API_BASE}/api/v1/enquiries/${selectedDetail.enquiryId}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));

      if (res.status === 409) {
        setDetailError(
          data.message || 'This enquiry changed. Reload to see the latest.'
        );
        return;
      }
      if (!res.ok) {
        setDetailError(data.message || 'Update failed. Check your inputs and try again.');
        return;
      }
      setSelectedDetail(data as EnquiryDetail);
      setDetailMessage(`Status updated to ${data.status}.`);
      loadEnquiries();
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function saveSiteSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setContentMsg(null);
    const res = await fetch(`${API_BASE}/api/v1/site-settings`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        version: settings.version,
        businessName: settings.businessName,
        tagline: settings.tagline,
        contactPhone: settings.contactPhone,
        contactEmail: settings.contactEmail,
        serviceAreaText: settings.serviceAreaText,
        socialLinks: settings.socialLinks,
        seo: settings.seo,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setSettings(data as SiteSettings);
      setContentMsg('Website settings saved successfully.');
    } else {
      setContentMsg(data.message || 'Could not save settings. Reload and retry.');
    }
  }

  async function addProfileEntry(e: React.FormEvent) {
    e.preventDefault();
    if (!newEntryTitle.trim()) return;
    setContentMsg(null);
    const res = await fetch(`${API_BASE}/api/v1/profile/${newEntrySection}`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: newEntryTitle.trim(),
        organisation: newEntryOrg.trim() || null,
        year: newEntryYear ? Number(newEntryYear) : null,
        summary: newEntrySummary.trim() || null,
      }),
    });
    if (res.ok) {
      setNewEntryTitle('');
      setNewEntryOrg('');
      setNewEntryYear('');
      setNewEntrySummary('');
      setContentMsg('Profile entry added.');
      loadOwnerResources();
    }
  }

  async function deleteProfileEntry(entry: ProfileEntry) {
    const res = await fetch(`${API_BASE}/api/v1/profile/${entry.section}/${entry.id}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    if (res.status === 204) {
      loadOwnerResources();
    }
  }

  async function saveService(srv: ServiceItem) {
    setContentMsg(null);
    const res = await fetch(`${API_BASE}/api/v1/services/${srv.serviceType}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        version: srv.version,
        displayName: srv.displayName,
        description: srv.description,
        startingPriceCadCents: srv.startingPriceCadCents,
        documentExamples: srv.documentExamples,
        isVisible: srv.isVisible,
      }),
    });
    if (res.ok) {
      setContentMsg(`Updated service: ${srv.displayName}`);
      loadOwnerResources();
    } else {
      const data = await res.json().catch(() => ({}));
      setContentMsg(data.message || 'Could not update service.');
    }
  }

  async function handleLogout() {
    await fetch(`${API_BASE}/api/v1/auth/logout`, { method: 'POST', credentials: 'include' });
    router.replace('/admin/login');
  }

  if (loadingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ivory text-sm text-taupe">
        Checking staff session…
      </div>
    );
  }

  if (!staff) return null;

  return (
    <div className="min-h-screen bg-ivory">
      {/* Admin header */}
      <header className="sticky top-0 z-30 border-b border-hairline bg-cream/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.jpg"
              alt="Seal & Sign"
              className="h-9 w-9 rounded-lg border border-gold/40 object-cover"
            />
            <div>
              <h1 className="font-serif text-lg font-bold text-espresso">
                Seal &amp; Sign — Staff Portal
              </h1>
              <p className="text-xs text-stone">
                Signed in as {staff.name} ({staff.role})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-ivory px-3.5 py-2 text-xs font-semibold text-espresso hover:border-gold"
            >
              View Public Site
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full bg-espresso px-4 py-2 text-xs font-semibold text-ivory hover:bg-bark"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="mx-auto flex max-w-7xl gap-2 px-6 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab('enquiries')}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              activeTab === 'enquiries'
                ? 'bg-espresso text-ivory'
                : 'border border-hairline bg-ivory text-taupe hover:text-espresso'
            }`}
          >
            Enquiries
          </button>
          {staff.role === 'owner' && (
            <>
              <button
                type="button"
                onClick={() => setActiveTab('content')}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  activeTab === 'content'
                    ? 'bg-espresso text-ivory'
                    : 'border border-hairline bg-ivory text-taupe hover:text-espresso'
                }`}
              >
                Website Content &amp; Profile
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('services')}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  activeTab === 'services'
                    ? 'bg-espresso text-ivory'
                    : 'border border-hairline bg-ivory text-taupe hover:text-espresso'
                }`}
              >
                Services &amp; Starting Prices
              </button>
            </>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        {contentMsg && (
          <div className="mb-6 flex items-center gap-2 rounded-xl border border-gold/40 bg-cream px-4 py-3 text-sm text-espresso">
            <CheckCircle2 className="h-4 w-4 text-brass" />
            {contentMsg}
          </div>
        )}

        {/* TAB 1: ENQUIRIES */}
        {activeTab === 'enquiries' && (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* List column */}
            <div className="lg:col-span-5">
              <div className="editorial-card rounded-2xl p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-serif text-xl font-bold text-espresso">Enquiries</h2>
                  <button
                    type="button"
                    onClick={() => loadEnquiries()}
                    className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-ivory px-3 py-1.5 text-xs font-semibold text-espresso hover:border-gold"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Refresh
                  </button>
                </div>

                {/* Status filter pills */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {(['', 'received', 'contacted', 'confirmed', 'closed'] as const).map((st) => (
                    <button
                      key={st || 'all'}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize transition ${
                        statusFilter === st
                          ? 'bg-espresso text-ivory'
                          : 'border border-hairline bg-ivory text-taupe hover:text-espresso'
                      }`}
                    >
                      {st || 'All'}
                    </button>
                  ))}
                </div>

                <div className="mt-4 divide-y divide-hairline">
                  {loadingList && enquiries.length === 0 && (
                    <p className="py-8 text-center text-sm text-stone">Loading enquiries…</p>
                  )}
                  {!loadingList && enquiries.length === 0 && (
                    <p className="py-8 text-center text-sm text-stone">
                      No enquiries found for this filter.
                    </p>
                  )}
                  {enquiries.map((item) => {
                    const isSelected = selectedDetail?.enquiryId === item.enquiryId;
                    return (
                      <button
                        key={item.enquiryId}
                        type="button"
                        onClick={() => openEnquiry(item.enquiryId)}
                        className={`block w-full px-3 py-3.5 text-left transition ${
                          isSelected ? 'rounded-xl bg-linen' : 'hover:bg-ivory'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-espresso">
                            {item.contactName || 'Visitor'}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                              STATUS_BADGE[item.status]
                            }`}
                          >
                            {item.status}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-taupe">
                          {item.serviceType ? SERVICE_TYPE_LABELS[item.serviceType] : item.enquiryId}
                          {item.serviceArea ? ` • ${item.serviceArea}` : ''}
                        </p>
                        <p className="mt-1 tabular-nums text-[11px] text-stone">
                          {formatEdmontonDateTime(item.createdAt)}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {nextCursor && (
                  <button
                    type="button"
                    onClick={() => loadEnquiries(nextCursor, true)}
                    className="mt-4 w-full rounded-full border border-hairline bg-ivory py-2 text-xs font-semibold text-espresso hover:border-gold"
                  >
                    Load older enquiries
                  </button>
                )}
              </div>
            </div>

            {/* Detail column */}
            <div className="lg:col-span-7">
              {!selectedDetail ? (
                <div className="editorial-card flex h-80 items-center justify-center rounded-2xl p-8 text-center text-sm text-stone">
                  Select an enquiry from the list to inspect details, contact the visitor, or
                  confirm an appointment.
                </div>
              ) : (
                <div className="editorial-card rounded-2xl p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-hairline pb-4">
                    <div>
                      <span
                        className={`inline-block rounded-full border px-3 py-0.5 text-xs font-semibold capitalize ${
                          STATUS_BADGE[selectedDetail.status]
                        }`}
                      >
                        {selectedDetail.status} • v{selectedDetail.version}
                      </span>
                      <h3 className="mt-2 font-serif text-2xl font-bold text-espresso">
                        {selectedDetail.contactName}
                      </h3>
                      <p className="mt-0.5 font-mono text-xs text-stone">
                        Ref: {selectedDetail.enquiryId}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openEnquiry(selectedDetail.enquiryId)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-ivory px-3 py-1.5 text-xs font-semibold text-espresso hover:border-gold"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Reload
                    </button>
                  </div>

                  {detailError && (
                    <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 p-3.5 text-xs text-red-900">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
                      <span>{detailError}</span>
                    </div>
                  )}
                  {detailMessage && (
                    <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 p-3.5 text-xs text-emerald-900">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                      <span>{detailMessage}</span>
                    </div>
                  )}

                  {/* One-click contact buttons */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {selectedDetail.contactPhone && (
                      <>
                        <a
                          href={`tel:${cleanPhoneHref(selectedDetail.contactPhone)}`}
                          className="inline-flex items-center gap-1.5 rounded-full bg-espresso px-4 py-2 text-xs font-semibold text-ivory hover:bg-bark"
                        >
                          <Phone className="h-3.5 w-3.5 text-gold" />
                          Call {selectedDetail.contactPhone}
                        </a>
                        <a
                          href={`sms:${cleanPhoneHref(selectedDetail.contactPhone)}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-ivory px-4 py-2 text-xs font-semibold text-espresso hover:border-gold"
                        >
                          <MessageSquare className="h-3.5 w-3.5 text-brass" />
                          SMS
                        </a>
                      </>
                    )}
                    {selectedDetail.contactEmail && (
                      <a
                        href={`mailto:${selectedDetail.contactEmail}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-ivory px-4 py-2 text-xs font-semibold text-espresso hover:border-gold"
                      >
                        <Mail className="h-3.5 w-3.5 text-brass" />
                        {selectedDetail.contactEmail}
                      </a>
                    )}
                  </div>

                  {/* Submitted metadata */}
                  <dl className="mt-5 grid gap-3 rounded-xl border border-hairline bg-ivory/70 p-4 text-xs sm:grid-cols-2">
                    <div>
                      <dt className="font-semibold uppercase tracking-wider text-stone">Service</dt>
                      <dd className="mt-1 font-medium text-espresso">
                        {selectedDetail.serviceType
                          ? SERVICE_TYPE_LABELS[selectedDetail.serviceType]
                          : '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold uppercase tracking-wider text-stone">Received</dt>
                      <dd className="mt-1 tabular-nums text-espresso">
                        {formatEdmontonDateTime(selectedDetail.createdAt)}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold uppercase tracking-wider text-stone">Area</dt>
                      <dd className="mt-1 text-espresso">{selectedDetail.serviceArea || '—'}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold uppercase tracking-wider text-stone">Timing</dt>
                      <dd className="mt-1 text-espresso">
                        {selectedDetail.timingPreference
                          ? TIMING_LABELS[selectedDetail.timingPreference]
                          : '—'}
                      </dd>
                    </div>
                    {selectedDetail.message && (
                      <div className="sm:col-span-2">
                        <dt className="font-semibold uppercase tracking-wider text-stone">Note</dt>
                        <dd className="mt-1 whitespace-pre-wrap text-sm text-espresso">
                          {selectedDetail.message}
                        </dd>
                      </div>
                    )}
                  </dl>

                  {/* Confirmed details display */}
                  {selectedDetail.status === 'confirmed' && (
                    <div className="mt-5 rounded-xl border border-emerald-300 bg-emerald-50/70 p-4 text-xs text-emerald-950">
                      <p className="font-semibold uppercase tracking-wider text-emerald-800">
                        Confirmed Appointment (Edmonton Time)
                      </p>
                      <p className="mt-1.5">
                        <strong>When:</strong> {formatEdmontonDateTime(selectedDetail.scheduledAt)}
                      </p>
                      <p className="mt-1">
                        <strong>Where:</strong> {selectedDetail.meetingLocation}
                      </p>
                      <p className="mt-1">
                        <strong>Agreed Fee:</strong>{' '}
                        {formatCadFromCents(selectedDetail.agreedFeeCadCents)}
                      </p>
                    </div>
                  )}

                  {/* Workflow action buttons following PRD state machine */}
                  {selectedDetail.status === 'received' && (
                    <div className="mt-6 flex flex-wrap gap-3 border-t border-hairline pt-5">
                      <button
                        type="button"
                        disabled={updatingStatus}
                        onClick={() => transitionEnquiry('contacted')}
                        className="rounded-full bg-espresso px-5 py-2.5 text-xs font-semibold text-ivory hover:bg-bark disabled:opacity-50"
                      >
                        Mark as Contacted
                      </button>
                      <button
                        type="button"
                        disabled={updatingStatus}
                        onClick={() => transitionEnquiry('closed')}
                        className="rounded-full border border-hairline bg-ivory px-5 py-2.5 text-xs font-semibold text-taupe hover:border-red-300 hover:text-red-800 disabled:opacity-50"
                      >
                        Close Enquiry
                      </button>
                    </div>
                  )}

                  {selectedDetail.status === 'contacted' && (
                    <div className="mt-6 space-y-4 border-t border-hairline pt-5">
                      <h4 className="font-serif text-lg font-bold text-espresso">
                        Confirm Appointment
                      </h4>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-semibold text-bark">
                            Agreed Date &amp; Time (Edmonton) *
                          </label>
                          <input
                            type="datetime-local"
                            value={confirmDateTime}
                            onChange={(e) => setConfirmDateTime(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-hairline bg-ivory px-3 py-2 text-sm text-espresso"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-bark">
                            Agreed Total Fee (CAD $) *
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="40.00"
                            value={confirmFeeDollars}
                            onChange={(e) => setConfirmFeeDollars(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-hairline bg-ivory px-3 py-2 text-sm text-espresso"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-bark">
                            Agreed Meeting Location *
                          </label>
                          <input
                            type="text"
                            placeholder="e.g., Client residence in Sherwood Park"
                            value={confirmLocation}
                            onChange={(e) => setConfirmLocation(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-hairline bg-ivory px-3 py-2 text-sm text-espresso"
                          />
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          disabled={updatingStatus}
                          onClick={() => transitionEnquiry('confirmed')}
                          className="rounded-full bg-espresso px-5 py-2.5 text-xs font-semibold text-ivory hover:bg-bark disabled:opacity-50"
                        >
                          Save &amp; Confirm Appointment
                        </button>
                        <button
                          type="button"
                          disabled={updatingStatus}
                          onClick={() => transitionEnquiry('closed')}
                          className="rounded-full border border-hairline bg-ivory px-5 py-2.5 text-xs font-semibold text-taupe hover:border-red-300 hover:text-red-800 disabled:opacity-50"
                        >
                          Close Without Booking
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: WEBSITE CONTENT & PROFILE (Owner only) */}
        {activeTab === 'content' && staff.role === 'owner' && settings && (
          <div className="grid gap-8 lg:grid-cols-12">
            <form onSubmit={saveSiteSettings} className="editorial-card rounded-2xl p-6 lg:col-span-6">
              <h2 className="font-serif text-xl font-bold text-espresso">Business Details &amp; SEO</h2>
              <div className="mt-4 space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-bark">Business Name</label>
                  <input
                    type="text"
                    value={settings.businessName}
                    onChange={(e) => setSettings({ ...settings, businessName: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-hairline bg-ivory px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-bark">Tagline</label>
                  <input
                    type="text"
                    value={settings.tagline || ''}
                    onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-hairline bg-ivory px-3.5 py-2 text-sm"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-bark">Contact Phone</label>
                    <input
                      type="text"
                      value={settings.contactPhone}
                      onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-hairline bg-ivory px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-bark">Contact Email</label>
                    <input
                      type="email"
                      value={settings.contactEmail}
                      onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-hairline bg-ivory px-3.5 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-bark">Service Area Text</label>
                  <input
                    type="text"
                    value={settings.serviceAreaText || ''}
                    onChange={(e) => setSettings({ ...settings, serviceAreaText: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-hairline bg-ivory px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-bark">
                    SEO Meta Title (max 60 chars)
                  </label>
                  <input
                    type="text"
                    maxLength={60}
                    value={settings.seo.metaTitle || ''}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        seo: { ...settings.seo, metaTitle: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-hairline bg-ivory px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-bark">
                    SEO Meta Description (max 160 chars)
                  </label>
                  <textarea
                    rows={2}
                    maxLength={160}
                    value={settings.seo.metaDescription || ''}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        seo: { ...settings.seo, metaDescription: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-hairline bg-ivory px-3.5 py-2 text-sm"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold text-bark">Facebook HTTPS URL</label>
                    <input
                      type="url"
                      placeholder="https://..."
                      value={settings.socialLinks.facebook || ''}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          socialLinks: { ...settings.socialLinks, facebook: e.target.value || null },
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-hairline bg-ivory px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-bark">Google Business URL</label>
                    <input
                      type="url"
                      placeholder="https://..."
                      value={settings.socialLinks.google || ''}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          socialLinks: { ...settings.socialLinks, google: e.target.value || null },
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-hairline bg-ivory px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-bark">LinkedIn HTTPS URL</label>
                    <input
                      type="url"
                      placeholder="https://..."
                      value={settings.socialLinks.linkedin || ''}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          socialLinks: { ...settings.socialLinks, linkedin: e.target.value || null },
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-hairline bg-ivory px-3 py-2 text-xs"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="mt-2 rounded-full bg-espresso px-6 py-2.5 text-xs font-semibold text-ivory hover:bg-bark"
                >
                  Save Website Settings
                </button>
              </div>
            </form>

            {/* Profile entries manager */}
            <div className="editorial-card rounded-2xl p-6 lg:col-span-6">
              <h2 className="font-serif text-xl font-bold text-espresso">
                Consultant Profile Entries
              </h2>
              <form onSubmit={addProfileEntry} className="mt-4 space-y-2.5 rounded-xl bg-ivory p-4">
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <select
                    value={newEntrySection}
                    onChange={(e) => setNewEntrySection(e.target.value as ProfileSection)}
                    className="rounded-xl border border-hairline bg-cream px-3 py-2 text-xs font-semibold text-espresso"
                  >
                    <option value="education">Education</option>
                    <option value="certifications">Certifications</option>
                    <option value="projects">Projects</option>
                    <option value="volunteering">Volunteering &amp; NAIT Mentorship</option>
                  </select>
                  <input
                    type="number"
                    placeholder="Year (e.g. 2025)"
                    value={newEntryYear}
                    onChange={(e) => setNewEntryYear(e.target.value)}
                    className="rounded-xl border border-hairline bg-cream px-3 py-2 text-xs"
                  />
                </div>
                <input
                  type="text"
                  required
                  placeholder="Title (e.g., B.Sc. / COR Readiness Lead)"
                  value={newEntryTitle}
                  onChange={(e) => setNewEntryTitle(e.target.value)}
                  className="w-full rounded-xl border border-hairline bg-cream px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Organisation (e.g., NAIT)"
                  value={newEntryOrg}
                  onChange={(e) => setNewEntryOrg(e.target.value)}
                  className="w-full rounded-xl border border-hairline bg-cream px-3 py-2 text-xs"
                />
                <textarea
                  rows={2}
                  placeholder="Short summary..."
                  value={newEntrySummary}
                  onChange={(e) => setNewEntrySummary(e.target.value)}
                  className="w-full rounded-xl border border-hairline bg-cream px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-full bg-espresso px-4 py-2 text-xs font-semibold text-ivory hover:bg-bark"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Profile Entry
                </button>
              </form>

              <div className="mt-5 space-y-4">
                {profile &&
                  (['education', 'certifications', 'projects', 'volunteering'] as ProfileSection[]).map(
                    (sec) => (
                      <div key={sec}>
                        <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-brass">
                          {sec}
                        </h3>
                        <ul className="mt-2 space-y-2">
                          {(profile[sec] || []).map((entry) => (
                            <li
                              key={entry.id}
                              className="flex items-start justify-between gap-3 rounded-xl border border-hairline bg-ivory/70 p-3 text-xs"
                            >
                              <div>
                                <p className="font-semibold text-espresso">
                                  {entry.title}{' '}
                                  {entry.year ? <span className="text-stone">({entry.year})</span> : null}
                                </p>
                                {entry.organisation && (
                                  <p className="text-taupe">{entry.organisation}</p>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={() => deleteProfileEntry(entry)}
                                aria-label={`Delete ${entry.title}`}
                                className="rounded-lg p-1.5 text-stone hover:bg-red-50 hover:text-red-700"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )
                  )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SERVICES (Owner only) */}
        {activeTab === 'services' && staff.role === 'owner' && (
          <div className="space-y-4">
            {services.map((srv, idx) => (
              <div key={srv.serviceType} className="editorial-card rounded-2xl p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold uppercase text-brass">
                    {srv.serviceType}
                  </span>
                  <label className="flex items-center gap-2 text-xs font-medium text-bark">
                    <input
                      type="checkbox"
                      checked={srv.isVisible}
                      onChange={(e) => {
                        const copy = [...services];
                        copy[idx] = { ...srv, isVisible: e.target.checked };
                        setServices(copy);
                      }}
                    />
                    Visible on public site
                  </label>
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-bark">Display Name</label>
                    <input
                      type="text"
                      value={srv.displayName}
                      onChange={(e) => {
                        const copy = [...services];
                        copy[idx] = { ...srv, displayName: e.target.value };
                        setServices(copy);
                      }}
                      className="mt-1 w-full rounded-xl border border-hairline bg-ivory px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-bark">
                      Starting Price (CAD cents, e.g. 2500 = $25; blank = Quoted on enquiry)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={srv.startingPriceCadCents ?? ''}
                      onChange={(e) => {
                        const copy = [...services];
                        copy[idx] = {
                          ...srv,
                          startingPriceCadCents:
                            e.target.value === '' ? null : Number(e.target.value),
                        };
                        setServices(copy);
                      }}
                      className="mt-1 w-full rounded-xl border border-hairline bg-ivory px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-bark">Description</label>
                    <textarea
                      rows={2}
                      value={srv.description || ''}
                      onChange={(e) => {
                        const copy = [...services];
                        copy[idx] = { ...srv, description: e.target.value };
                        setServices(copy);
                      }}
                      className="mt-1 w-full rounded-xl border border-hairline bg-ivory px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => saveService(srv)}
                  className="mt-3 rounded-full bg-espresso px-5 py-2 text-xs font-semibold text-ivory hover:bg-bark"
                >
                  Save Service
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
