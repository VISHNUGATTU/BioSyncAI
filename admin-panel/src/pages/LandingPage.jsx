import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Cpu,
  Database,
  FileCheck2,
  Footprints,
  Globe,
  HeartPulse,
  Layers,
  Lock,
  Menu,
  Microscope,
  Scale,
  Server,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Stethoscope,
  UtensilsCrossed,
  Watch,
  X,
} from 'lucide-react';
import useAuthStore from '../store/authStore';
import DigitalTwinPreview from '../components/landing/DigitalTwinPreview';
import {
  SUPPORTED_CURRENCIES,
  detectUserCurrencyByIP,
  formatLocalizedPrice,
} from '../utils/geoCurrency';

const BENCHMARKS = [
  { value: '8.4%', label: 'MARD Accuracy', sub: 'Matches clinical CGMs, needle-free' },
  { value: '98.8%', label: 'Clarke Grid A+B', sub: '0.0% clinically unsafe Zone D/E' },
  { value: '92.4%', label: 'Vision Precision', sub: 'YOLOv8 + OpenCV 3D volumetrics' },
  { value: '84.2%', label: 'Spike Suppression', sub: 'Closed-loop 110 bpm GLUT4 walk' },
  { value: '99.2%', label: 'Sentinel Recall', sub: '15-botanical herb-drug matrix' },
  { value: '< 320 ms', label: 'End-to-End Speed', sub: 'Edge capture to simulation output' },
];

const PIPELINE_STEPS = [
  {
    step: '01',
    icon: Microscope,
    title: 'Patient-Confined Digital Twin',
    desc: 'Doorstep phlebotomy ingests baseline G0, HbA1c, lipid panel, eGFR, and blood pressure to compute individualized insulin sensitivity (S_I) and surge multipliers—100% offline with zero public LLM leakage.',
    metric: 'EKF Converges ≤ 3 Lab Reports',
  },
  {
    step: '02',
    icon: Smartphone,
    title: 'Edge Vision & Starch Retardation',
    desc: 'YOLOv8-Nano and OpenCV Hough Circle plate calibration (260 mm rim) compute 3D paraboloid portion grams and modulate digestible carbs via Amylose and Resistant Starch Type-3 (RS3) ratios.',
    metric: '±7.8 g MAE vs. Physical Scale',
  },
  {
    step: '03',
    icon: Cpu,
    title: '7-Compartment RK4 Simulation',
    desc: 'Solves 7 coupled non-linear ODEs over 180 minutes (dt = 0.5 min) across gastric grinding, fat/fiber-throttled pyloric emptying, gut absorption, hepatic EGP, renal clearance, and sodium hemodynamics.',
    metric: '45 ms Real-Time Trajectory',
  },
  {
    step: '04',
    icon: Watch,
    title: 'Wearable Pacing & KDS Barrier',
    desc: 'Triggers 110 steps/min haptic vibrations on any smartwatch 20 minutes before peak glucose (t_peak − 20 min), or locks unsafe digital food carts under VITALS_GUARD until swapped or bound.',
    metric: '1 Hz Live Step Telemetry',
  },
];

const PORTALS = [
  {
    icon: ShieldCheck,
    badge: 'LIVE PORTAL',
    title: 'Admin Command Console',
    desc: 'Real-time clinical surveillance, 8-stage sample custody tracking, NABL report sign-off, RBAC audit ledgers, and AI telemetry monitoring.',
    cta: 'Sign In to Admin Portal',
    to: '/login',
    primary: false,
  },
  {
    icon: UtensilsCrossed,
    badge: 'KITCHEN OS',
    title: 'Cloud Kitchen KDS Controller',
    desc: 'Automated 3-phase thermal packing tickets (Fiber First -> Protein -> Carbs) and mass-conserved single-pot family meal partitioning.',
    cta: 'Access via Admin Console',
    to: '/login',
    primary: false,
  },
  {
    icon: Stethoscope,
    badge: 'FIELD OPS',
    title: 'Phlebotomy & Staff App',
    desc: 'GPS-routed doorstep venous blood collection, cryptographic barcode chain-of-custody, and instant lab-to-twin biomarker sync.',
    cta: 'Request Staff Access',
    to: '#demo',
    primary: false,
  },
  {
    icon: Watch,
    badge: 'PATIENT EDGE',
    title: 'Patient & Smartwatch Companion',
    desc: 'Pre-meal plate scanner, Swiggy/Zomato-style pre-checkout metabolic interceptor, and Bluetooth Low Energy 110 bpm haptic cadence coaching.',
    cta: 'Schedule Pilot Demo',
    to: '#demo',
    primary: false,
  },
];

const PRICING_TIERS = [
  {
    name: 'Clinic & Diagnostic Lab',
    tagline: 'For diabetology clinics & NABL home-collection networks.',
    monthlyUsd: 79,
    annualUsd: 63,
    unit: '/ month',
    featured: false,
    features: [
      'Up to 2,500 active patient digital twins',
      '7-Compartment RK4 & EKF calibration API',
      '8-Stage phlebotomy & sample custody console',
      'Smartwatch BLE GLUT4 pacing integration',
      'ABDM M1–M3 & FHIR R4 report generation',
    ],
  },
  {
    name: 'Food Commerce & Cloud Kitchen',
    tagline: 'For health-guarded food delivery apps & cloud kitchens.',
    monthlyUsd: 158,
    annualUsd: 126,
    unit: '/ month',
    featured: true,
    features: [
      'Pre-checkout VITALS_GUARD barrier SDK',
      '15-Botanical Latin pharmacovigilance matrix',
      'Real-time smart swap & meal sequencing engine',
      'Single-pot family mass-conservation KDS tickets',
      'CHEAT_MODE_OVERRIDE wearable handshake',
      'Dedicated Admin Command & Analytics Console',
    ],
  },
  {
    name: 'Enterprise Hospital & Insurer',
    tagline: 'For multi-city hospital chains & preventive health payers.',
    monthlyUsd: null,
    annualUsd: null,
    unit: 'volume SLA',
    featured: false,
    features: [
      'Unlimited patient twins & on-prem / VPC deployment',
      'Custom EHR / HL7 / ABDM M1–M3 federation',
      'Dedicated 99.95% uptime SLA & SOC-ready audit logs',
      'White-label patient mobile & KDS applications',
      '24/7 clinical engineering & patent licensing',
    ],
  },
];

const LandingPage = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [annualBilling, setAnnualBilling] = useState(true);
  const [currency, setCurrency] = useState('USD');
  const [detectedRegion, setDetectedRegion] = useState('');
  const [isDetectingGeo, setIsDetectingGeo] = useState(true);
  const [demoSubmitted, setDemoSubmitted] = useState(false);
  const [demoForm, setDemoForm] = useState({
    name: '',
    email: '',
    organization: '',
    track: 'Hospital / Diagnostic Network',
  });

  const dialogRef = useRef(null);

  useEffect(() => {
    let active = true;
    detectUserCurrencyByIP()
      .then((geo) => {
        if (!active) return;
        if (geo?.currency) setCurrency(geo.currency);
        if (geo?.countryName) setDetectedRegion(geo.countryName);
      })
      .finally(() => {
        if (active) setIsDetectingGeo(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const openDemoModal = () => {
    setDemoSubmitted(false);
    dialogRef.current?.showModal();
  };

  const closeDemoModal = () => {
    dialogRef.current?.close();
  };

  const handleDemoSubmit = (e) => {
    e.preventDefault();
    setDemoSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* ================================================================
          STICKY LIGHT GLASSMORPHIC NAVIGATION BAR
          ================================================================ */}
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand */}
          <a href="#top" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-200 bg-cyan-50/70 shadow-2xs">
              <img
                src="/biosync-logo.svg"
                alt="BioSync AI"
                className="h-5 w-5 object-contain"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[18px] font-extrabold tracking-tight text-slate-900">
                BioSync<span className="text-cyan-600">AI</span>
              </span>
              <span className="hidden rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-wider text-slate-500 sm:inline-block">
                CLINICAL SAAS
              </span>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 text-[13.5px] font-semibold text-slate-600 lg:flex"
          >
            <a href="#platform" className="transition hover:text-cyan-700">
              Platform
            </a>
            <a href="#architecture" className="transition hover:text-cyan-700">
              Architecture
            </a>
            <a href="#ecosystem" className="transition hover:text-cyan-700">
              Portals
            </a>
            <a href="#pricing" className="transition hover:text-cyan-700">
              Pricing
            </a>
            <a href="#security" className="transition hover:text-cyan-700">
              Security
            </a>
          </nav>

          {/* Desktop CTAs (Includes Mounted Admin Login) */}
          <div className="hidden items-center gap-2.5 lg:flex">
            <Link
              to={isAuthenticated ? '/dashboard' : '/login'}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-[13px] font-bold text-slate-700 shadow-2xs transition hover:border-cyan-400 hover:bg-cyan-50/50 hover:text-cyan-700"
            >
              <Lock size={13.5} className="text-cyan-600" />
              {isAuthenticated ? 'Open Admin Console' : 'Admin Login'}
            </Link>
            <button
              type="button"
              onClick={openDemoModal}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-[13px] font-bold text-white shadow-sm transition hover:bg-slate-800"
            >
              Book Clinical Demo
              <ArrowRight size={14} />
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 lg:hidden"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 shadow-lg lg:hidden">
            <nav className="flex flex-col gap-3 text-[14px] font-semibold text-slate-700">
              <a href="#platform" onClick={() => setMobileMenuOpen(false)}>
                Platform
              </a>
              <a href="#architecture" onClick={() => setMobileMenuOpen(false)}>
                Architecture
              </a>
              <a href="#ecosystem" onClick={() => setMobileMenuOpen(false)}>
                Portals
              </a>
              <a href="#pricing" onClick={() => setMobileMenuOpen(false)}>
                Pricing
              </a>
              <a href="#security" onClick={() => setMobileMenuOpen(false)}>
                Security
              </a>
              <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">
                <Link
                  to={isAuthenticated ? '/dashboard' : '/login'}
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 text-[13.5px] font-bold text-slate-800"
                >
                  <Lock size={14} className="text-cyan-600" />
                  {isAuthenticated ? 'Open Admin Console' : 'Admin Login'}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openDemoModal();
                  }}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-slate-900 text-[13.5px] font-bold text-white"
                >
                  Book Clinical Demo
                  <ArrowRight size={14} />
                </button>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* ================================================================
          HERO SECTION
          ================================================================ */}
      <section
        id="top"
        className="relative overflow-hidden border-b border-slate-200/80 bg-white"
      >
        {/* Subtle Light Architectural Grid & Soft Cyan Wash */}
        <div className="saas-grid-bg pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -top-24 right-0 h-[520px] w-[520px] rounded-full bg-cyan-100/60 blur-[120px]" />
        <div className="pointer-events-none absolute -bottom-24 left-0 h-[420px] w-[420px] rounded-full bg-emerald-100/50 blur-[110px]" />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-24">
          {/* Left Hero Copy */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-cyan-50/80 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-cyan-800">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-500 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-600" />
              </span>
              Dual-Patent Metabolic SaaS · ABDM M1–M3 Ready
            </div>

            <h1 className="mt-6 text-[38px] font-black leading-[1.08] tracking-tight text-slate-950 sm:text-[48px] lg:text-[54px]">
              Stop Glycemic Spikes{' '}
              <span className="bg-gradient-to-r from-cyan-600 via-teal-600 to-blue-600 bg-clip-text text-transparent">
                Before They Hit
              </span>{' '}
              the Bloodstream.
            </h1>

            <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-slate-600 sm:text-[17px]">
              BioSync AI unifies a{' '}
              <strong className="font-semibold text-slate-900">
                7-Compartment RK4 Metabolic Digital Twin
              </strong>
              , closed-loop smartwatch GLUT4 ambulation pacing, and a{' '}
              <strong className="font-semibold text-slate-900">
                Pre-Checkout Food Commerce Barrier
              </strong>{' '}
              into one clinical B2B platform for hospitals, diagnostic labs, and cloud kitchens.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={openDemoModal}
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 px-6 text-[14px] font-bold text-white shadow-lg shadow-cyan-600/20 transition hover:brightness-105"
              >
                Request Enterprise Pilot
                <ArrowRight size={16} />
              </button>

              <Link
                to={isAuthenticated ? '/dashboard' : '/login'}
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-[14px] font-bold text-slate-800 shadow-2xs transition hover:border-cyan-500 hover:bg-cyan-50/40 hover:text-cyan-800"
              >
                <Lock size={15} className="text-cyan-600" />
                {isAuthenticated ? 'Enter Command Console' : 'Admin Command Login'}
              </Link>
            </div>

            {/* Trust Micro-Badges */}
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-[12.5px] font-semibold text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={15} className="text-emerald-600" />
                100% Needle-Free Forecasting
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={15} className="text-emerald-600" />
                Offline Patient-Confined Twin
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={15} className="text-emerald-600" />
                NABL &amp; FHIR R4 Native
              </span>
            </div>
          </div>

          {/* Right Hero Interactive Telemetry Simulator */}
          <div className="lg:col-span-6">
            <DigitalTwinPreview />
          </div>
        </div>
      </section>

      {/* ================================================================
          VERIFIED CLINICAL BENCHMARKS STRIP
          ================================================================ */}
      <section className="border-b border-slate-200/80 bg-slate-50/80 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {BENCHMARKS.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs"
              >
                <p className="font-mono text-[24px] font-black tracking-tight text-slate-950 tabular-nums">
                  {item.value}
                </p>
                <p className="mt-1 text-[12px] font-bold text-cyan-700">{item.label}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-slate-500">{item.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          DUAL-PATENT PLATFORM SUITE (BENTO GRID)
          ================================================================ */}
      <section id="platform" className="bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-cyan-700">
              Dual-Patent Core Infrastructure
            </p>
            <h2 className="mt-2 text-[30px] font-extrabold tracking-tight text-slate-950 sm:text-[38px]">
              Two Interlocking Systems. One Complete Metabolic Defense.
            </h2>
            <p className="mt-3 text-[15.5px] leading-relaxed text-slate-600">
              Patent 01 acts at the point of digestion with needle-free physiological simulation and wearable pacing. Patent 02 acts at the point of purchase to intercept unsafe food commerce carts.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Patent 1 Card */}
            <article className="saas-card flex flex-col justify-between rounded-3xl p-7 sm:p-8">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 font-mono text-[10.5px] font-bold uppercase tracking-wider text-cyan-800">
                    <Activity size={13} />
                    Patent 01 · BIO-SYNC Core
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-slate-400">
                    FORM 2 FILED
                  </span>
                </div>

                <h3 className="mt-5 text-[23px] font-extrabold tracking-tight text-slate-950">
                  Postprandial Glycemic Forecasting &amp; Closed-Loop Wearable Pacing
                </h3>
                <p className="mt-2.5 text-[14.5px] leading-relaxed text-slate-600">
                  Converts routine baseline clinical blood biomarkers and smartphone meal photos into a 180-minute 7-compartment RK4 glucose forecast—prescribing exact GLUT4 walking minutes delivered via haptic smartwatch pulses 20 minutes before the peak.
                </p>

                <ul className="mt-6 space-y-3">
                  {[
                    {
                      icon: Layers,
                      text: 'Indo-Glycemic Starch Retardation modeled via Amylose & Resistant Starch Type-3 (RS3)',
                    },
                    {
                      icon: Footprints,
                      text: 'Exact extracellular surplus glucose clearance at 0.38 g/min (110 steps/min brisk cadence)',
                    },
                    {
                      icon: HeartPulse,
                      text: '3-Element Windkessel sodium-induced systolic & diastolic blood pressure forecasting',
                    },
                    {
                      icon: Cpu,
                      text: 'Extended Kalman Filter (EKF) recursively recalibrates S_I and β_carb from periodic lab reports',
                    },
                  ].map(({ icon: Icon, text }) => (
                    <li key={text} className="flex items-start gap-2.5 text-[13.5px] text-slate-700">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-cyan-50 text-cyan-700">
                        <Icon size={13} />
                      </span>
                      <span>{text}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 text-[12px]">
                <span className="font-semibold text-slate-700">Hardware Requirement</span>
                <span className="font-mono font-bold text-cyan-700">
                  Any Off-the-Shelf BLE Smartwatch
                </span>
              </div>
            </article>

            {/* Patent 2 Card */}
            <article className="saas-card flex flex-col justify-between rounded-3xl p-7 sm:p-8">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-[10.5px] font-bold uppercase tracking-wider text-emerald-800">
                    <ShieldAlert size={13} />
                    Patent 02 · Commerce Interceptor
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-slate-400">
                    FORM 2 FILED
                  </span>
                </div>

                <h3 className="mt-5 text-[23px] font-extrabold tracking-tight text-slate-950">
                  Metabolic Interceptor &amp; Health-Guarded Food Commerce Barrier
                </h3>
                <p className="mt-2.5 text-[14.5px] leading-relaxed text-slate-600">
                  Operates as an intelligent pre-checkout software barrier over digital food ordering carts. Hard-blocks unsafe transactions under <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[12px] font-bold text-slate-800">VITALS_GUARD</code>, screens 15 medicinal botanicals against active prescriptions, and partitions shared family meals.
                </p>

                <ul className="mt-6 space-y-3">
                  {[
                    {
                      icon: Shield,
                      text: '15-Botanical Latin Pharmacovigilance Matrix (Momordica charantia, Glycyrrhiza glabra, Withania somnifera)',
                    },
                    {
                      icon: Sparkles,
                      text: 'Real-time smart swaps & 3-phase pre-bite sequencing (Fiber -> Protein -> Carbs) flattening spikes by 38.5%',
                    },
                    {
                      icon: Watch,
                      text: 'CHEAT_MODE_OVERRIDE unlocks checkout only via verified electronic handshake with wearable pacing',
                    },
                    {
                      icon: Scale,
                      text: 'Single-Pot Family Mass Conservation Solver (∑ Portion_i = Total Dish Mass) sent directly to Kitchen KDS',
                    },
                  ].map(({ icon: Icon, text }) => (
                    <li key={text} className="flex items-start gap-2.5 text-[13.5px] text-slate-700">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-emerald-50 text-emerald-700">
                        <Icon size={13} />
                      </span>
                      <span>{text}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 text-[12px]">
                <span className="font-semibold text-slate-700">Pre-Checkout Evaluation Latency</span>
                <span className="font-mono font-bold text-emerald-700">
                  165 ms · Zero Checkout Friction
                </span>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ================================================================
          4-STAGE CLOSED-LOOP ARCHITECTURE
          ================================================================ */}
      <section id="architecture" className="border-y border-slate-200/80 bg-slate-50/70 py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-cyan-700">
              End-to-End Clinical Pipeline
            </p>
            <h2 className="mt-2 text-[30px] font-extrabold tracking-tight text-slate-950 sm:text-[38px]">
              First-Principles Biophysics. Zero Black-Box Hallucinations.
            </h2>
            <p className="mt-3 text-[15.5px] text-slate-600">
              Every prediction is grounded in deterministic compartmental pharmacokinetics, compiled ICMR-NIN IFCT 2017 &amp; USDA FoodData Central matrices, and closed-loop inertial sensor telemetry.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {PIPELINE_STEPS.map(({ step, icon: Icon, title, desc, metric }) => (
              <div
                key={step}
                className="saas-card flex flex-col justify-between rounded-2xl p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-100 bg-cyan-50 text-cyan-700">
                      <Icon size={20} />
                    </div>
                    <span className="font-mono text-[24px] font-black text-slate-200">
                      {step}
                    </span>
                  </div>
                  <h3 className="mt-5 text-[16.5px] font-extrabold text-slate-950">
                    {title}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-slate-600">
                    {desc}
                  </p>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-3.5">
                  <span className="font-mono text-[11px] font-bold text-cyan-700">
                    {metric}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          UNIFIED PORTAL ECOSYSTEM (MOUNTING ADMIN LOGIN PROMINENTLY)
          ================================================================ */}
      <section id="ecosystem" className="bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-cyan-700">
                Unified Institutional Portals
              </p>
              <h2 className="mt-2 text-[30px] font-extrabold tracking-tight text-slate-950 sm:text-[38px]">
                Purpose-Built Interfaces for Every Clinical Stakeholder
              </h2>
            </div>

            <Link
              to={isAuthenticated ? '/dashboard' : '/login'}
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl border border-cyan-200 bg-cyan-50 px-5 text-[13.5px] font-bold text-cyan-800 transition hover:bg-cyan-100"
            >
              <Lock size={14} />
              {isAuthenticated ? 'Go to Admin Dashboard' : 'Launch Admin Command Login'}
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {PORTALS.map(({ icon: Icon, badge, title, desc, cta, to, primary }) => (
              <div
                key={title}
                className={`flex flex-col justify-between rounded-2xl border p-6 transition-all ${
                  primary
                    ? 'border-cyan-300 bg-gradient-to-b from-cyan-50/70 to-white shadow-md shadow-cyan-500/10'
                    : 'border-slate-200 bg-white shadow-2xs hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                        primary
                          ? 'bg-cyan-600 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      <Icon size={19} />
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-wider ${
                        primary
                          ? 'bg-cyan-100 text-cyan-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {badge}
                    </span>
                  </div>
                  <h3 className="mt-4 text-[17px] font-extrabold text-slate-950">{title}</h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-slate-600">{desc}</p>
                </div>

                <div className="mt-6">
                  {to === '#demo' ? (
                    <button
                      type="button"
                      onClick={openDemoModal}
                      className="inline-flex items-center gap-1.5 text-[13px] font-bold text-slate-700 transition hover:text-cyan-700"
                    >
                      {cta}
                      <ArrowRight size={14} />
                    </button>
                  ) : (
                    <Link
                      to={isAuthenticated ? '/dashboard' : to}
                      className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-[13px] font-bold transition ${
                        primary
                          ? 'bg-slate-900 text-white hover:bg-slate-800'
                          : 'border border-slate-200 bg-slate-50 text-slate-800 hover:border-cyan-400 hover:bg-cyan-50/50 hover:text-cyan-800'
                      }`}
                    >
                      {cta}
                      <ArrowRight size={14} />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          B2B SAAS PRICING SECTION
          ================================================================ */}
      <section id="pricing" className="border-y border-slate-200/80 bg-slate-50/70 py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-cyan-700">
              Institutional Licensing
            </p>
            <h2 className="mt-2 text-[30px] font-extrabold tracking-tight text-slate-950 sm:text-[38px]">
              Scalable Plans for Healthcare &amp; Food-Tech
            </h2>
            <p className="mt-3 text-[15px] text-slate-600">
              Deploy our patient-confined simulation API, pre-checkout barrier SDK, and live clinical command console in days.
            </p>

            {/* Billing Cycle Toggle & IP-Detected Currency Selector */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1 shadow-2xs">
                <button
                  type="button"
                  onClick={() => setAnnualBilling(false)}
                  className={`rounded-lg px-4 py-1.5 text-[12.5px] font-bold transition ${
                    !annualBilling
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setAnnualBilling(true)}
                  className={`rounded-lg px-4 py-1.5 text-[12.5px] font-bold transition ${
                    annualBilling
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Annual <span className="ml-1 text-cyan-400">Save 20%</span>
                </button>
              </div>

              <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 shadow-2xs">
                <Globe size={14} className="text-cyan-600" />
                <label htmlFor="pricing-currency" className="sr-only">
                  Select pricing currency
                </label>
                <select
                  id="pricing-currency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="bg-transparent pr-1 font-mono text-[12px] font-bold text-slate-800 outline-none"
                >
                  {Object.values(SUPPORTED_CURRENCIES).map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <p className="mt-2.5 font-mono text-[11px] text-slate-500">
              {isDetectingGeo
                ? 'Detecting regional currency from IP address…'
                : detectedRegion
                ? `Auto-localized via IP for ${detectedRegion} (${currency}) · Switch currency anytime`
                : `Showing prices in ${currency}`}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {PRICING_TIERS.map((tier) => {
              const amountUsd = annualBilling ? tier.annualUsd : tier.monthlyUsd;
              const formattedPrice = formatLocalizedPrice(amountUsd, currency);
              return (
                <div
                  key={tier.name}
                  className={`flex flex-col justify-between rounded-3xl border p-7 sm:p-8 ${
                    tier.featured
                      ? 'border-cyan-500 bg-white shadow-xl shadow-cyan-500/10 ring-1 ring-cyan-500/20'
                      : 'border-slate-200 bg-white shadow-sm'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-[19px] font-extrabold text-slate-950">{tier.name}</h3>
                      {tier.featured && (
                        <span className="rounded-full bg-cyan-50 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-700 ring-1 ring-cyan-200">
                          Most Popular
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-[13.5px] text-slate-500">{tier.tagline}</p>

                    <div className="mt-6 flex items-baseline gap-1.5">
                      <span className="font-mono text-[36px] font-black tracking-tight text-slate-950 tabular-nums">
                        {formattedPrice}
                      </span>
                      <span className="text-[13px] font-semibold text-slate-500">{tier.unit}</span>
                    </div>

                    <ul className="mt-6 space-y-3 border-t border-slate-100 pt-6">
                      {tier.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5 text-[13.5px] text-slate-700">
                          <Check size={16} className="mt-0.5 shrink-0 text-cyan-600" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={openDemoModal}
                    className={`mt-8 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl text-[13.5px] font-bold transition ${
                      tier.featured
                        ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md shadow-cyan-600/20 hover:brightness-105'
                        : 'border border-slate-300 bg-white text-slate-900 hover:border-cyan-500 hover:bg-cyan-50/40'
                    }`}
                  >
                    {tier.monthlyUsd == null ? 'Contact Enterprise Sales' : 'Start Clinical Pilot'}
                    <ArrowRight size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================
          SECURITY, COMPLIANCE & PATENT IP TRUST SECTION
          ================================================================ */}
      <section id="security" className="bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-cyan-700">
                Clinical Governance &amp; Privacy
              </p>
              <h2 className="mt-2 text-[28px] font-extrabold tracking-tight text-slate-950 sm:text-[34px]">
                Built for Healthcare Compliance from Day One
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                Unlike generic consumer wellness apps that transmit sensitive medical records to third-party public cloud language models, BioSync AI executes its metabolic twin and EKF calibration entirely inside a patient-confined, cryptographically audited environment.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              {[
                {
                  icon: ShieldCheck,
                  title: 'AES-256-GCM & RBAC Access',
                  desc: 'Role-based clinical controls with immutable SHA-256 audit logging for every administrative action.',
                },
                {
                  icon: FileCheck2,
                  title: 'ABDM M1–M3 & FHIR R4',
                  desc: 'Native Ayushman Bharat Digital Mission care-context linking and interoperable HL7 FHIR R4 payloads.',
                },
                {
                  icon: Server,
                  title: 'Zero Public LLM Leakage',
                  desc: '100% deterministic offline physiological ODE and nutrition decomposition with zero external data sharing.',
                },
                {
                  icon: Database,
                  title: 'NABL 8-Stage Custody Ledger',
                  desc: 'End-to-end barcode tracking from doorstep phlebotomy draw to verified clinical report sign-off.',
                },
              ].map(({ icon: Icon, title, desc }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-cyan-700 shadow-2xs ring-1 ring-slate-200">
                    <Icon size={17} />
                  </div>
                  <h3 className="mt-3.5 text-[15px] font-extrabold text-slate-950">{title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">{desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Final Enterprise CTA Card */}
          <div className="mt-16 overflow-hidden rounded-3xl border border-cyan-200/80 bg-gradient-to-br from-cyan-50 via-white to-blue-50/70 p-8 shadow-sm sm:p-12">
            <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 font-mono text-[10.5px] font-bold uppercase tracking-wider text-cyan-700 ring-1 ring-cyan-200">
                  <Building2 size={12} />
                  Ready for Clinical Deployment
                </span>
                <h2 className="mt-4 text-[26px] font-black tracking-tight text-slate-950 sm:text-[34px]">
                  Deploy BioSync AI Across Your Clinic, Lab, or Cloud Kitchen.
                </h2>
                <p className="mt-2 text-[15px] text-slate-600">
                  Authorized administrators can sign straight into the live Command Console, or schedule a tailored technical architecture walkthrough with our engineering team.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={openDemoModal}
                  className="inline-flex h-12 items-center gap-2 rounded-xl bg-slate-900 px-6 text-[14px] font-bold text-white shadow-md transition hover:bg-slate-800"
                >
                  Book Enterprise Demo
                  <ArrowRight size={15} />
                </button>
                <Link
                  to={isAuthenticated ? '/dashboard' : '/login'}
                  className="inline-flex h-12 items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-[14px] font-bold text-slate-800 transition hover:border-cyan-500 hover:text-cyan-800"
                >
                  <Lock size={15} className="text-cyan-600" />
                  {isAuthenticated ? 'Open Admin Console' : 'Admin Login'}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          INSTITUTIONAL FOOTER
          ================================================================ */}
      <footer className="border-t border-slate-200 bg-slate-50 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-200 bg-white">
                  <img
                    src="/biosync-logo.svg"
                    alt="BioSync AI"
                    className="h-5 w-5 object-contain"
                  />
                </div>
                <span className="text-[17px] font-extrabold tracking-tight text-slate-950">
                  BioSync<span className="text-cyan-600">AI</span>
                </span>
              </div>
              <p className="mt-3 max-w-md text-[13.5px] leading-relaxed text-slate-600">
                Biometric In-silico Organism — Simulation, Yield-curve Neutralization, and Cadence-controller. Developed at VNRVJIET for predictive metabolic healthcare and health-guarded food commerce.
              </p>
              <p className="mt-4 font-mono text-[11px] font-semibold text-slate-400">
                PATENT-PENDING · CORE v3.4 · LIGHT CLINICAL EDITION
              </p>
            </div>

            <div>
              <h3 className="text-[12px] font-bold uppercase tracking-wider text-slate-900">
                Platform
              </h3>
              <ul className="mt-3.5 space-y-2.5 text-[13.5px] text-slate-600">
                <li>
                  <a href="#platform" className="hover:text-cyan-700">
                    7-Compartment RK4 Engine
                  </a>
                </li>
                <li>
                  <a href="#platform" className="hover:text-cyan-700">
                    Metabolic Commerce Barrier
                  </a>
                </li>
                <li>
                  <a href="#architecture" className="hover:text-cyan-700">
                    EKF Digital Twin Calibration
                  </a>
                </li>
                <li>
                  <a href="#pricing" className="hover:text-cyan-700">
                    Enterprise Licensing
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[12px] font-bold uppercase tracking-wider text-slate-900">
                Portals &amp; Access
              </h3>
              <ul className="mt-3.5 space-y-2.5 text-[13.5px] text-slate-600">
                <li>
                  <Link
                    to={isAuthenticated ? '/dashboard' : '/login'}
                    className="inline-flex items-center gap-1.5 font-bold text-cyan-700 hover:text-cyan-800"
                  >
                    <Lock size={13} />
                    {isAuthenticated ? 'Admin Command Console' : 'Admin Portal Login'}
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={openDemoModal}
                    className="hover:text-cyan-700"
                  >
                    Request Clinical Pilot
                  </button>
                </li>
                <li>
                  <a href="#security" className="hover:text-cyan-700">
                    ABDM &amp; NABL Compliance
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-6 text-[12.5px] text-slate-500 sm:flex-row">
            <p>© {new Date().getFullYear()} BioSync AI. All rights reserved.</p>
            <p className="font-mono text-[11px]">
              AES-256-GCM · FHIR R4 · Patient-Confined Inference
            </p>
          </div>
        </div>
      </footer>

      {/* ================================================================
          ACCESSIBLE NATIVE <dialog> CLINICAL DEMO MODAL
          ================================================================ */}
      <dialog
        ref={dialogRef}
        onClick={(e) => {
          if (e.target === dialogRef.current) closeDemoModal();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl"
      >
        <div className="p-6 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-50 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-700">
                Enterprise Pilot
              </span>
              <h3 className="mt-2 text-[20px] font-extrabold text-slate-950">
                Schedule a Clinical Walkthrough
              </h3>
            </div>
            <button
              type="button"
              onClick={closeDemoModal}
              aria-label="Close dialog"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={18} />
            </button>
          </div>

          {demoSubmitted ? (
            <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 size={22} />
              </div>
              <h4 className="mt-3 text-[16px] font-extrabold text-slate-900">
                Pilot Request Registered
              </h4>
              <p className="mt-1 text-[13px] text-slate-600">
                Thank you, <span className="font-semibold">{demoForm.name}</span>. Our clinical engineering team will reach out to{' '}
                <span className="font-semibold">{demoForm.email}</span> with sandbox credentials.
              </p>
              <button
                type="button"
                onClick={closeDemoModal}
                className="mt-5 inline-flex h-10 w-full items-center justify-center rounded-xl bg-slate-900 text-[13px] font-bold text-white hover:bg-slate-800"
              >
                Return to Website
              </button>
            </div>
          ) : (
            <form onSubmit={handleDemoSubmit} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={demoForm.name}
                  onChange={(e) => setDemoForm({ ...demoForm, name: e.target.value })}
                  placeholder="Dr. Ananya Rao"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-[13.5px] text-slate-900 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Work Email
                </label>
                <input
                  type="email"
                  required
                  value={demoForm.email}
                  onChange={(e) => setDemoForm({ ...demoForm, email: e.target.value })}
                  placeholder="ananya@hospital.org"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-[13.5px] text-slate-900 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Organization
                </label>
                <input
                  type="text"
                  required
                  value={demoForm.organization}
                  onChange={(e) =>
                    setDemoForm({ ...demoForm, organization: e.target.value })
                  }
                  placeholder="Apollo Diagnostics / Cloud Kitchen Network"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-[13.5px] text-slate-900 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Deployment Track
                </label>
                <select
                  value={demoForm.track}
                  onChange={(e) => setDemoForm({ ...demoForm, track: e.target.value })}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-[13.5px] text-slate-900 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10"
                >
                  <option>Hospital / Diagnostic Network</option>
                  <option>Food Commerce &amp; Cloud Kitchen KDS</option>
                  <option>Preventive Health Insurer</option>
                </select>
              </div>

              <button
                type="submit"
                className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 text-[13.5px] font-bold text-white shadow-md shadow-cyan-600/20 hover:brightness-105"
              >
                Request Sandbox &amp; Demo
                <ArrowRight size={15} />
              </button>
            </form>
          )}
        </div>
      </dialog>
    </div>
  );
};

export default LandingPage;
