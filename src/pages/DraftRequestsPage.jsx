import { useCallback, useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Check,
  ExternalLink,
  FileText,
  Loader2,
  Phone,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { getDraftRequests, updateDraftRequest } from '../services/api';
import { formatSubmittedDateTime } from '../utils/formatters';

const STATUS_BADGES = {
  new: 'bg-blue-50 text-blue-700 border-blue-200',
  in_progress: 'bg-amber-50 text-amber-800 border-amber-200',
  draft_sent: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  converted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  archived: 'bg-slate-100 text-slate-600 border-slate-200',
};

export default function DraftRequestsPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    newCount: 0,
    inProgressCount: 0,
    draftSentCount: 0,
    convertedCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [savingId, setSavingId] = useState(null);
  const [editingNotesItem, setEditingNotesItem] = useState(null);
  const [notesDraft, setNotesDraft] = useState('');

  const loadDrafts = useCallback(
    async (manual = false) => {
      if (manual) setRefreshing(true);
      else setLoading(true);
      setError('');
      try {
        const res = await getDraftRequests({
          search: searchQuery,
          status: statusFilter,
          limit: 100,
        });
        setItems(res.draftRequests || []);
        if (res.stats) setStats(res.stats);
      } catch (err) {
        setError(err.message || 'Unable to load website draft requests.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [searchQuery, statusFilter],
  );

  useEffect(() => {
    loadDrafts(false);
  }, [loadDrafts]);

  const handleStatusChange = async (id, nextStatus) => {
    setSavingId(id);
    try {
      const res = await updateDraftRequest(id, { status: nextStatus });
      const updated = res.draftRequest;
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updated } : item)),
      );
      loadDrafts(true);
    } catch (err) {
      setError(err.message || 'Failed to update status.');
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveNotes = async (e) => {
    e.preventDefault();
    if (!editingNotesItem) return;
    const id = editingNotesItem.id;
    setSavingId(id);
    try {
      const res = await updateDraftRequest(id, { adminNotes: notesDraft });
      const updated = res.draftRequest;
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updated } : item)),
      );
      setEditingNotesItem(null);
    } catch (err) {
      setError(err.message || 'Failed to save admin notes.');
    } finally {
      setSavingId(null);
    }
  };

  const handleOnboardFromDraft = (draft) => {
    navigate('/add-pharmacy', {
      state: {
        prefillDraft: draft,
      },
    });
  };

  return (
    <>
      <Helmet>
        <title>Website Draft Requests</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="space-y-6">
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center rounded-md bg-[#0A0A0A] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
              Intake Funnel • MongoDB
            </span>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#0A0A0A]">
              Website draft requests.
            </h2>
            <p className="mt-1 text-sm text-[#6B6B6A]">
              5-step intake submissions submitted on up.rxassure.store.
            </p>
          </div>
          <button
            type="button"
            onClick={() => loadDrafts(true)}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl border border-[#E5E5E3] bg-white hover:bg-[#F5F5F4] text-sm font-medium text-[#0A0A0A]"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </section>

        {/* KPI Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-[#0A0A0A] text-white p-5">
            <p className="text-xs text-[#D4D4D1]">Total Requests</p>
            <p className="mt-2 text-3xl font-semibold tabular-nums">{stats.total}</p>
          </div>
          <div className="rounded-2xl bg-white border border-[#E5E5E3] p-5">
            <p className="text-xs text-[#525252]">New Pending</p>
            <p className="mt-2 text-3xl font-semibold text-blue-700 tabular-nums">
              {stats.newCount}
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-[#E5E5E3] p-5">
            <p className="text-xs text-[#525252]">Draft Sent</p>
            <p className="mt-2 text-3xl font-semibold text-indigo-700 tabular-nums">
              {stats.draftSentCount}
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-[#E5E5E3] p-5">
            <p className="text-xs text-[#525252]">Converted Live</p>
            <p className="mt-2 text-3xl font-semibold text-emerald-700 tabular-nums">
              {stats.convertedCount}
            </p>
          </div>
        </section>

        {/* Toolbar & List */}
        <section className="rounded-2xl bg-white border border-[#E5E5E3] overflow-hidden">
          <div className="p-5 border-b border-[#EEEEEC] flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-[#8A8A87] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search pharmacy, owner, city, ref ID..."
                className="w-full min-h-[42px] rounded-xl border border-[#E5E5E3] bg-[#FAFAFA] pl-10 pr-8 text-sm focus:bg-white focus:border-[#0A0A0A] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all', label: 'All' },
                { id: 'new', label: 'New' },
                { id: 'in_progress', label: 'In Progress' },
                { id: 'draft_sent', label: 'Draft Sent' },
                { id: 'converted', label: 'Converted' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    statusFilter === tab.id
                      ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
                      : 'bg-[#FAFAFA] text-[#525252] border-[#E5E5E3] hover:text-[#0A0A0A]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {error ? (
            <div className="m-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
              {error}
            </div>
          ) : null}

          {loading ? (
            <div className="p-10 flex items-center justify-center gap-2 text-sm text-[#737373]">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Loading draft requests...</span>
            </div>
          ) : items.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <FileText className="w-8 h-8 text-[#A3A3A0] mx-auto" />
              <p className="text-sm font-semibold text-[#0A0A0A]">
                No website draft requests found
              </p>
              <p className="text-xs text-[#737373]">
                Submissions from the 5-step intake wizard on up.rxassure.store will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#EEEEEC]">
              {items.map((item) => {
                const imgs = [
                  { label: 'Storefront', url: item.images?.storefrontImageUrl },
                  { label: 'Interior', url: item.images?.interiorImageUrl },
                  { label: 'Logo', url: item.images?.logoImageUrl },
                  { label: 'Owner', url: item.images?.ownerPharmacistImageUrl },
                ].filter((img) => img.url);

                return (
                  <article key={item.id} className="p-5 sm:p-6 space-y-4">
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-[#F3F3F2] text-[#0A0A0A]">
                            {item.referenceId}
                          </span>
                          <span
                            className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border capitalize ${
                              STATUS_BADGES[item.status] || STATUS_BADGES.new
                            }`}
                          >
                            {item.status.replace('_', ' ')}
                          </span>
                          <span className="text-[11px] text-[#737373] capitalize">
                            {item.pharmacy?.pharmacyType} • Delivery: {item.deliveryChannel}
                          </span>
                        </div>

                        <h3 className="text-base sm:text-lg font-semibold text-[#0A0A0A]">
                          {item.pharmacy?.pharmacyName}
                        </h3>
                        <p className="text-xs text-[#525252]">
                          {item.pharmacy?.fullAddress}, {item.pharmacy?.city}, {item.pharmacy?.state}
                        </p>
                        {item.pharmacy?.drugLicenseNumber ? (
                          <p className="text-xs font-mono text-[#262626]">
                            Drug Licence: {item.pharmacy.drugLicenseNumber}
                          </p>
                        ) : null}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <select
                          aria-label={`Status for ${item.referenceId}`}
                          disabled={savingId === item.id}
                          value={item.status}
                          onChange={(e) => handleStatusChange(item.id, e.target.value)}
                          className="min-h-[38px] rounded-lg border border-[#E5E5E3] bg-white px-2.5 text-xs font-medium text-[#0A0A0A]"
                        >
                          <option value="new">New</option>
                          <option value="in_progress">In Progress</option>
                          <option value="draft_sent">Draft Sent</option>
                          <option value="converted">Converted</option>
                          <option value="archived">Archived</option>
                        </select>

                        <button
                          type="button"
                          onClick={() => {
                            setEditingNotesItem(item);
                            setNotesDraft(item.adminNotes || '');
                          }}
                          className="min-h-[38px] px-3 rounded-lg border border-[#E5E5E3] bg-white hover:bg-[#F5F5F4] text-xs font-medium text-[#0A0A0A]"
                        >
                          Notes
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOnboardFromDraft(item)}
                          className="inline-flex items-center gap-1 min-h-[38px] px-3.5 rounded-lg bg-[#0A0A0A] hover:bg-[#1F1F1F] text-white text-xs font-medium"
                        >
                          <span>Onboard Store</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 rounded-xl bg-[#FAFAFA] border border-[#EEEEEC] p-4 text-xs">
                      <div>
                        <p className="text-[#737373]">Owner Contact</p>
                        <p className="font-semibold text-[#0A0A0A] mt-0.5">
                          {item.owner?.fullName}
                        </p>
                        <p className="text-[#525252] mt-0.5 flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          +91 {item.owner?.mobileNumber}
                          {item.owner?.whatsappNumber &&
                          item.owner.whatsappNumber !== item.owner.mobileNumber
                            ? ` (WA: ${item.owner.whatsappNumber})`
                            : ''}
                        </p>
                        {item.owner?.email ? (
                          <p className="text-[#525252] truncate">{item.owner.email}</p>
                        ) : null}
                      </div>

                      <div>
                        <p className="text-[#737373]">Requirements &amp; Plan</p>
                        <p className="font-medium text-[#0A0A0A] mt-0.5">
                          {item.requirements?.pricingPlan
                            ? `Plan: ${item.requirements.pricingPlan}`
                            : 'Free Draft Request'}
                        </p>
                        {item.requirements?.preferredTemplateId ? (
                          <p className="text-[#525252] font-mono text-[11px]">
                            {item.requirements.preferredTemplateId}
                            {item.requirements?.preferredColorTheme
                              ? ` • ${item.requirements.preferredColorTheme}`
                              : ''}
                          </p>
                        ) : null}
                        {item.requirements?.notes ? (
                          <p className="text-[#525252] mt-1">{item.requirements.notes}</p>
                        ) : null}
                      </div>

                      <div>
                        <p className="text-[#737373]">Uploaded Media &amp; Timestamp</p>
                        <p className="text-[#525252] mt-0.5 tabular-nums">
                          {formatSubmittedDateTime(item.createdAt)}
                        </p>
                        {imgs.length > 0 ? (
                          <div className="mt-2 flex flex-wrap gap-2">
                            {imgs.map((img) => (
                              <a
                                key={img.label}
                                href={img.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 rounded-md border border-[#E5E5E3] bg-white px-2 py-1 text-[11px] font-medium text-[#0A0A0A] hover:bg-[#F3F3F2]"
                              >
                                <span>{img.label}</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[#8A8A87] mt-1">No photos uploaded</p>
                        )}
                      </div>
                    </div>

                    {item.adminNotes ? (
                      <p className="text-xs text-[#525252] bg-amber-50/70 border border-amber-200 rounded-lg px-3 py-2">
                        <strong>Admin Note:</strong> {item.adminNotes}
                      </p>
                    ) : null}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Admin Notes Modal */}
      {editingNotesItem ? (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setEditingNotesItem(null)}
        >
          <form
            onSubmit={handleSaveNotes}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-[#E5E5E3] max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#0A0A0A]">
                Notes — {editingNotesItem.referenceId}
              </h3>
              <button
                type="button"
                onClick={() => setEditingNotesItem(null)}
                className="p-1.5 rounded-lg hover:bg-[#F5F5F4]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <textarea
              rows={4}
              value={notesDraft}
              onChange={(e) => setNotesDraft(e.target.value)}
              placeholder="Internal follow-up notes, draft link sent, call summary..."
              className="w-full rounded-xl border border-[#E5E5E3] p-3 text-sm focus:border-[#0A0A0A] focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingNotesItem(null)}
                className="px-4 py-2 rounded-xl border border-[#E5E5E3] text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingId === editingNotesItem.id}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A0A0A] text-white text-xs font-medium"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Save Note</span>
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </>
  );
}
