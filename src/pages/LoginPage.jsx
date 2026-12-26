import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  QrCode,
  ShieldCheck,
} from 'lucide-react';
import BrandMark from '../components/BrandMark';
import { USE_MOCK_API } from '../config/api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    const target = location.state?.from?.pathname || '/';
    return <Navigate to={target} replace />;
  }

  const handleFillDemo = () => {
    setEmail('admin@rxassure.store');
    setPassword('rxassure2026');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Enter your admin email or username and password.');
      return;
    }

    setLoading(true);
    try {
      await login({ email, password, rememberMe });
      const target = location.state?.from?.pathname || '/';
      navigate(target, { replace: true });
    } catch (err) {
      setError(err.message || 'Sign in failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Sign In</title>
        <meta
          name="description"
          content="Sign in to manage the RxAssure UPFSDA Superadmin Control Panel."
        />
        <link rel="canonical" href="https://ctrl.rxassure.store/login" />
      </Helmet>
      <div className="min-h-screen bg-[#F3F3F2] p-3 sm:p-5 lg:p-6 flex items-stretch">
      <div className="max-w-[1600px] mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
        {/* Left Editorial Showcase Panel (Desktop) */}
        <section className="hidden lg:flex relative rounded-2xl overflow-hidden border border-[#E2DFD7] bg-gradient-to-br from-[#EFECE6] via-[#E6E1D8] to-[#D9D1C5] p-10 xl:p-14 flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/80 backdrop-blur-sm border border-black/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#0A0A0A]">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
              UPFSDA FSDA/OC/2026-27/3208
            </span>
            <span className="text-xs font-medium text-[#5C5850]">
              up.rxassure.store
            </span>
          </div>

          {/* Minimalist Architectural Specimen Card */}
          <div className="my-auto py-8 flex items-center justify-center">
            <div className="w-full max-w-md rounded-2xl bg-white/90 backdrop-blur-md border border-black/10 shadow-[0_24px_60px_-20px_rgba(10,10,10,0.16)] p-6 space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-block rounded-md bg-[#0A0A0A] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-white">
                    Verified Counter Standee
                  </span>
                  <h2 className="mt-3 text-xl font-semibold tracking-tight text-[#0A0A0A]">
                    Sharma Medical Store
                  </h2>
                  <p className="text-xs text-[#6B6B6A] mt-0.5">
                    Sanjay Place, Agra • Form 20 &amp; 21 Compliant
                  </p>
                </div>
                <div className="w-14 h-14 rounded-xl bg-[#F5F5F4] border border-[#E5E5E3] flex items-center justify-center shrink-0">
                  <QrCode className="w-8 h-8 text-[#0A0A0A]" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-[#EEEEEC]">
                <div className="rounded-xl bg-[#F8F8F7] p-3">
                  <p className="text-[10px] uppercase tracking-[0.08em] text-[#737373]">
                    Onboarding
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#0A0A0A]">
                    &lt; 5 Mins
                  </p>
                </div>
                <div className="rounded-xl bg-[#F8F8F7] p-3">
                  <p className="text-[10px] uppercase tracking-[0.08em] text-[#737373]">
                    Portal Load
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#0A0A0A]">
                    &lt; 1.5s 4G
                  </p>
                </div>
                <div className="rounded-xl bg-[#F8F8F7] p-3">
                  <p className="text-[10px] uppercase tracking-[0.08em] text-[#737373]">
                    Themes
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#0A0A0A]">
                    30 Combos
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="max-w-md">
            <p className="text-xl xl:text-2xl font-medium tracking-[-0.02em] leading-snug text-[#171614]">
              Storefronts, drug licences, and counter QR compliance considered in one place.
            </p>
            <p className="mt-2 text-xs font-medium uppercase tracking-[0.12em] text-[#5C5850]">
              Uttar Pradesh Pharmacy Transparency Network
            </p>
          </div>
        </section>

        {/* Right Auth Panel */}
        <section className="bg-white rounded-2xl border border-[#E5E5E3] shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex items-center justify-center p-6 sm:p-10 lg:p-14">
          <div className="max-w-md w-full">
            <div className="flex flex-col items-center text-center">
              <BrandMark />

              <span className="mt-7 inline-flex items-center rounded-md bg-[#0A0A0A] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
                Private Workspace
              </span>

              <h1 className="mt-4 text-3xl sm:text-[38px] font-semibold tracking-[-0.03em] text-[#0A0A0A]">
                Welcome back.
              </h1>
              <p className="mt-2 text-sm text-[#6B6B6A]">
                Sign in to manage the RxAssure Superadmin Control Panel.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-800"
                >
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-medium text-[#262626] mb-1.5"
                >
                  Admin Email or Username
                </label>
                <input
                  id="admin-email"
                  type="text"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@rxassure.store"
                  className="w-full min-h-[44px] rounded-xl border border-[#E5E5E3] bg-white px-3.5 text-sm text-[#0A0A0A] placeholder:text-[#A3A3A0] focus:border-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[#0A0A0A]/10 transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-medium text-[#262626] mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full min-h-[44px] rounded-xl border border-[#E5E5E3] bg-white pl-3.5 pr-12 text-sm text-[#0A0A0A] placeholder:text-[#A3A3A0] focus:border-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[#0A0A0A]/10 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 flex items-center justify-center min-w-[44px] min-h-[44px] text-[#737373] hover:text-[#0A0A0A]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 text-xs">
                <label className="inline-flex items-center gap-2 min-h-[44px] text-[#525252] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-[#D4D4D1] accent-[#0A0A0A]"
                  />
                  <span>Keep session active</span>
                </label>

                <span className="text-[#8A8A87]">ctrl.rxassure.store</span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[46px] rounded-xl bg-[#0A0A0A] hover:bg-[#1F1F1F] disabled:opacity-70 text-white text-sm font-medium px-4 flex items-center justify-center gap-2 transition-colors"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In to Control Panel</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {USE_MOCK_API ? (
              <div className="mt-6 rounded-xl border border-[#EAEAE8] bg-[#F8F8F7] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="text-xs text-[#525252]">
                  <span className="font-medium text-[#0A0A0A]">
                    Demo Mode Ready:
                  </span>{' '}
                  Use any credentials or load sample login.
                </div>
                <button
                  type="button"
                  onClick={handleFillDemo}
                  className="inline-flex items-center justify-center min-h-[36px] px-3 rounded-lg border border-[#DCDCD9] bg-white text-xs font-medium text-[#0A0A0A] hover:bg-[#F3F3F2] transition-colors shrink-0"
                >
                  Fill Demo
                </button>
              </div>
            ) : (
              <p className="mt-6 text-center text-xs text-[#8A8A87]">
                Internal field team access only • UPFSDA onboarding portal.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
    </>
  );
}
