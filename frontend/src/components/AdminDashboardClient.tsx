'use client';

import { PageContentEditor } from './PageContentEditor';

import { useCallback, useEffect, useRef, useState } from 'react';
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
  edmontonAppointmentInstant,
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

export function AdminDashboardClient() {
  const router = useRouter();
  const [staff, setStaff] = useState<StaffMe | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState<'enquiries' | 'content' | 'services'>('enquiries');

  useEffect(() => {
    function syncTab() {
      const tab = location.hash.slice(1);
      setActiveTab(tab === 'content' || tab === 'services' ? tab : 'enquiries');
    }
    syncTab();
    window.addEventListener('hashchange', syncTab);
    return () => window.removeEventListener('hashchange', syncTab);
  }, []);
  const listRequest = useRef<AbortController | null>(null);
  const detailRequest = useRef<AbortController | null>(null);
  const currentId = useRef('');
  const [listError, setListError] = useState('');
  const [authError, setAuthError] = useState('');
  const [editingEntry, setEditingEntry] = useState<ProfileEntry | null>(null);
  const [sortOrder, setSortOrder] = useState('0');
  const [profileErrors, setProfileErrors] = useState<Record<string,string>>({});
  const [priceDraft, setPriceDraft] = useState<Record<string,string>>({});
  // Enquiries state
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [enquiries, setEnquiries] = useState<EnquiryListItem[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loadingList, setLoadingList] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState<EnquiryDetail | null>(null);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [detailMessage, setDetailMessage] = useState<string | null>(null);
  const [listMessage, setListMessage] = useState('');

  // Confirm appointment inputs
  const [confirmDateTime, setConfirmDateTime] = useState('');
  const [confirmLocation, setConfirmLocation] = useState('');
  const [confirmFeeDollars, setConfirmFeeDollars] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [deletingEnquiry, setDeletingEnquiry] = useState(false);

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
      listRequest.current?.abort();
      const controller = new AbortController();
      listRequest.current = controller;
      setLoadingList(true);
      setListError('');
      setListMessage('');
      try {
        const params = new URLSearchParams();
        if (statusFilter) params.set('status', statusFilter);
        if (cursor) params.set('cursor', cursor);
        const qs = params.toString() ? `?${params.toString()}` : '';
        const res = await fetch(`${API_BASE}/api/v1/enquiries${qs}`, { credentials: 'include', signal: controller.signal });
        if (res.status === 401) {
          router.replace('/admin/login');
          return;
        }
        const data = await res.json();
        if (controller.signal.aborted) return;
        if (!res.ok || !Array.isArray(data.items)) throw new Error();
        if (!append && currentId.current && !data.items.some((item: EnquiryListItem) => item.enquiryId === currentId.current)) {
          detailRequest.current?.abort();
          currentId.current = '';
          setSelectedDetail(null);
          setDetailError(null);
        }
        setEnquiries((prev) => (append ? [...prev, ...(data.items || [])] : data.items || []));
        setNextCursor(data.nextCursor ?? null);
      } catch {
        if (!controller.signal.aborted) setListError('Could not load enquiries. Use Refresh to retry.');
      } finally {
        if (!controller.signal.aborted) setLoadingList(false);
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
    if (srvRes.status === 401) { router.replace('/admin/login'); return; }
    if (!sRes.ok || !pRes.ok || !srvRes.ok) throw new Error('Unable to load the editor.');
    setSettings(await sRes.json());
    setProfile(await pRes.json());
    setServices((await srvRes.json()).items);
  }, [router]);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/api/v1/auth/me`, { credentials: 'include' });
        if (res.status === 401) {
          router.replace('/admin/login');
          return;
        }
        if (!res.ok) throw new Error();
        const me = (await res.json()) as StaffMe;
        setStaff(me);
      } catch {
        setAuthError('Unable to check your session.');
      } finally {
        setLoadingAuth(false);
      }
    })();
  }, [router]);

  useEffect(() => {
    if (!staff) return;
    loadEnquiries();
    return () => { listRequest.current?.abort(); detailRequest.current?.abort(); };
  }, [staff, loadEnquiries]);
  useEffect(() => {
    if (staff?.role === 'owner') loadOwnerResources().catch(() => setContentMsg('Unable to load the content editor. Reload to retry.'));
  }, [staff, loadOwnerResources]);

  async function openEnquiry(enquiryId: string) {
    setDetailError(null);
    setDetailMessage(null);
    detailRequest.current?.abort();
    const controller = new AbortController();
    detailRequest.current = controller;
    currentId.current = enquiryId;
    setSelectedDetail(null);
    try {
    const res = await fetch(`${API_BASE}/api/v1/enquiries/${enquiryId}`, {
      credentials: 'include', signal: controller.signal,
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
    if (controller.signal.aborted) return;
    setSelectedDetail(detail);
    setConfirmLocation(detail.meetingLocation || '');
    setConfirmFeeDollars(
      detail.agreedFeeCadCents !== undefined ? String(detail.agreedFeeCadCents / 100) : ''
    );
    setConfirmDateTime('');
    } catch { if (!controller.signal.aborted) setDetailError('Unable to load enquiry details. Select the enquiry again to retry.'); }
  }

  async function transitionEnquiry(nextStatus: EnquiryStatus) {
    if (!selectedDetail) return;
    if (nextStatus === 'closed' && !window.confirm(`Permanently close enquiry ${selectedDetail.enquiryId} for ${selectedDetail.contactName}? It cannot be reopened.`)) return;
    setUpdatingStatus(true);
    setDetailError(null);
    setDetailMessage(null);

    const body: Record<string, unknown> = {
      version: selectedDetail.version,
      status: nextStatus,
    };

    if (nextStatus === 'confirmed') {
      const feeNum = Number(confirmFeeDollars);
      const instant = edmontonAppointmentInstant(confirmDateTime);
      if (!confirmFeeDollars.trim() || !confirmDateTime || !confirmLocation.trim() || !Number.isFinite(feeNum) || feeNum < 0 || !/^\d+(\.\d{1,2})?$/.test(confirmFeeDollars)) {
        setDetailError(
          'To confirm, provide an Edmonton date/time, agreed meeting location, and agreed fee in CAD.'
        );
        setUpdatingStatus(false);
        return;
      }
      if (!instant) {
        setDetailError('Choose an unambiguous Edmonton time outside the daylight-saving clock change.');
        setUpdatingStatus(false);
        return;
      }
      body.scheduledAt = instant;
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

      if (res.status === 401) { router.replace('/admin/login'); return; }
      if (currentId.current !== selectedDetail.enquiryId) return;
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
      setSelectedDetail(statusFilter && statusFilter !== data.status ? null : data as EnquiryDetail);
      setDetailMessage(`Status updated to ${data.status}.`);
      loadEnquiries();
    } catch { setDetailError('Unable to update this enquiry. Reload its details before retrying.'); }
    finally {
      setUpdatingStatus(false);
    }
  }

  async function deleteEnquiry() {
    if (!selectedDetail || staff?.role !== 'owner') return;
    const enquiry = selectedDetail;
    if (!window.confirm(`Permanently delete ${enquiry.contactName}'s enquiry and contact details? This cannot be undone.`)) return;

    setDeletingEnquiry(true);
    setDetailError(null);
    try {
      const res = await fetch(`${API_BASE}/api/v1/enquiries/${enquiry.enquiryId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.status === 401) {
        router.replace('/admin/login');
        return;
      }
      if (res.status === 403) {
        setDetailError('Only owners can permanently delete enquiries.');
        return;
      }
      if (res.status === 404) {
        setDetailError('This enquiry no longer exists. Refresh the list and try again.');
        return;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setDetailError(data.message || 'Could not delete this enquiry. Try again.');
        return;
      }

      if (currentId.current === enquiry.enquiryId) {
        detailRequest.current?.abort();
        currentId.current = '';
        setSelectedDetail(null);
      }
      await loadEnquiries();
      setListMessage(`Enquiry for ${enquiry.contactName} was permanently deleted.`);
    } catch {
      setDetailError('Connection failed. The enquiry may still exist; refresh the list before retrying.');
    } finally {
      setDeletingEnquiry(false);
    }
  }

  async function ownerRequest(url: string, options: RequestInit) {
    try {
      const res = await fetch(url, { ...options, credentials: 'include' });
      if (res.ok) return res;
      if (res.status === 401) { router.replace('/admin/login'); return; }
      const data = await res.json().catch(() => ({}));
      if (data.fields && url.includes('/profile/')) setProfileErrors(data.fields);
      setContentMsg(Object.values(data.fields || {}).join(' ') || data.message || 'Save failed. Reload the latest version and retry.');
    } catch { setContentMsg('Connection failed. Your draft is still on this page.'); }
  }

  async function saveSiteSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setContentMsg(null);
    const res = await ownerRequest(`${API_BASE}/api/v1/site-settings`, {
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
        businessHours: settings.businessHours,
        socialLinks: settings.socialLinks,
        seo: settings.seo,
        pageContent: settings.pageContent,
      }),
    });
    if (res) {
      const data = await res.json();
      setSettings(data as SiteSettings);
      setContentMsg('Website settings saved successfully.');
    }
  }

  async function addProfileEntry(e: React.FormEvent) {
    e.preventDefault();
    setProfileErrors({});
    setContentMsg(null);
    const res = await ownerRequest(`${API_BASE}/api/v1/profile/${newEntrySection}${editingEntry ? '/' + editingEntry.id : ''}`, {
      method: editingEntry ? 'PATCH' : 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        version: editingEntry?.version, sortOrder: Number(sortOrder),
        title: newEntryTitle.trim(),
        organisation: newEntryOrg.trim() || null,
        year: newEntryYear ? Number(newEntryYear) : null,
        summary: newEntrySummary.trim() || null,
      }),
    });
    if (res) {
      const saved: ProfileEntry = await res.json();
      setProfile(prev => prev && { ...prev, [saved.section]: [...prev[saved.section].filter(e => e.id !== saved.id), saved].sort((a,b) => a.sortOrder - b.sortOrder || (b.year ?? 0) - (a.year ?? 0)) });
      setEditingEntry(null);
      setSortOrder('0');
      setNewEntryTitle('');
      setNewEntryOrg('');
      setNewEntryYear('');
      setNewEntrySummary('');
      setContentMsg('Profile entry saved.');
    }
  }

  async function deleteProfileEntry(entry: ProfileEntry) {
    const res = await ownerRequest(`${API_BASE}/api/v1/profile/${entry.section}/${entry.id}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    if (res?.status === 204) {
      setProfile(prev => prev && { ...prev, [entry.section]: prev[entry.section].filter(item => item.id !== entry.id) });
    }
  }

  async function saveService(srv: ServiceItem) {
    setContentMsg(null);
    const price = priceDraft[srv.serviceType];
    if (price && (!/^\d+(\.\d{1,2})?$/.test(price) || Number(price) > 1000000)) {
      setContentMsg('Enter a nonnegative CAD price with up to two decimal places, or clear it to quote on enquiry.');
      return;
    }
    const res = await ownerRequest(`${API_BASE}/api/v1/services/${srv.serviceType}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        version: srv.version,
        displayName: srv.displayName,
        description: srv.description,
        startingPriceCadCents: priceDraft[srv.serviceType] === undefined ? srv.startingPriceCadCents : priceDraft[srv.serviceType] === '' ? null : Math.round(Number(priceDraft[srv.serviceType]) * 100),
        documentExamples: srv.documentExamples,
        isVisible: srv.isVisible,
      }),
    });
    if (res) {
      const saved = await res.json() as ServiceItem;
      setServices(prev => prev.map(item => item.serviceType === saved.serviceType ? saved : item));
      setPriceDraft(prev => { const next = { ...prev }; delete next[saved.serviceType]; return next; });
      setContentMsg('Service saved.');
    }
  }

  async function handleLogout() {
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/logout`, { method: 'POST', credentials: 'include' });
      if (res.ok || res.status === 401) { router.replace('/admin/login'); return; }
    } catch {}
    setContentMsg('Sign-out failed. Please retry.');
  }

  if (loadingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ivory text-sm text-taupe">
        Checking staff session…
      </div>
    );
  }

  if (!staff) return authError ? <main className="p-8" role="alert">{authError} <button onClick={() => location.reload()}>Retry</button></main> : null;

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
        <div className="mx-auto flex max-w-7xl flex-wrap gap-2 px-6 pb-3">
          <button
            type="button"
            aria-pressed={activeTab === 'enquiries'} onClick={() => { location.hash = 'enquiries'; }}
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
                aria-pressed={activeTab === 'content'} onClick={() => { location.hash = 'content'; }}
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
                aria-pressed={activeTab === 'services'} onClick={() => { location.hash = 'services'; }}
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

      <main className="mx-auto max-w-7xl px-3 sm:px-6 py-8">
        {contentMsg && (
          <div role="status" className="mb-6 flex items-center gap-2 rounded-xl border border-gold/40 bg-cream px-4 py-3 text-sm text-espresso">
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
                      aria-pressed={statusFilter === st}
                      disabled={updatingStatus || deletingEnquiry}
                      onClick={() => {
                        if (statusFilter === st) return;
                        listRequest.current?.abort();
                        detailRequest.current?.abort();
                        currentId.current = '';
                        setSelectedDetail(null); setDetailError(null); setNextCursor(null);
                        setEnquiries([]); setLoadingList(true); setStatusFilter(st);
                      }}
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
                  {listMessage && <p role="status" className="py-2 text-sm text-emerald-800">{listMessage}</p>}
                  {listError && <p role="alert" className="py-3 text-red-800">{listError}</p>}
                  {!listError && !loadingList && enquiries.length === 0 && (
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
                        disabled={updatingStatus || deletingEnquiry} onClick={() => openEnquiry(item.enquiryId)}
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
                    disabled={loadingList || deletingEnquiry}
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
              {!selectedDetail && detailError && <p role="alert">{detailError}</p>}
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
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={deletingEnquiry}
                        onClick={() => openEnquiry(selectedDetail.enquiryId)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-ivory px-3 py-1.5 text-xs font-semibold text-espresso hover:border-gold disabled:opacity-50"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Reload
                      </button>
                      {staff?.role === 'owner' && (
                        <button
                          type="button"
                          disabled={updatingStatus || deletingEnquiry}
                          onClick={deleteEnquiry}
                          className="inline-flex items-center gap-1.5 rounded-full border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-800 hover:border-red-500 disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          {deletingEnquiry ? 'Deleting…' : 'Delete enquiry'}
                        </button>
                      )}
                    </div>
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
                        disabled={updatingStatus || deletingEnquiry}
                        onClick={() => transitionEnquiry('contacted')}
                        className="rounded-full bg-espresso px-5 py-2.5 text-xs font-semibold text-ivory hover:bg-bark disabled:opacity-50"
                      >
                        Mark as Contacted
                      </button>
                      <button
                        type="button"
                        disabled={updatingStatus || deletingEnquiry}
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
                          <label htmlFor="agreed-date-amp-time-edmonton" className="block text-xs font-semibold text-bark">
                            Agreed Date &amp; Time (Edmonton) *
                          </label>
                          <input id="agreed-date-amp-time-edmonton"
                            type="datetime-local"
                            value={confirmDateTime}
                            onChange={(e) => setConfirmDateTime(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-hairline bg-ivory px-3 py-2 text-sm text-espresso"
                          />
                        </div>
                        <div>
                          <label htmlFor="agreed-total-fee-cad" className="block text-xs font-semibold text-bark">
                            Agreed Total Fee (CAD $) *
                          </label>
                          <input id="agreed-total-fee-cad"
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
                          <label htmlFor="agreed-meeting-location" className="block text-xs font-semibold text-bark">
                            Agreed Meeting Location *
                          </label>
                          <input id="agreed-meeting-location"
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
                          disabled={updatingStatus || deletingEnquiry}
                          onClick={() => transitionEnquiry('confirmed')}
                          className="rounded-full bg-espresso px-5 py-2.5 text-xs font-semibold text-ivory hover:bg-bark disabled:opacity-50"
                        >
                          Save &amp; Confirm Appointment
                        </button>
                        <button
                          type="button"
                          disabled={updatingStatus || deletingEnquiry}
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
            <form onSubmit={saveSiteSettings} className="editorial-card rounded-2xl min-w-0 p-4 sm:p-6 lg:col-span-6">
              <h2 className="font-serif text-xl font-bold text-espresso">Business Details &amp; SEO</h2>
              <div className="mt-4 space-y-3">
                <div>
                  <label htmlFor="business-name" className="block text-xs font-semibold text-bark">Business Name</label>
                  <input id="business-name"
                    type="text"
                    value={settings.businessName}
                    onChange={(e) => setSettings({ ...settings, businessName: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-hairline bg-ivory px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="tagline" className="block text-xs font-semibold text-bark">Tagline</label>
                  <input id="tagline"
                    type="text"
                    value={settings.tagline || ''}
                    onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-hairline bg-ivory px-3.5 py-2 text-sm"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-phone" className="block text-xs font-semibold text-bark">Contact Phone</label>
                    <input id="contact-phone"
                      type="text"
                      value={settings.contactPhone}
                      onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-hairline bg-ivory px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-semibold text-bark">Contact Email</label>
                    <input id="contact-email"
                      type="email"
                      value={settings.contactEmail}
                      onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-hairline bg-ivory px-3.5 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="service-area-text" className="block text-xs font-semibold text-bark">Service Area Text</label>
                  <input id="service-area-text"
                    type="text"
                    value={settings.serviceAreaText || ''}
                    onChange={(e) => setSettings({ ...settings, serviceAreaText: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-hairline bg-ivory px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="seo-meta-title-max-chars" className="block text-xs font-semibold text-bark">
                    SEO Meta Title (max 60 chars)
                  </label>
                  <input id="seo-meta-title-max-chars"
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
                  <label htmlFor="seo-meta-description-max-chars" className="block text-xs font-semibold text-bark">
                    SEO Meta Description (max 160 chars)
                  </label>
                  <textarea id="seo-meta-description-max-chars"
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
                    <label htmlFor="facebook-https-url" className="block text-xs font-semibold text-bark">Facebook HTTPS URL</label>
                    <input id="facebook-https-url"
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
                    <label htmlFor="google-business-url" className="block text-xs font-semibold text-bark">Google Business URL</label>
                    <input id="google-business-url"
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
                    <label htmlFor="linkedin-https-url" className="block text-xs font-semibold text-bark">LinkedIn HTTPS URL</label>
                    <input id="linkedin-https-url"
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
                <fieldset><legend className="font-semibold">Business hours</legend>
                  {Array.from(new Set(['monday','tuesday','wednesday','thursday','friday','saturday','sunday', ...Object.keys(settings.businessHours || {})])).map(day =>
                    <label key={day} className="mt-2 block text-xs capitalize">{day}
                      <input className="mt-1 block w-full rounded-xl border px-3 py-2" value={settings.businessHours?.[day] || ''} onChange={e => setSettings({...settings, businessHours: {...settings.businessHours, [day]: e.target.value}})} />
                    </label>)}
                </fieldset>
                <PageContentEditor settings={settings} onChange={pageContent => setSettings({ ...settings, pageContent })} />
                <button
                  type="submit"
                  className="mt-2 rounded-full bg-espresso px-6 py-2.5 text-xs font-semibold text-ivory hover:bg-bark"
                >
                  Save Website Settings
                </button>
              </div>
            </form>

            {/* Profile entries manager */}
            <div className="editorial-card rounded-2xl min-w-0 p-4 sm:p-6 lg:col-span-6">
              <h2 className="font-serif text-xl font-bold text-espresso">
                Consultant Profile Entries
              </h2>
              <form id="profile-editor" onSubmit={addProfileEntry} className="mt-4 space-y-2.5 rounded-xl bg-ivory p-4">
                <div className="grid gap-2.5">
                  <label htmlFor="profile-section" className="block text-xs">Section{profileErrors.section && <span role="alert" className="block text-red-800">{profileErrors.section}</span>}</label>
                  <select id="profile-section"
                    disabled={Boolean(editingEntry)} value={newEntrySection}
                    onChange={(e) => setNewEntrySection(e.target.value as ProfileSection)}
                    className="min-w-0 w-full rounded-xl border border-hairline bg-cream px-3 py-2 text-xs font-semibold text-espresso"
                  >
                    <option value="education">Education</option>
                    <option value="certifications">Certifications</option>
                    <option value="projects">Projects</option>
                    <option value="volunteering">Volunteering &amp; NAIT Mentorship</option>
                  </select>
                  <label htmlFor="profile-year" className="block text-xs">Year{profileErrors.year && <span role="alert" className="block text-red-800">{profileErrors.year}</span>}</label>
                  <input id="profile-year"
                    type="number"
                    placeholder="Year (e.g. 2025)"
                    value={newEntryYear}
                    onChange={(e) => setNewEntryYear(e.target.value)}
                    className="rounded-xl border border-hairline bg-cream px-3 py-2 text-xs"
                  />
                </div>
                <label htmlFor="profile-title" className="block text-xs">Title{profileErrors.title && <span role="alert" className="block text-red-800">{profileErrors.title}</span>}</label>
                  <input id="profile-title"
                  type="text"
                  required
                  placeholder="Title (e.g., B.Sc. / COR Readiness Lead)"
                  value={newEntryTitle}
                  onChange={(e) => setNewEntryTitle(e.target.value)}
                  className="w-full rounded-xl border border-hairline bg-cream px-3 py-2 text-xs"
                />
                <label htmlFor="profile-organisation" className="block text-xs">Organisation{profileErrors.organisation && <span role="alert" className="block text-red-800">{profileErrors.organisation}</span>}</label>
                  <input id="profile-organisation"
                  type="text"
                  placeholder="Organisation (e.g., NAIT)"
                  value={newEntryOrg}
                  onChange={(e) => setNewEntryOrg(e.target.value)}
                  className="w-full rounded-xl border border-hairline bg-cream px-3 py-2 text-xs"
                />
                <label htmlFor="profile-summary" className="block text-xs">Summary{profileErrors.summary && <span role="alert" className="block text-red-800">{profileErrors.summary}</span>}</label>
                  <textarea id="profile-summary"
                  rows={2}
                  placeholder="Short summary..."
                  value={newEntrySummary}
                  onChange={(e) => setNewEntrySummary(e.target.value)}
                  className="w-full rounded-xl border border-hairline bg-cream px-3 py-2 text-xs"
                />
                <label className="block text-xs">Display order (lowest first)
                  <input type="number" min="0" max="1000" required value={sortOrder} onChange={e => setSortOrder(e.target.value)} className="mt-1 block w-full rounded-xl border px-3 py-2" />
                </label>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-full bg-espresso px-4 py-2 text-xs font-semibold text-ivory hover:bg-bark"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {editingEntry ? 'Save profile entry' : 'Add Profile Entry'}
                </button>
                {editingEntry && <button type="button" onClick={() => { setEditingEntry(null); setNewEntryTitle(''); setNewEntryOrg(''); setNewEntryYear(''); setNewEntrySummary(''); setSortOrder('0'); setProfileErrors({}); }}>Cancel edit</button>}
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
                              className="flex flex-wrap items-start justify-between gap-3 break-words rounded-xl border border-hairline bg-ivory/70 p-3 text-xs"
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
                              <button type="button" aria-label={`Edit ${entry.title}`} className="underline" onClick={() => {
                                setEditingEntry(entry); setNewEntrySection(entry.section); setNewEntryTitle(entry.title);
                                setNewEntryOrg(entry.organisation || ''); setNewEntrySummary(entry.summary || '');
                                setNewEntryYear(entry.year?.toString() || ''); setSortOrder(String(entry.sortOrder)); setProfileErrors({});
                                document.getElementById('profile-title')?.focus();
                              }}>Edit</button>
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
              <div role="group" aria-label={srv.displayName} key={srv.serviceType} className="editorial-card rounded-2xl p-5">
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
                    <label htmlFor={`display-name-${srv.serviceType}`} className="block text-xs font-semibold text-bark">Display Name</label>
                    <input id={`display-name-${srv.serviceType}`}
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
                    <label htmlFor={`starting-price-in-cad-leave-blank-for-a-quote-${srv.serviceType}`} className="block text-xs font-semibold text-bark">
                      Starting price in CAD (leave blank for a quote)
                    </label>
                    <input id={`starting-price-in-cad-leave-blank-for-a-quote-${srv.serviceType}`}
                      type="number"
                      min="0"
                      step="0.01"
                      value={priceDraft[srv.serviceType] ?? (srv.startingPriceCadCents === null ? '' : (srv.startingPriceCadCents / 100).toFixed(2))}
                      onChange={e => setPriceDraft(prev => ({...prev, [srv.serviceType]: e.target.value}))}
                      className="mt-1 w-full rounded-xl border border-hairline bg-ivory px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor={`description-${srv.serviceType}`} className="block text-xs font-semibold text-bark">Description</label>
                    <textarea id={`description-${srv.serviceType}`}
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
                <label className="mt-3 block text-xs font-semibold">Document examples
                  <textarea className="mt-1 block w-full rounded-xl border px-3 py-2" value={srv.documentExamples || ''} onChange={e => setServices(services.map((item,i) => i === idx ? {...item, documentExamples:e.target.value} : item))} />
                </label>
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
