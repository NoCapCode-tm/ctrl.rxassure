import { useCallback, useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import {
  Check,
  Copy,
  Phone,
  Plus,
  QrCode,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Store,
  X,
} from 'lucide-react';
import ManageStoreModal from '../components/ManageStoreModal';
import QrSuccessModal from '../components/QrSuccessModal';
import { getColorThemeById, getTemplateById } from '../constants/templates';
import { getDashboard } from '../services/api';
import {
  buildPublicUrl,
  formatHeaderDate,
  formatSubmittedDateTime,
  getGreeting,
} from '../utils/formatters';

export default function DashboardPage() {
  const [stores, setStores] = useState([]);
  const [stats, setStats] = useState({
    totalSubmissions: 0,
    retailCount: 0,
    hospitalCount: 0,
    submittedToday: 0,
    submittedThisWeek: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [copiedId, setCopiedId] = useState(null);
  const [selectedQrStore, setSelectedQrStore] = useState(null);
  const [selectedManageStore, setSelectedManageStore] = useState(null);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const loadStores = useCallback(async (isManualRefresh = false) => {
    if (isManualRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError('');
    try {
      const data = await getDashboard({ limit: 100 });
      setStores(data.recentSubmissions || []);
      if (data.stats) {
        setStats(data.stats);
      }
    } catch (err) {
      setError(err.message || 'Unable to fetch pharmacy submissions.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadStores(false);
  }, [loadStores]);

  const kpis = useMemo(
    () => ({
      total: stats.totalSubmissions ?? stores.length,
      retailCount:
        stats.retailCount ??
        stores.filter((s) => s.storeType === 'retail').length,
      hospitalCount:
        stats.hospitalCount ??
        stores.filter((s) => s.storeType === 'hospital').length,
      weekCount: stats.submittedThisWeek ?? 0,
      todayCount: stats.submittedToday ?? 0,
    }),
    [stats, stores],
  );

  const filteredStores = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return stores.filter((store) => {
      const matchesType =
        typeFilter === 'all' || store.storeType === typeFilter;
      if (!matchesType) return false;
      if (!q) return true;

      return (
        store.storeName?.toLowerCase().includes(q) ||
        store.city?.toLowerCase().includes(q) ||
        store.locality?.toLowerCase().includes(q) ||
        store.drugLicenseNumber?.toLowerCase().includes(q) ||
        store.storeSlug?.toLowerCase().includes(q)
      );
    });
  }, [stores, searchQuery, typeFilter]);

  const handleCopyUrl = async (store) => {
    const url = buildPublicUrl({
      stateCode: store.stateCode || 'up',
      city: store.city || '',
      storeSlug: store.storeSlug || '',
      withProtocol: true,
    });
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(store.id || store.storeSlug);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleResetAndRefresh = () => {
    setSearchQuery('');
    setTypeFilter('all');
    loadStores(true);
  };

  return (
    <>
      <Helmet>
        <title>Dashboard</title>
        <meta
          name="description"
          content="UPFSDA pharmacy onboarding dashboard and counter QR management for ctrl.rxassure.store."
        />
        <link rel="canonical" href="https://ctrl.rxassure.store/" />
      </Helmet>
      <div className="space-y-6 lg:space-y-8">
      {/* Editorial Greeting Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center rounded-md bg-[#0A0A0A] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
            {formatHeaderDate(now)}
          </span>
          <h2 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[#0A0A0A]">
            {getGreeting(now)}
          </h2>
          <p className="mt-1 text-sm text-[#6B6B6A]">
            UPFSDA pharmacy onboarding activity across Uttar Pradesh.
          </p>
        </div>

        <Link
          to="/add-pharmacy"
          className="sm:hidden inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#0A0A0A] text-white text-sm font-medium hover:bg-[#1F1F1F]"
        >
          <Plus className="w-4 h-4" />
          <span>Add Pharmacy</span>
        </Link>
      </section>

      {/* KPI Summary Row */}
      <section
        aria-label="Key Metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-6"
      >
        {/* 01 — Primary Highlight Card (Obsidian) */}
        <div className="rounded-2xl bg-[#0A0A0A] text-white border border-[#0A0A0A] p-5 sm:p-6 shadow-[0_1px_3px_rgba(0,0,0,0.08)] flex flex-col justify-between min-h-[148px]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#D4D4D1]">
              Total Submissions
            </span>
            <span className="w-6 h-6 rounded-full border border-white/20 bg-white/10 text-[11px] font-medium text-white flex items-center justify-center tabular-nums">
              01
            </span>
          </div>
          <div className="my-3 text-4xl font-semibold tracking-[-0.03em] tabular-nums">
            {loading ? '—' : String(kpis.total).padStart(2, '0')}
          </div>
          <p className="text-xs text-[#A3A3A0]">
            Active public counter portals
          </p>
        </div>

        {/* 02 — Retail Medical Stores */}
        <div className="rounded-2xl bg-white border border-[#E5E5E3] p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-col justify-between min-h-[148px]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#262626]">
              Retail Medical Stores
            </span>
            <span className="w-6 h-6 rounded-full border border-[#E5E5E3] bg-[#FAFAFA] text-[11px] font-medium text-[#737373] flex items-center justify-center tabular-nums">
              02
            </span>
          </div>
          <div className="my-3 text-4xl font-semibold tracking-[-0.03em] text-[#0A0A0A] tabular-nums">
            {loading ? '—' : String(kpis.retailCount).padStart(2, '0')}
          </div>
          <p className="text-xs text-[#737373]">
            PTR hidden • Margin protected
          </p>
        </div>

        {/* 03 — Hospital Pharmacies */}
        <div className="rounded-2xl bg-white border border-[#E5E5E3] p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-col justify-between min-h-[148px]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#262626]">
              Hospital Pharmacies
            </span>
            <span className="w-6 h-6 rounded-full border border-[#E5E5E3] bg-[#FAFAFA] text-[11px] font-medium text-[#737373] flex items-center justify-center tabular-nums">
              03
            </span>
          </div>
          <div className="my-3 text-4xl font-semibold tracking-[-0.03em] text-[#0A0A0A] tabular-nums">
            {loading ? '—' : String(kpis.hospitalCount).padStart(2, '0')}
          </div>
          <p className="text-xs text-[#737373]">
            Full PTR &amp; PTC columns active
          </p>
        </div>

        {/* 04 — Submitted Today / This Week */}
        <div className="rounded-2xl bg-white border border-[#E5E5E3] p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-col justify-between min-h-[148px]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#262626]">
              Submitted Today / Week
            </span>
            <span className="w-6 h-6 rounded-full border border-[#E5E5E3] bg-[#FAFAFA] text-[11px] font-medium text-[#737373] flex items-center justify-center tabular-nums">
              04
            </span>
          </div>
          <div className="my-3 flex items-baseline gap-2 tabular-nums">
            <span className="text-4xl font-semibold tracking-[-0.03em] text-[#0A0A0A]">
              {loading ? '—' : String(kpis.todayCount).padStart(2, '0')}
            </span>
            <span className="text-lg font-medium text-[#8A8A87]">
              / {loading ? '—' : String(kpis.weekCount).padStart(2, '0')}
            </span>
          </div>
          <p className="text-xs text-[#737373]">
            Today vs. rolling 7 days
          </p>
        </div>
      </section>

      {/* Recent Submissions Table Panel */}
      <section className="rounded-2xl bg-white border border-[#E5E5E3] shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
        {/* Table Toolbar */}
        <div className="p-5 sm:p-6 border-b border-[#EEEEEC] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h3 className="text-base sm:text-lg font-semibold tracking-tight text-[#0A0A0A]">
                Recent Submissions
              </h3>
              <span className="inline-flex items-center rounded-full bg-[#F3F3F2] px-2.5 py-0.5 text-xs font-medium text-[#525252] tabular-nums">
                {filteredStores.length}
              </span>
            </div>
            <p className="text-xs text-[#737373] mt-0.5">
              Onboarded pharmacies with permanent counter QR links
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-64 lg:w-72">
              <Search className="w-4 h-4 text-[#8A8A87] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search store, city, or licence..."
                aria-label="Search submissions"
                className="w-full min-h-[44px] rounded-xl border border-[#E5E5E3] bg-[#FAFAFA] focus:bg-white pl-10 pr-9 text-sm text-[#0A0A0A] placeholder:text-[#999996] focus:border-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[#0A0A0A]/10 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[34px] min-h-[34px] flex items-center justify-center rounded-lg text-[#737373] hover:text-[#0A0A0A]"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Type Filter */}
            <div className="grid grid-cols-3 sm:inline-flex rounded-xl border border-[#E5E5E3] bg-[#F8F8F7] p-1">
              {[
                { id: 'all', label: 'All' },
                { id: 'retail', label: 'Retail' },
                { id: 'hospital', label: 'Hospital' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTypeFilter(opt.id)}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-medium transition-colors ${
                    typeFilter === opt.id
                      ? 'bg-[#0A0A0A] text-white'
                      : 'text-[#525252] hover:text-[#0A0A0A]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* View All / Refresh */}
            <button
              type="button"
              onClick={handleResetAndRefresh}
              disabled={refreshing}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl border border-[#E5E5E3] bg-white hover:bg-[#F5F5F4] text-sm font-medium text-[#0A0A0A] transition-colors shrink-0"
            >
              <RefreshCw
                className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`}
              />
              <span>View All / Refresh</span>
            </button>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="m-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 flex items-center justify-between gap-3">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => loadStores(true)}
              className="min-h-[36px] px-3 rounded-lg bg-white border border-rose-200 text-xs font-medium text-rose-900 hover:bg-rose-100"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading ? (
          <div className="p-5 sm:p-6 space-y-4">
            {[1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className="animate-pulse flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 border-b border-[#F3F3F2] last:border-b-0"
              >
                <div className="space-y-2 flex-1">
                  <div className="h-4 w-56 bg-[#EEEEEC] rounded-md" />
                  <div className="h-3 w-40 bg-[#F4F4F2] rounded-md" />
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-6 w-16 bg-[#EEEEEC] rounded-full" />
                  <div className="h-4 w-36 bg-[#F4F4F2] rounded-md" />
                  <div className="h-9 w-24 bg-[#EEEEEC] rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredStores.length === 0 ? (
          /* Empty State */
          <div className="px-6 py-14 text-center max-w-md mx-auto">
            <div className="w-12 h-12 rounded-2xl border border-[#E5E5E3] bg-[#F8F8F7] flex items-center justify-center mx-auto">
              <Store className="w-5 h-5 text-[#525252]" />
            </div>
            <h4 className="mt-4 text-base font-semibold text-[#0A0A0A]">
              {stores.length === 0
                ? 'No pharmacies onboarded yet'
                : 'No matching pharmacies found'}
            </h4>
            <p className="mt-1.5 text-sm text-[#737373]">
              {stores.length === 0
                ? 'Create your first UPFSDA-compliant store to generate a live storefront and counter QR code.'
                : 'Try adjusting your search keywords or clearing the store type filter.'}
            </p>
            <div className="mt-5 flex items-center justify-center gap-2.5">
              {stores.length > 0 && (
                <button
                  type="button"
                  onClick={handleResetAndRefresh}
                  className="min-h-[44px] px-4 rounded-xl border border-[#E5E5E3] bg-white hover:bg-[#F5F5F4] text-sm font-medium text-[#0A0A0A]"
                >
                  Clear Filters
                </button>
              )}
              <Link
                to="/add-pharmacy"
                className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#0A0A0A] text-white text-sm font-medium hover:bg-[#1F1F1F]"
              >
                <Plus className="w-4 h-4" />
                <span>Add Pharmacy</span>
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Desktop / Tablet Data Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#EEEEEC] bg-[#FAFAFA] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#737373]">
                    <th className="py-3.5 pl-6 pr-4 whitespace-nowrap">
                      Store Name &amp; Locality
                    </th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Type</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">
                      Drug Licence No.
                    </th>
                    <th className="py-3.5 px-4 whitespace-nowrap">
                      Registered Mobile
                    </th>
                    <th className="py-3.5 px-4 whitespace-nowrap">
                      Template &amp; Theme
                    </th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Live URL</th>
                    <th className="py-3.5 pl-4 pr-6 whitespace-nowrap text-right">
                      Submitted On
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEEEEC] text-sm">
                  {filteredStores.map((store) => {
                    const theme = getColorThemeById(store.colorTheme);
                    const template = getTemplateById(store.templateId);
                    const displayUrl = buildPublicUrl({
                      stateCode: store.stateCode || 'up',
                      city: store.city || '',
                      storeSlug: store.storeSlug || '',
                      withProtocol: false,
                    });
                    const rowKey = store.id || store.storeSlug;
                    const isCopied = copiedId === rowKey;
                    const isHospital = store.storeType === 'hospital';

                    return (
                      <tr
                        key={rowKey}
                        className="hover:bg-[#FAFAFA] transition-colors"
                      >
                        <td className="py-4 pl-6 pr-4 min-w-[220px]">
                          <div className="font-medium text-[#0A0A0A]">
                            {store.storeName}
                          </div>
                          <div className="text-xs text-[#737373] mt-0.5 capitalize">
                            {store.locality}, {store.city}
                          </div>
                        </td>

                        <td className="py-4 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium border ${
                              isHospital
                                ? 'bg-blue-50 text-blue-700 border-blue-200'
                                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            }`}
                          >
                            {isHospital ? 'Hospital' : 'Retail'}
                          </span>
                        </td>

                        <td className="py-4 px-4 whitespace-nowrap font-mono text-xs text-[#262626]">
                          {store.drugLicenseNumber}
                        </td>

                        <td className="py-4 px-4 whitespace-nowrap tabular-nums text-[#262626]">
                          +91 {store.registeredMobile}
                        </td>

                        <td className="py-4 px-4 whitespace-nowrap">
                          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#262626]">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: theme.hex }}
                              title={theme.name}
                            />
                            <span>{template.name}</span>
                          </div>
                        </td>

                        <td className="py-4 px-4">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-medium text-[#0A0A0A] truncate max-w-[230px]">
                              {displayUrl}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyUrl(store)}
                              className="inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-lg border border-[#E5E5E3] bg-white hover:bg-[#F3F3F2] text-xs font-medium text-[#0A0A0A] transition-colors shrink-0"
                              title="Copy live URL"
                            >
                              {isCopied ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => setSelectedQrStore(store)}
                              className="inline-flex items-center justify-center min-h-[34px] min-w-[34px] rounded-lg border border-[#E5E5E3] bg-white hover:bg-[#F3F3F2] text-[#262626] transition-colors shrink-0"
                              title="Preview & Download QR"
                              aria-label={`View QR code for ${store.storeName}`}
                            >
                              <QrCode className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setSelectedManageStore(store)}
                              className="inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-lg border border-[#E5E5E3] bg-white hover:bg-[#F3F3F2] text-xs font-medium text-[#0A0A0A] transition-colors shrink-0"
                              title="Edit Theme, Slug & Weekly Stock"
                            >
                              <SlidersHorizontal className="w-3.5 h-3.5" />
                              <span>Stock / Edit</span>
                            </button>
                          </div>
                        </td>

                        <td className="py-4 pl-4 pr-6 whitespace-nowrap text-right text-xs text-[#6B6B6A] tabular-nums">
                          {formatSubmittedDateTime(store.createdAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked Cards (< 768px) */}
            <div className="md:hidden divide-y divide-[#EEEEEC]">
              {filteredStores.map((store) => {
                const theme = getColorThemeById(store.colorTheme);
                const template = getTemplateById(store.templateId);
                const displayUrl = buildPublicUrl({
                  stateCode: store.stateCode || 'up',
                  city: store.city || '',
                  storeSlug: store.storeSlug || '',
                  withProtocol: false,
                });
                const rowKey = store.id || store.storeSlug;
                const isCopied = copiedId === rowKey;
                const isHospital = store.storeType === 'hospital';

                return (
                  <article key={rowKey} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h4 className="font-semibold text-sm text-[#0A0A0A]">
                          {store.storeName}
                        </h4>
                        <p className="text-xs text-[#737373] mt-0.5 capitalize">
                          {store.locality}, {store.city}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium border shrink-0 ${
                          isHospital
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}
                      >
                        {isHospital ? 'Hospital' : 'Retail'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-1.5 text-xs text-[#525252] bg-[#F8F8F7] rounded-xl p-3 border border-[#EEEEEC]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#737373]">Licence</span>
                        <span className="font-mono text-[#0A0A0A] text-right">
                          {store.drugLicenseNumber}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#737373]">Mobile</span>
                        <a
                          href={`tel:+91${store.registeredMobile}`}
                          className="inline-flex items-center gap-1 font-medium text-[#0A0A0A] tabular-nums"
                        >
                          <Phone className="w-3 h-3" />
                          +91 {store.registeredMobile}
                        </a>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#737373]">Theme</span>
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#0A0A0A]">
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: theme.hex }}
                          />
                          {template.name}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#737373]">Submitted</span>
                        <span className="tabular-nums text-[#525252]">
                          {formatSubmittedDateTime(store.createdAt)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopyUrl(store)}
                        className="flex-1 min-h-[44px] rounded-xl border border-[#E5E5E3] bg-white hover:bg-[#F5F5F4] px-3 text-xs font-medium text-[#0A0A0A] flex items-center justify-center gap-2 overflow-hidden"
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span>Copied Link</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4 shrink-0" />
                            <span className="truncate">{displayUrl}</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedQrStore(store)}
                        className="min-h-[44px] min-w-[44px] rounded-xl bg-[#0A0A0A] text-white flex items-center justify-center shrink-0"
                        aria-label={`Open QR standee for ${store.storeName}`}
                      >
                        <QrCode className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedManageStore(store)}
                        className="min-h-[44px] min-w-[44px] rounded-xl border border-[#E5E5E3] bg-white text-[#0A0A0A] flex items-center justify-center shrink-0"
                        aria-label={`Manage stock and settings for ${store.storeName}`}
                      >
                        <SlidersHorizontal className="w-4 h-4" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </section>

      <QrSuccessModal
        store={selectedQrStore}
        mode="preview"
        onClose={() => setSelectedQrStore(null)}
      />

      <ManageStoreModal
        store={selectedManageStore}
        onClose={() => setSelectedManageStore(null)}
        onStoreUpdated={(updated) => {
          setStores((prev) =>
            prev.map((item) =>
              (item.id || item._id) === (updated.id || updated._id)
                ? { ...item, ...updated }
                : item,
            ),
          );
          setSelectedManageStore((prev) =>
            prev ? { ...prev, ...updated } : null,
          );
        }}
      />
    </div>
    </>
  );
}
