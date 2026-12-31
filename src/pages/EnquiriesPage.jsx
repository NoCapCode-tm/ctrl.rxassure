import { useCallback, useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import {
  Check,
  Loader2,
  MessageSquare,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { getEnquiries, updateEnquiry } from '../services/api';
import { formatSubmittedDateTime } from '../utils/formatters';

const STATUS_BADGES = {
  new: 'bg-blue-50 text-blue-700 border-blue-200',
  contacted: 'bg-amber-50 text-amber-800 border-amber-200',
  resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  archived: 'bg-slate-100 text-slate-600 border-slate-200',
};

export default function EnquiriesPage() {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    newCount: 0,
    contactedCount: 0,
    resolvedCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [savingId, setSavingId] = useState(null);
  const [editingNotesItem, setEditingNotesItem] = useState(null);
  const [notesDraft, setNotesDraft] = useState('');

  const loadEnquiries = useCallback(
    async (manual = false) => {
      if (manual) setRefreshing(true);
      else setLoading(true);
      setError('');
      try {
        const res = await getEnquiries({
          search: searchQuery,
          status: statusFilter,
          limit: 100,
        });
        setItems(res.enquiries || []);
        if (res.stats) setStats(res.stats);
      } catch (err) {
        setError(err.message || 'Unable to load website enquiries.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [searchQuery, statusFilter],
  );

  useEffect(() => {
    loadEnquiries(false);
  }, [loadEnquiries]);

  const handleStatusChange = async (id, nextStatus) => {
    setSavingId(id);
    try {
      const res = await updateEnquiry(id, { status: nextStatus });
      const updated = res.enquiry;
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updated } : item)),
      );
      loadEnquiries(true);
    } catch (err) {
      setError(err.message || 'Failed to update enquiry status.');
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
      const res = await updateEnquiry(id, { adminNotes: notesDraft });
      const updated = res.enquiry;
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updated } : item)),
      );
      setEditingNotesItem(null);
    } catch (err) {
      setError(err.message || 'Failed to save enquiry notes.');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <>
      <Helmet>
        <title>Website Enquiries</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="space-y-6">
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center rounded-md bg-[#0A0A0A] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
              Enquiry Inbox • MongoDB
            </span>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#0A0A0A]">
              Website enquiries.
            </h2>
            <p className="mt-1 text-sm text-[#6B6B6A]">
              Contact &amp; software consultation enquiries submitted from up.rxassure.store.
            </p>
          </div>
          <button
            type="button"
            onClick={() => loadEnquiries(true)}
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
            <p className="text-xs text-[#D4D4D1]">Total Enquiries</p>
            <p className="mt-2 text-3xl font-semibold tabular-nums">{stats.total}</p>
          </div>
          <div className="rounded-2xl bg-white border border-[#E5E5E3] p-5">
            <p className="text-xs text-[#525252]">New</p>
            <p className="mt-2 text-3xl font-semibold text-blue-700 tabular-nums">
              {stats.newCount}
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-[#E5E5E3] p-5">
            <p className="text-xs text-[#525252]">Contacted</p>
            <p className="mt-2 text-3xl font-semibold text-amber-700 tabular-nums">
              {stats.contactedCount}
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-[#E5E5E3] p-5">
            <p className="text-xs text-[#525252]">Resolved</p>
            <p className="mt-2 text-3xl font-semibold text-emerald-700 tabular-nums">
              {stats.resolvedCount}
            </p>
          </div>
        </section>

        <section className="rounded-2xl bg-white border border-[#E5E5E3] overflow-hidden">
          <div className="p-5 border-b border-[#EEEEEC] flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-[#8A8A87] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, contact, pharmacy, service..."
                className="w-full min-h-[42px] rounded-xl border border-[#E5E5E3] bg-[#FAFAFA] pl-10 pr-8 text-sm focus:bg-white focus:border-[#0A0A0A] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all', label: 'All' },
                { id: 'new', label: 'New' },
                { id: 'contacted', label: 'Contacted' },
                { id: 'resolved', label: 'Resolved' },
                { id: 'archived', label: 'Archived' },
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
              <span>Loading enquiries...</span>
            </div>
          ) : items.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <MessageSquare className="w-8 h-8 text-[#A3A3A0] mx-auto" />
              <p className="text-sm font-semibold text-[#0A0A0A]">
                No enquiries found
              </p>
              <p className="text-xs text-[#737373]">
                Enquiries submitted on up.rxassure.store will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#EEEEEC]">
              {items.map((item) => (
                <article key={item.id} className="p-5 sm:p-6 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-[#F3F3F2] text-[#0A0A0A]">
                          {item.referenceId}
                        </span>
                        <span
                          className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border capitalize ${
                            STATUS_BADGES[item.status] || STATUS_BADGES.new
                          }`}
                        >
                          {item.status}
                        </span>
                        <span className="text-[11px] font-medium text-[#525252]">
                          {item.serviceRequired}
                        </span>
                      </div>

                      <h3 className="text-base font-semibold text-[#0A0A0A]">
                        {item.name}
                        {item.pharmacyOrHospitalName
                          ? ` — ${item.pharmacyOrHospitalName}`
                          : ''}
                      </h3>
                      <p className="text-xs font-medium text-[#262626]">
                        Contact: {item.contact} •{' '}
                        <span className="text-[#737373] font-normal tabular-nums">
                          {formatSubmittedDateTime(item.createdAt)}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        aria-label={`Status for ${item.referenceId}`}
                        disabled={savingId === item.id}
                        value={item.status}
                        onChange={(e) => handleStatusChange(item.id, e.target.value)}
                        className="min-h-[38px] rounded-lg border border-[#E5E5E3] bg-white px-2.5 text-xs font-medium text-[#0A0A0A]"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="resolved">Resolved</option>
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
                    </div>
                  </div>

                  {item.message ? (
                    <p className="text-sm text-[#262626] bg-[#FAFAFA] border border-[#EEEEEC] rounded-xl p-3.5">
                      {item.message}
                    </p>
                  ) : null}

                  {item.adminNotes ? (
                    <p className="text-xs text-[#525252] bg-amber-50/70 border border-amber-200 rounded-lg px-3 py-2">
                      <strong>Admin Note:</strong> {item.adminNotes}
                    </p>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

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
              placeholder="Call summary, quoted plan, next action..."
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
