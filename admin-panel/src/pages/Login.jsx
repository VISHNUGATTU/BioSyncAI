import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Lock,
  Mail,
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  ShieldCheck,
  Activity,
  Cpu,
  Database,
  CheckCircle2,
} from 'lucide-react';
import useAuthStore from '../store/authStore';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const result = await login(email, password);
      if (result.success) {
        navigate('/dashboard');
        return;
      }
      setError(result.error);
    } catch {
      setError('Unable to authenticate. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen w-full bg-slate-50 text-slate-900">
      {/* ── Left Light Clinical Showcase Panel ── */}
      <section className="saas-grid-bg relative hidden w-[52%] flex-col justify-between overflow-hidden border-r border-slate-200 bg-gradient-to-br from-cyan-50/90 via-white to-blue-50/70 p-10 lg:flex xl:p-14">
        <div className="pointer-events-none absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full bg-cyan-200/40 blur-[110px]" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-[360px] w-[360px] rounded-full bg-emerald-200/35 blur-[100px]" />

        {/* Top Brand & Back to SaaS Site */}
        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-200 bg-white shadow-xs">
              <img src="/biosync-logo.svg" alt="BioSync AI" className="h-6 w-6 object-contain" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-[19px] font-extrabold tracking-tight text-slate-950">
                  BioSync<span className="text-cyan-600">AI</span>
                </p>
                <span className="rounded-md border border-cyan-200 bg-cyan-50 px-1.5 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-wider text-cyan-800">
                  CORE v3.4
                </span>
              </div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
                Clinical Command &amp; Diagnostics
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2 rounded-full border border-emerald-200 bg-white/90 px-3 py-1.5 shadow-2xs">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" />
            </span>
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-700">
              ABDM M1–M3 ONLINE
            </span>
          </div>
        </div>

        {/* Center Clinical Overview */}
        <div className="relative z-10 my-auto max-w-lg py-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-200 bg-white px-3 py-1 font-mono text-[10.5px] font-bold uppercase tracking-wider text-cyan-700 shadow-2xs">
            Institutional Operations Portal
          </span>
          <h2 className="mt-4 text-[34px] font-black leading-[1.12] tracking-tight text-slate-950">
            Real-Time Metabolic Surveillance &amp; KDS Control.
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
            Govern 8-stage doorstep phlebotomy custody, NABL biomarker sign-off, 7-compartment RK4 digital twin telemetry, and cloud kitchen 3-phase thermal dispatch from one unified console.
          </p>

          <div className="mt-6 space-y-2.5 text-[13.5px] font-semibold text-slate-700">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-600" />
              Patient-confined offline inference (Zero public LLM leakage)
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-600" />
              Cryptographic SHA-256 audit trail &amp; RBAC enforcement
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-600" />
              Live VITALS_GUARD &amp; 15-botanical pharmacovigilance alerts
            </div>
          </div>
        </div>

        {/* Bottom Live Telemetry Cards */}
        <div className="relative z-10 grid grid-cols-3 gap-3.5">
          <div className="rounded-2xl border border-slate-200/90 bg-white/90 p-4 shadow-xs backdrop-blur-md">
            <div className="flex items-center gap-2 text-cyan-700">
              <Activity size={15} />
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                8-Stage Pipeline
              </span>
            </div>
            <p className="mt-1.5 font-mono text-[18px] font-black text-slate-950 tabular-nums">
              99.8% SLA
            </p>
            <p className="text-[11px] text-slate-500">Sample custody</p>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white/90 p-4 shadow-xs backdrop-blur-md">
            <div className="flex items-center gap-2 text-blue-700">
              <Cpu size={15} />
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Clinical AI Engine
              </span>
            </div>
            <p className="mt-1.5 font-mono text-[18px] font-black text-slate-950 tabular-nums">
              &lt; 45 ms
            </p>
            <p className="text-[11px] text-slate-500">RK4 Digital Twin</p>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white/90 p-4 shadow-xs backdrop-blur-md">
            <div className="flex items-center gap-2 text-emerald-700">
              <Database size={15} />
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Audit Ledger
              </span>
            </div>
            <p className="mt-1.5 font-mono text-[18px] font-black text-slate-950">
              SHA-256
            </p>
            <p className="text-[11px] text-slate-500">FHIR R4 &amp; KDS</p>
          </div>
        </div>
      </section>

      {/* ── Right Light Authentication Panel ── */}
      <section className="relative flex w-full flex-col justify-center bg-white px-6 py-12 sm:px-12 lg:w-[48%] lg:px-16 xl:px-20">
        {/* Top-left / Top-right Return to Business Website */}
        <div className="absolute left-6 right-6 top-6 flex items-center justify-between sm:left-10 sm:right-10">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-[12.5px] font-bold text-slate-700 transition hover:border-cyan-400 hover:bg-cyan-50/50 hover:text-cyan-800"
          >
            <ArrowLeft size={14} />
            Back to Website
          </Link>

          <span className="hidden font-mono text-[10.5px] font-bold uppercase tracking-wider text-slate-400 sm:inline-block">
            ADMIN PORTAL
          </span>
        </div>

        {/* Mobile Brand Header */}
        <div className="mb-8 mt-10 flex items-center gap-3 lg:hidden">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-200 bg-cyan-50/60 shadow-2xs">
            <img src="/biosync-logo.svg" alt="BioSync AI" className="h-6 w-6 object-contain" />
          </div>
          <div>
            <p className="text-[17px] font-extrabold tracking-tight text-slate-950">
              BioSync<span className="text-cyan-600">AI</span>
            </p>
            <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-slate-400">
              Admin Command Console
            </p>
          </div>
        </div>

        <div className="mx-auto w-full max-w-[410px]">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-cyan-800">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-600" />
            Authorized Personnel Only
          </div>

          <h1 className="mt-2 text-[28px] font-black tracking-tight text-slate-950">
            Command Center Sign In
          </h1>
          <p className="mt-1.5 text-[13.5px] text-slate-500">
            Enter your administrator credentials to access live clinical &amp; KDS operations.
          </p>

          {/* Error Banner */}
          {error && (
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-rose-600" />
              <div>
                <p className="text-[12px] font-bold text-rose-800">Authentication failed</p>
                <p className="mt-0.5 text-[12px] text-rose-700">{error}</p>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            {/* Email */}
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500"
              >
                Administrator Email
              </label>
              <div className="group relative">
                <Mail
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-cyan-600"
                />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  placeholder="admin@biosync.ai"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-[13.5px] font-medium text-slate-900 shadow-2xs outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="admin-password"
                  className="text-[11px] font-bold uppercase tracking-wider text-slate-500"
                >
                  Security Key / Password
                </label>
                <a
                  href="#reset"
                  onClick={(e) => e.preventDefault()}
                  className="text-[11.5px] font-semibold text-cyan-700 hover:text-cyan-800"
                >
                  Forgot key?
                </a>
              </div>
              <div className="group relative">
                <Lock
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-cyan-600"
                />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-11 text-[13.5px] font-medium text-slate-900 shadow-2xs outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="group relative mt-2 flex h-11 w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-cyan-600 via-cyan-600 to-blue-600 text-[13.5px] font-bold text-white shadow-lg shadow-cyan-600/20 transition-all hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  <span>Authenticating Session…</span>
                </>
              ) : (
                <>
                  <span>Launch Command Console</span>
                  <ArrowRight
                    size={15}
                    strokeWidth={2.5}
                    className="transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </>
              )}
            </button>
          </form>

          {/* Security Footer Badge */}
          <div className="mt-8 flex items-center gap-3.5 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <ShieldCheck size={17} />
            </div>
            <div>
              <p className="text-[12px] font-bold text-slate-800">
                AES-256-GCM &amp; RBAC Protected
              </p>
              <p className="text-[11px] text-slate-600">
                All administrative actions are logged to the immutable audit trail.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Login;
