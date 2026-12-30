import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  Lock,
  LogOut,
  MessageCircle,
  Phone,
  RefreshCw,
  Save,
  Search,
} from 'lucide-react';
import { Logo } from './ui/Logo';
import type {
  AnalyticsSummaryItem,
  LeadStatus,
  TripEnquiryRecord,
} from '../types';

interface AdminDashboardProps {
  onExitAdmin: () => void;
}

const LEAD_STATUSES: LeadStatus[] = ['New', 'Contacted', 'Follow-up', 'Closed'];

type ReplyDraftKey = 'first_reply' | 'quote_ready' | 'follow_up';

const REPLY_DRAFT_LABELS: Array<{ key: ReplyDraftKey; label: string }> = [
  { key: 'first_reply', label: 'First reply' },
  { key: 'quote_ready', label: 'Quote ready' },
  { key: 'follow_up', label: 'Follow-up' },
];

function buildReplyDraft(lead: TripEnquiryRecord, draftKey: ReplyDraftKey): string {
  const refPrefix = lead.referenceId ? ` (Ref ${lead.referenceId})` : '';
  const hotelContext =
    lead.mode === 'hotel' && lead.hotelOrLink && lead.hotelOrLink !== 'Help me choose'
      ? ` for ${lead.hotelOrLink}`
      : ` in ${lead.destination}`;

  if (draftKey === 'quote_ready') {
    return `Hello ${lead.name}, your written like-for-like quote${refPrefix}${hotelContext} (${lead.timing}, ${lead.nights} nights) is ready. Sharing the room total with breakfast, taxes, and cancellation deadline below. Please let me know which option you prefer.`;
  }
  if (draftKey === 'follow_up') {
    return `Hello ${lead.name}, checking in on your ${lead.destination} quote${refPrefix} (${lead.timing}). Happy to adjust room categories, meal preferences, or dates if plans have shifted — no pressure either way.`;
  }
  return `Hello ${lead.name}, thank you for writing to Finer Detours${refPrefix}. I have your ${lead.destination} request (${lead.timing}, ${lead.nights} nights, ${lead.adults} adults${lead.children ? `, ${lead.children} children` : ''}). Checking like-for-like rates now and will revert within 2 to 4 working hours.`;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onExitAdmin,
}) => {
  // Keep admin token exclusively in React memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<{
    loading: boolean;
    claimed: boolean;
    configuredViaEnv: boolean;
  }>({ loading: true, claimed: true, configuredViaEnv: false });

  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Enquiries & Filters
  const [enquiries, setEnquiries] = useState<TripEnquiryRecord[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsSummaryItem[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');

  const [search, setSearch] = useState('');
  const [filterDestination, setFilterDestination] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterFrom, setFilterFrom] = useState('');
  const [filterTo, setFilterTo] = useState('');

  // Editable draft notes/status per lead id
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [selectedDraftByLead, setSelectedDraftByLead] = useState<
    Record<string, ReplyDraftKey>
  >({});
  const [copiedLeadKey, setCopiedLeadKey] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/auth-status')
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setAuthStatus({
          loading: false,
          claimed: Boolean(data.claimed),
          configuredViaEnv: Boolean(data.configuredViaEnv),
        });
      })
      .catch(() => {
        if (!active) return;
        setAuthStatus({ loading: false, claimed: true, configuredViaEnv: false });
      });
    return () => {
      active = false;
    };
  }, []);

  const loadDashboardData = useCallback(
    async (bearer: string) => {
      setLoadingData(true);
      setDataError('');
      try {
        const params = new URLSearchParams();
        if (search.trim()) params.set('search', search.trim());
        if (filterDestination) params.set('destination', filterDestination);
        if (filterStatus) params.set('status', filterStatus);
        if (filterFrom) params.set('from', filterFrom);
        if (filterTo) params.set('to', filterTo);

        const [enqRes, anaRes] = await Promise.all([
          fetch(`/api/admin/enquiries?${params.toString()}`, {
            headers: { Authorization: `Bearer ${bearer}` },
          }),
          fetch('/api/admin/analytics', {
            headers: { Authorization: `Bearer ${bearer}` },
          }),
        ]);

        if (enqRes.status === 401) {
          setToken(null);
          return;
        }

        const enqJson = await enqRes.json();
        const anaJson = await anaRes.json();

        if (!enqJson.ok) {
          setDataError(enqJson.error || 'Could not load enquiries.');
          return;
        }

        const loaded = (enqJson.enquiries || []) as TripEnquiryRecord[];
        setEnquiries(loaded);
        setDraftNotes((prev) => {
          const next = { ...prev };
          for (const item of loaded) {
            if (next[item.id] === undefined) {
              next[item.id] = item.internalNotes || '';
            }
          }
          return next;
        });

        if (anaJson?.ok) {
          setAnalytics((anaJson.summary || []) as AnalyticsSummaryItem[]);
        }
      } catch {
        setDataError('Unable to reach server while refreshing leads.');
      } finally {
        setLoadingData(false);
      }
    },
    [search, filterDestination, filterStatus, filterFrom, filterTo]
  );

  useEffect(() => {
    if (token) {
      void loadDashboardData(token);
    }
  }, [token, loadDashboardData]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (!authStatus.claimed) {
      if (passcodeInput.trim().length < 8) {
        setAuthError('Choose a team passcode of at least 8 characters.');
        return;
      }
      if (passcodeInput !== confirmPasscode) {
        setAuthError('Passcodes do not match.');
        return;
      }
    }

    setAuthSubmitting(true);
    try {
      const endpoint = authStatus.claimed
        ? '/api/admin/login'
        : '/api/admin/claim';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok || !data?.token) {
        setAuthError(data?.error || 'Authentication failed.');
        return;
      }
      setPasscodeInput('');
      setConfirmPasscode('');
      setAuthStatus((prev) => ({ ...prev, claimed: true }));
      setToken(data.token as string);
    } catch {
      setAuthError('Network error while signing in.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleUpdateLead = async (
    id: string,
    updates: { status?: LeadStatus; internalNotes?: string }
  ) => {
    if (!token) return;
    setSavingId(id);
    try {
      const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (res.ok && data?.ok && data.enquiry) {
        setEnquiries((prev) =>
          prev.map((row) => (row.id === id ? data.enquiry : row))
        );
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleDownloadBackup = async () => {
    if (!token) return;
    const res = await fetch('/api/admin/backup', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `finer-detours-enquiries-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const handleLogout = async () => {
    if (token) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    setToken(null);
  };

  const uniqueDestinations = Array.from(
    new Set(enquiries.map((e) => e.destination))
  ).sort();

  return (
    <div className="min-h-screen bg-[#F6F1E8] text-[#1A1A1A]">
      <header className="border-b border-[#1A1A1A]/12 bg-[#FFFFFF]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F5C58] hover:underline"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Public Site</span>
            </button>
            <span className="text-[#1A1A1A]/20">|</span>
            <div className="flex items-center gap-2.5">
              <Logo tone="light" markSize={20} size="sm" showWordmark />
              <h1 className="text-sm font-medium text-[#4A4540]">
                Owner Desk
              </h1>
            </div>
          </div>

          {token && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadBackup}
                className="inline-flex items-center gap-1.5 rounded-sm border border-[#1A1A1A]/20 px-3 py-1.5 text-sm font-medium text-[#1A1A1A] hover:border-[#0F5C58] hover:text-[#0F5C58]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Export JSON</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-sm bg-[#1A1A1A] px-3 py-1.5 text-sm font-medium text-[#F6F1E8] hover:bg-[#333]"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {!token ? (
          <div className="mx-auto max-w-md rounded-sm border border-[#1A1A1A]/12 bg-[#FFFFFF] p-6 shadow-xs sm:p-8">
            <div className="flex items-center gap-2 text-[#0F5C58]">
              <Lock className="h-5 w-5" aria-hidden="true" />
              <p className="text-xs font-semibold uppercase tracking-[0.16em]">
                Protected Lead Access
              </p>
            </div>

            <h2 className="mt-2 font-serif text-2xl font-medium text-[#1A1A1A]">
              {authStatus.loading
                ? 'Checking access…'
                : authStatus.claimed
                ? 'Sign in to Owner Desk'
                : 'Set up your team passcode'}
            </h2>

            <p className="mt-1.5 text-sm text-[#4A4540]">
              {authStatus.claimed
                ? 'Enter your Finer Detours team passcode to review client enquiries and follow-up notes.'
                : 'First-time setup: choose a strong passcode (at least 8 characters) to protect lead records.'}
            </p>

            {authError && (
              <div
                role="alert"
                className="mt-4 rounded-sm border border-red-300 bg-red-50 px-3.5 py-2.5 text-sm text-red-900"
              >
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="admin-passcode"
                  className="block text-sm font-medium text-[#1A1A1A]"
                >
                  Team Passcode
                </label>
                <input
                  id="admin-passcode"
                  type="password"
                  required
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  className="mt-1 w-full rounded-sm border border-[#1A1A1A]/20 bg-[#FBF8F3] px-3 py-2 text-base text-[#1A1A1A]"
                />
              </div>

              {!authStatus.claimed && (
                <div>
                  <label
                    htmlFor="admin-passcode-confirm"
                    className="block text-sm font-medium text-[#1A1A1A]"
                  >
                    Confirm Passcode
                  </label>
                  <input
                    id="admin-passcode-confirm"
                    type="password"
                    required
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    className="mt-1 w-full rounded-sm border border-[#1A1A1A]/20 bg-[#FBF8F3] px-3 py-2 text-base text-[#1A1A1A]"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={authSubmitting || authStatus.loading}
                className="w-full rounded-sm bg-[#0F5C58] px-4 py-2.5 text-sm font-medium text-[#F6F1E8] transition-colors hover:bg-[#0B4744] disabled:opacity-60"
              >
                {authSubmitting
                  ? 'Verifying…'
                  : authStatus.claimed
                  ? 'Unlock Owner Desk'
                  : 'Create Passcode & Sign In'}
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Compact Privacy-Safe Analytics Strip */}
            <section aria-label="Interaction Summary">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-sm border border-[#1A1A1A]/12 bg-[#FFFFFF] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#4A4540]">
                    Total Leads Shown
                  </p>
                  <p className="mt-1 font-serif text-2xl font-medium tabular-nums text-[#1A1A1A]">
                    {enquiries.length}
                  </p>
                </div>
                {analytics.slice(0, 3).map((item) => (
                  <div
                    key={item.eventName}
                    className="rounded-sm border border-[#1A1A1A]/12 bg-[#FFFFFF] p-4"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#4A4540]">
                      {item.eventName.replace(/_/g, ' ')}
                    </p>
                    <p className="mt-1 font-serif text-2xl font-medium tabular-nums text-[#0F5C58]">
                      {item.count}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Filter & Search Bar */}
            <section
              aria-label="Filter Enquiries"
              className="rounded-sm border border-[#1A1A1A]/12 bg-[#FFFFFF] p-4"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
                <div className="lg:col-span-2">
                  <label
                    htmlFor="lead-search"
                    className="block text-xs font-semibold uppercase tracking-wide text-[#4A4540]"
                  >
                    Search Name / WhatsApp / Destination
                  </label>
                  <div className="relative mt-1">
                    <Search
                      className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-[#4A4540]"
                      aria-hidden="true"
                    />
                    <input
                      id="lead-search"
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search leads…"
                      className="w-full rounded-sm border border-[#1A1A1A]/20 bg-[#FBF8F3] py-1.5 pl-8 pr-3 text-sm text-[#1A1A1A]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="lead-filter-dest"
                    className="block text-xs font-semibold uppercase tracking-wide text-[#4A4540]"
                  >
                    Destination
                  </label>
                  <select
                    id="lead-filter-dest"
                    value={filterDestination}
                    onChange={(e) => setFilterDestination(e.target.value)}
                    className="mt-1 w-full rounded-sm border border-[#1A1A1A]/20 bg-[#FBF8F3] px-2.5 py-1.5 text-sm"
                  >
                    <option value="">All</option>
                    {uniqueDestinations.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="lead-filter-status"
                    className="block text-xs font-semibold uppercase tracking-wide text-[#4A4540]"
                  >
                    Status
                  </label>
                  <select
                    id="lead-filter-status"
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="mt-1 w-full rounded-sm border border-[#1A1A1A]/20 bg-[#FBF8F3] px-2.5 py-1.5 text-sm"
                  >
                    <option value="">All</option>
                    {LEAD_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="lead-filter-from"
                    className="block text-xs font-semibold uppercase tracking-wide text-[#4A4540]"
                  >
                    From Date
                  </label>
                  <input
                    id="lead-filter-from"
                    type="date"
                    value={filterFrom}
                    onChange={(e) => setFilterFrom(e.target.value)}
                    className="mt-1 w-full rounded-sm border border-[#1A1A1A]/20 bg-[#FBF8F3] px-2.5 py-1.5 text-sm"
                  />
                </div>

                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <label
                      htmlFor="lead-filter-to"
                      className="block text-xs font-semibold uppercase tracking-wide text-[#4A4540]"
                    >
                      To Date
                    </label>
                    <input
                      id="lead-filter-to"
                      type="date"
                      value={filterTo}
                      onChange={(e) => setFilterTo(e.target.value)}
                      className="mt-1 w-full rounded-sm border border-[#1A1A1A]/20 bg-[#FBF8F3] px-2.5 py-1.5 text-sm"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => void loadDashboardData(token)}
                    title="Refresh enquiries"
                    className="inline-flex h-[34px] items-center justify-center rounded-sm border border-[#1A1A1A]/20 px-2.5 text-[#1A1A1A] hover:border-[#0F5C58] hover:text-[#0F5C58]"
                  >
                    <RefreshCw
                      className={`h-4 w-4 ${loadingData ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>
            </section>

            {dataError && (
              <div
                role="alert"
                className="rounded-sm border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
              >
                {dataError}
              </div>
            )}

            {/* Enquiries List */}
            <section aria-label="Enquiries">
              {enquiries.length === 0 ? (
                <div className="rounded-sm border border-[#1A1A1A]/12 bg-[#FFFFFF] p-8 text-center text-[#4A4540]">
                  No enquiries match your current filters.
                </div>
              ) : (
                <div className="space-y-4">
                  {enquiries.map((lead) => {
                    const cleanDigits = lead.whatsapp.replace(/[^\d]/g, '');
                    const activeDraftKey =
                      selectedDraftByLead[lead.id] ?? 'first_reply';
                    const activeDraftText = buildReplyDraft(lead, activeDraftKey);
                    const waReplyUrl = `https://wa.me/${cleanDigits}?text=${encodeURIComponent(
                      activeDraftText
                    )}`;
                    const noteValue =
                      draftNotes[lead.id] ?? lead.internalNotes ?? '';
                    const isCopied =
                      copiedLeadKey === `${lead.id}:${activeDraftKey}`;

                    return (
                      <article
                        key={lead.id}
                        className="rounded-sm border border-[#1A1A1A]/12 bg-[#FFFFFF] p-5"
                      >
                        <div className="flex flex-col justify-between gap-4 border-b border-[#1A1A1A]/10 pb-4 sm:flex-row sm:items-start">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              {lead.referenceId && (
                                <span className="rounded-sm bg-[#123F36] px-2 py-0.5 text-xs font-semibold text-[#FFFFFF] tabular-nums">
                                  {lead.referenceId}
                                </span>
                              )}
                              <h3 className="font-serif text-xl font-medium text-[#1A1A1A]">
                                {lead.name}
                              </h3>
                              <span className="rounded-sm bg-[#FBF8F3] px-2 py-0.5 text-xs font-semibold text-[#0F5C58]">
                                {lead.destination}
                              </span>
                              <span className="text-xs text-[#4A4540]">
                                {new Date(lead.createdAt).toLocaleString('en-IN', {
                                  dateStyle: 'medium',
                                  timeStyle: 'short',
                                })}
                              </span>
                            </div>

                            <p className="mt-1.5 text-sm text-[#4A4540]">
                              <strong className="text-[#1A1A1A]">Mode:</strong>{' '}
                              {lead.mode === 'hotel'
                                ? 'I Have a Hotel'
                                : 'Help Me Choose'}{' '}
                              · <strong className="text-[#1A1A1A]">Hotel/link:</strong>{' '}
                              {lead.hotelOrLink || 'Help me choose'} ·{' '}
                              <strong className="text-[#1A1A1A]">Dates:</strong>{' '}
                              {lead.timing} · {lead.nights} nights
                            </p>

                            <p className="mt-1 text-sm text-[#4A4540]">
                              <strong className="text-[#1A1A1A]">Party:</strong>{' '}
                              {lead.adults} adults, {lead.children} children
                              {lead.departureCity ? (
                                <>
                                  {' '}·{' '}
                                  <strong className="text-[#1A1A1A]">From:</strong>{' '}
                                  {lead.departureCity}
                                </>
                              ) : null}{' '}
                              · <strong className="text-[#1A1A1A]">Budget:</strong>{' '}
                              {lead.budgetBand}
                              {lead.email ? ` · ${lead.email}` : ''}
                            </p>

                            <p className="mt-1 text-xs text-[#4A4540]">
                              Owner email:{' '}
                              <strong className="text-[#1A1A1A]">
                                {lead.ownerEmailSent ? 'Sent' : 'Not sent'}
                              </strong>
                              {lead.email ? (
                                <>
                                  {' '}
                                  · Customer ack:{' '}
                                  <strong className="text-[#1A1A1A]">
                                    {lead.customerAckSent ? 'Sent' : 'Not sent'}
                                  </strong>
                                </>
                              ) : null}
                              {' '}· Consent:{' '}
                              <strong className="text-[#1A1A1A]">
                                {lead.consentToContact ? 'Yes' : 'No'}
                              </strong>
                            </p>

                            {(lead.notes || lead.canonicalMessage) && (
                              <pre className="mt-2 whitespace-pre-wrap rounded-sm bg-[#FBF8F3] p-2.5 font-sans text-xs leading-relaxed text-[#4A4540]">
                                {lead.canonicalMessage || lead.notes}
                              </pre>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <a
                              href={waReplyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-sm bg-[#0F5C58] px-3 py-1.5 text-xs font-medium text-[#F6F1E8] hover:bg-[#0B4744]"
                            >
                              <MessageCircle
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              <span>WhatsApp</span>
                            </a>

                            <a
                              href={`tel:${lead.whatsapp}`}
                              className="inline-flex items-center gap-1.5 rounded-sm border border-[#1A1A1A]/20 px-3 py-1.5 text-xs font-medium text-[#1A1A1A] hover:border-[#0F5C58]"
                            >
                              <Phone
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              <span>Call</span>
                            </a>

                            <select
                              aria-label={`Status for ${lead.name}`}
                              value={lead.status}
                              disabled={savingId === lead.id}
                              onChange={(e) =>
                                void handleUpdateLead(lead.id, {
                                  status: e.target.value as LeadStatus,
                                })
                              }
                              className="rounded-sm border border-[#1A1A1A]/20 bg-[#FBF8F3] px-2.5 py-1.5 text-xs font-medium text-[#1A1A1A]"
                            >
                              {LEAD_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* One-click WhatsApp reply drafts */}
                        <div className="mt-3 rounded-sm border border-[#1A1A1A]/10 bg-[#FBF8F3] p-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div
                              role="tablist"
                              aria-label={`WhatsApp reply drafts for ${lead.name}`}
                              className="flex flex-wrap items-center gap-1.5"
                            >
                              {REPLY_DRAFT_LABELS.map((tpl) => {
                                const selected = activeDraftKey === tpl.key;
                                return (
                                  <button
                                    key={tpl.key}
                                    type="button"
                                    role="tab"
                                    aria-selected={selected}
                                    onClick={() =>
                                      setSelectedDraftByLead((prev) => ({
                                        ...prev,
                                        [lead.id]: tpl.key,
                                      }))
                                    }
                                    className={`rounded-sm border px-2.5 py-1 text-xs font-medium transition-colors ${
                                      selected
                                        ? 'border-[#0F5C58] bg-[#0F5C58] text-[#F6F1E8]'
                                        : 'border-[#1A1A1A]/15 bg-[#FFFFFF] text-[#4A4540] hover:border-[#0F5C58] hover:text-[#0F5C58]'
                                    }`}
                                  >
                                    {tpl.label}
                                  </button>
                                );
                              })}
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard
                                    ?.writeText(activeDraftText)
                                    .then(() => {
                                      setCopiedLeadKey(
                                        `${lead.id}:${activeDraftKey}`
                                      );
                                      window.setTimeout(
                                        () => setCopiedLeadKey(null),
                                        1800
                                      );
                                    })
                                    .catch(() => {});
                                }}
                                className="inline-flex items-center gap-1 rounded-sm border border-[#1A1A1A]/20 bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#1A1A1A] hover:border-[#0F5C58]"
                              >
                                {isCopied ? (
                                  <Check className="h-3 w-3" aria-hidden="true" />
                                ) : (
                                  <Copy className="h-3 w-3" aria-hidden="true" />
                                )}
                                <span>{isCopied ? 'Copied' : 'Copy draft'}</span>
                              </button>
                              <a
                                href={waReplyUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-sm bg-[#0F5C58] px-2.5 py-1 text-xs font-medium text-[#F6F1E8] hover:bg-[#0B4744]"
                              >
                                <MessageCircle
                                  className="h-3 w-3"
                                  aria-hidden="true"
                                />
                                <span>Open in WhatsApp</span>
                              </a>
                            </div>
                          </div>
                          <p className="mt-2 text-xs leading-relaxed text-[#4A4540]">
                            {activeDraftText}
                          </p>
                        </div>

                        {/* Internal Notes */}
                        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                          <input
                            type="text"
                            aria-label={`Internal notes for ${lead.name}`}
                            value={noteValue}
                            onChange={(e) =>
                              setDraftNotes((prev) => ({
                                ...prev,
                                [lead.id]: e.target.value,
                              }))
                            }
                            placeholder="Internal consultation notes (quote sent, callback time, preferences)…"
                            className="flex-1 rounded-sm border border-[#1A1A1A]/15 bg-[#FBF8F3] px-3 py-1.5 text-sm text-[#1A1A1A]"
                          />
                          <button
                            type="button"
                            disabled={savingId === lead.id}
                            onClick={() =>
                              void handleUpdateLead(lead.id, {
                                internalNotes: noteValue,
                              })
                            }
                            className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-[#0F5C58] px-3 py-1.5 text-xs font-medium text-[#0F5C58] hover:bg-[#0F5C58] hover:text-[#F6F1E8] disabled:opacity-50"
                          >
                            <Save className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {savingId === lead.id ? 'Saving…' : 'Save Note'}
                            </span>
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
};
