import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Plus,
  ShieldCheck,
  Store,
  X,
} from 'lucide-react';
import BrandMark from './BrandMark';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  {
    label: 'Dashboard',
    to: '/',
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: 'Add Pharmacy',
    to: '/add-pharmacy',
    icon: Store,
    end: false,
  },
  {
    label: 'Website Drafts',
    to: '/draft-requests',
    icon: FileText,
    end: false,
  },
  {
    label: 'Enquiries',
    to: '/enquiries',
    icon: MessageSquare,
    end: false,
  },
];

const ROUTE_META = {
  '/': {
    breadcrumb: 'Dashboard',
    title: 'Dashboard',
  },
  '/add-pharmacy': {
    breadcrumb: 'Add Pharmacy',
    title: 'Add Pharmacy',
  },
  '/draft-requests': {
    breadcrumb: 'Website Drafts',
    title: 'Website Draft Requests',
  },
  '/enquiries': {
    breadcrumb: 'Enquiries',
    title: 'Website Enquiries',
  },
};

export default function AppShell({ children }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const meta = ROUTE_META[location.pathname] || {
    breadcrumb: 'Control Panel',
    title: 'Control Panel',
  };

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white lg:rounded-2xl lg:border lg:border-[#E5E5E3] lg:shadow-[0_1px_2px_rgba(0,0,0,0.03)] p-4">
      <div>
        <div className="flex items-center justify-between px-2 pt-1 pb-6">
          <Link to="/" className="focus:outline-none">
            <BrandMark />
          </Link>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="lg:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl text-[#525252] hover:bg-[#F5F5F4] hover:text-[#0A0A0A]"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-2 pb-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8A8A87]">
            Control Panel
          </p>
        </div>

        <nav className="space-y-1.5" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  [
                    'flex items-center justify-between gap-3 min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-[#0A0A0A] text-white shadow-xs'
                      : 'text-[#525252] hover:bg-[#F5F5F4] hover:text-[#0A0A0A]',
                  ].join(' ')
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 pt-4 border-t border-[#EEEEEC]">
        <div className="rounded-xl bg-[#F8F8F7] border border-[#E9E9E7] px-3 py-2.5">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0A0A0A]">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>UPFSDA Circular</span>
          </div>
          <p className="mt-1 text-xs text-[#6B6B6A] leading-relaxed">
            FSDA/OC/2026-27/3208
          </p>
        </div>

        <div className="flex items-center gap-3 px-2 py-1">
          <div className="w-9 h-9 rounded-full bg-[#0A0A0A] text-white text-xs font-semibold flex items-center justify-center shrink-0">
            {user?.initials || 'RX'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-[#0A0A0A] truncate">
              {user?.name || 'Field Admin'}
            </p>
            <p className="text-xs text-[#737373] truncate">
              {user?.email || 'admin@rxassure.store'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E5E5E3] bg-white text-sm font-medium text-[#262626] hover:bg-[#F5F5F4] hover:border-[#D4D4D1] transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F3F3F2] text-[#0A0A0A]">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 2xl:w-72 lg:p-4 lg:z-30">
        {sidebarContent}
      </aside>

      {/* Mobile & Tablet Off-Canvas Drawer */}
      <div
        className={`lg:hidden fixed inset-0 z-50 transition-opacity duration-200 ${
          drawerOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!drawerOpen}
      >
        <div
          className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
          onClick={() => setDrawerOpen(false)}
        />
        <aside
          className={`relative h-full w-72 max-w-[85vw] bg-white shadow-2xl transition-transform duration-200 ease-out ${
            drawerOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {sidebarContent}
        </aside>
      </div>

      {/* Main Content Area */}
      <div className="lg:pl-64 2xl:pl-72 min-h-screen flex flex-col">
        <div className="max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-8 2xl:px-12 py-4 flex-1 flex flex-col">
          {/* Top Header Bar */}
          <header className="bg-white border border-[#E5E5E3] rounded-2xl px-4 sm:px-6 py-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="lg:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] -ml-1.5 rounded-xl border border-[#E5E5E3] bg-white text-[#0A0A0A] hover:bg-[#F5F5F4]"
                aria-label="Open navigation menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="min-w-0 flex items-center gap-2 text-sm">
                <span className="hidden sm:inline text-[#8A8A87]">
                  ctrl.rxassure.store
                </span>
                <span className="hidden sm:inline text-[#D4D4D1]">/</span>
                <h1 className="font-medium text-[#0A0A0A] truncate">
                  {meta.title}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <a
                href="https://up.rxassure.store"
                target="_blank"
                rel="noreferrer"
                className="hidden md:inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl text-sm font-medium text-[#525252] hover:text-[#0A0A0A] hover:bg-[#F5F5F4] transition-colors"
              >
                <span>up.rxassure.store</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>

              {location.pathname !== '/add-pharmacy' && (
                <Link
                  to="/add-pharmacy"
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-[#0A0A0A] text-white text-sm font-medium hover:bg-[#1F1F1F] transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Pharmacy</span>
                </Link>
              )}

              <div
                className="hidden sm:flex w-10 h-10 rounded-full bg-[#0A0A0A] text-white text-xs font-semibold items-center justify-center shrink-0"
                title={user?.name || 'Superadmin'}
              >
                {user?.initials || 'RX'}
              </div>
            </div>
          </header>

          <main className="flex-1 pt-6 sm:pt-8 pb-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
