'use client';

import Link from 'next/link';
import {
  ArrowRight, CheckCircle, Shield, Activity, MessageSquare,
  FileText, TrendingUp, Stethoscope, Truck, Star, Package,
  ChevronRight, Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { HeroIllustration } from '@/components/ui/spline-scene';

// ─── Data ─────────────────────────────────────────────────────────────────────
const TRUST_BADGES = [
  'SOC 2-ready',
  'End-to-end encryption',
  'RBAC access control',
  'Full audit logging',
];

const STATS = [
  { value: '98%',     label: 'Order accuracy' },
  { value: '< 2 days', label: 'Avg. processing' },
  { value: '500+',    label: 'Clinics connected' },
  { value: '10k+',   label: 'Orders processed' },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    icon: Stethoscope,
    title: 'Clinic creates order',
    desc: 'Provider submits DME order with clinical notes, diagnosis codes, and patient insurance info.',
    color: 'blue',
  },
  {
    step: '02',
    icon: Shield,
    title: 'Insurance verified',
    desc: 'Platform routes to payer for real-time eligibility check, prior auth, and coverage confirmation.',
    color: 'indigo',
  },
  {
    step: '03',
    icon: Package,
    title: 'Vendor fulfills',
    desc: 'Matched vendor accepts order, processes equipment, and updates status with live tracking.',
    color: 'teal',
  },
  {
    step: '04',
    icon: CheckCircle,
    title: 'Patient receives',
    desc: 'Patient gets delivery confirmation and can view the full order timeline on their device.',
    color: 'green',
  },
];

const FEATURES = [
  {
    icon: Activity,
    title: 'Real-time Order Tracking',
    desc: 'Full timeline from order creation to patient delivery — every status change logged and visible.',
  },
  {
    icon: Shield,
    title: 'Insurance Verification',
    desc: 'Built-in verification workflow with prior auth tracking, approval/denial handling, and appeal deadlines.',
  },
  {
    icon: MessageSquare,
    title: 'Role-based Messaging',
    desc: 'Secure threaded conversations between clinics, vendors, and patients — linked to orders.',
  },
  {
    icon: FileText,
    title: 'Document Management',
    desc: 'Encrypted storage for prescriptions, insurance cards, prior auths, and delivery confirmations.',
  },
  {
    icon: TrendingUp,
    title: 'Analytics Dashboard',
    desc: 'KPIs for orders per day, vendor performance, processing times, and delivery rates.',
  },
  {
    icon: Truck,
    title: 'Shipment Tracking',
    desc: 'Carrier integration with live tracking events from pickup to front-door delivery.',
  },
];

const TESTIMONIALS = [
  {
    quote: 'HealthCoord cut our insurance verification time from 3 days to same-day. Patients get equipment faster and our staff spends less time on hold.',
    name: 'Dr. Sarah Chen',
    title: 'Medical Director, Austin Orthopedics',
    initials: 'SC',
    color: 'bg-blue-100 text-blue-700',
  },
  {
    quote: 'The order tracking and messaging features have completely eliminated our status phone calls. Everything is in one place, and the audit log is invaluable.',
    name: 'Marcus Williams',
    title: 'Operations Manager, MedEquip Solutions',
    initials: 'MW',
    color: 'bg-teal-100 text-teal-700',
  },
  {
    quote: 'Finally a platform that actually works for patients. I can see exactly where my wheelchair order is and message my clinic directly.',
    name: 'Patricia Rodriguez',
    title: 'Patient, Austin, TX',
    initials: 'PR',
    color: 'bg-purple-100 text-purple-700',
  },
];

// ─── Sub-components ──────────────────────────────────────────────────────────

function DashboardPreview() {
  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-slate-200/80 shadow-card-lg bg-white">
      {/* Fake browser chrome */}
      <div className="flex items-center gap-1.5 px-4 py-3 bg-slate-50 border-b border-slate-200">
        <span className="w-3 h-3 rounded-full bg-red-400/60" />
        <span className="w-3 h-3 rounded-full bg-yellow-400/60" />
        <span className="w-3 h-3 rounded-full bg-green-400/60" />
        <div className="mx-auto bg-white border border-slate-200 rounded-md px-4 py-0.5 text-xs text-slate-400 w-48 text-center">
          app.healthcoord.io
        </div>
      </div>
      {/* Dashboard content */}
      <div className="p-4 space-y-3 bg-slate-50">
        {/* Stat row */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'Active Orders', value: '23', color: 'text-brand-600' },
            { label: 'In Transit', value: '7', color: 'text-teal-600' },
            { label: 'Pending Auth', value: '4', color: 'text-amber-600' },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-lg p-2.5 border border-slate-100 text-center">
              <div className={cn('text-lg font-bold tabular-nums', s.color)}>{s.value}</div>
              <div className="text-slate-400 text-xs mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>
        {/* Order rows */}
        <div className="bg-white rounded-lg border border-slate-100 overflow-hidden">
          {[
            { num: 'ORD-2026-002', patient: 'R. Martinez', status: 'In Transit', dot: 'bg-teal-400', badge: 'bg-teal-50 text-teal-700' },
            { num: 'ORD-2026-004', patient: 'J. Doe',       status: 'Ins. Pending', dot: 'bg-amber-400', badge: 'bg-amber-50 text-amber-700' },
            { num: 'ORD-2026-007', patient: 'J. Doe',       status: 'Processing',   dot: 'bg-blue-400',  badge: 'bg-blue-50 text-blue-700' },
          ].map((row) => (
            <div key={row.num} className="flex items-center justify-between px-3 py-2.5 border-b last:border-0">
              <div className="flex items-center gap-2.5">
                <span className={cn('w-2 h-2 rounded-full shrink-0', row.dot)} />
                <div>
                  <div className="text-xs font-medium text-slate-800">{row.num}</div>
                  <div className="text-xs text-slate-400">{row.patient}</div>
                </div>
              </div>
              <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', row.badge)}>
                {row.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white overflow-x-hidden">

      {/* ══════════════════════════════════════════════
          HERO
      ══════════════════════════════════════════════ */}
      <section className="relative min-h-[92vh] flex items-center overflow-hidden bg-white">

        {/* Subtle background grid + gradient */}
        <div className="absolute inset-0 bg-grid opacity-[0.025] pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-white to-blue-50/40 pointer-events-none" />

        {/* Soft ambient glows */}
        <div className="absolute -top-40 -right-40 w-[700px] h-[700px] rounded-full bg-brand-100/30 blur-[120px] pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-[400px] h-[400px] rounded-full bg-blue-100/20 blur-[80px] pointer-events-none" />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-8 py-24">
          <div className="grid lg:grid-cols-2 gap-12 xl:gap-20 items-center">

            {/* ── Left column: copy ── */}
            <div className="order-2 lg:order-1 animate-fade-up">

              {/* Eyebrow pill */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-brand-50 border border-brand-100 rounded-full text-brand-700 text-sm font-medium mb-8">
                <span className="w-2 h-2 rounded-full bg-brand-400 animate-pulse" />
                Healthcare coordination platform
              </div>

              {/* Headline */}
              <h1 className="text-5xl xl:text-6xl font-bold text-slate-900 leading-[1.08] tracking-tight mb-6">
                Care coordination,{' '}
                <span className="relative">
                  <span className="text-gradient-brand">finally simple</span>
                </span>
              </h1>

              {/* Subheadline */}
              <p className="text-lg text-slate-500 leading-relaxed mb-10 max-w-lg">
                Connect clinics, vendors, and patients in one secure platform — from prescription to front door. DME ordering, insurance verification, and real-time tracking unified.
              </p>

              {/* CTA buttons */}
              <div className="flex flex-col sm:flex-row gap-3 mb-12">
                <Link
                  href="/book-demo"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-brand-600 text-white font-semibold rounded-xl hover:bg-brand-700 transition-all shadow-glow-sm hover:shadow-glow hover:-translate-y-0.5 text-sm"
                >
                  Book a Demo
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-white text-slate-700 font-semibold rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all text-sm shadow-sm"
                >
                  Sign in to platform
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </Link>
              </div>

              {/* Trust badges */}
              <div className="flex flex-wrap gap-x-6 gap-y-2">
                {TRUST_BADGES.map((badge) => (
                  <div key={badge} className="flex items-center gap-1.5 text-xs text-slate-500">
                    <CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0" />
                    {badge}
                  </div>
                ))}
              </div>
            </div>

            {/* ── Right column: hero visual ── */}
            <div className="order-1 lg:order-2 relative animate-fade-up" style={{ animationDelay: '150ms' }}>

              {/* Ambient glow behind the card */}
              <div className="absolute -inset-6 rounded-3xl bg-gradient-to-br from-brand-100/50 via-blue-50/20 to-indigo-100/30 blur-2xl pointer-events-none" />

              {/* Card wrapper */}
              <div className="relative rounded-2xl overflow-hidden border border-slate-200/70 shadow-float bg-white">

                {/* ── Hero network illustration ── */}
                {/* To swap in a Spline scene: import SplineScene and pass embedUrl */}
                <div className="w-full" style={{ aspectRatio: '4/3' }}>
                  <HeroIllustration />
                </div>

                {/* Thin bottom gradient — softens the card base without hiding the scene */}
                <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-white/60 to-transparent pointer-events-none" />

                {/* ── Floating "Live" pill — top-left ── */}
                <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5 px-3 py-1.5 bg-white/90 backdrop-blur-sm rounded-full border border-slate-200/80 shadow-sm text-xs font-semibold text-slate-700 pointer-events-none">
                  <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                  Live coordination
                </div>

                {/* ── Floating stat pill — bottom-left ── */}
                <div className="absolute bottom-3.5 left-3.5 flex items-center gap-2 bg-white/90 backdrop-blur-sm rounded-xl border border-slate-200/80 shadow-sm px-3 py-2 pointer-events-none">
                  <Activity className="w-3.5 h-3.5 text-brand-600" />
                  <div>
                    <div className="text-sm font-bold text-brand-600 tabular-nums leading-none">10k+</div>
                    <div className="text-xs text-slate-400 leading-none mt-0.5">orders tracked</div>
                  </div>
                </div>

                {/* ── Floating insurance pill — bottom-right ── */}
                <div className="absolute bottom-3.5 right-3.5 flex items-center gap-2 bg-white/90 backdrop-blur-sm rounded-xl border border-slate-200/80 shadow-sm px-3 py-2 pointer-events-none">
                  <Shield className="w-3.5 h-3.5 text-indigo-500" />
                  <div>
                    <div className="text-sm font-bold text-indigo-600 tabular-nums leading-none">98%</div>
                    <div className="text-xs text-slate-400 leading-none mt-0.5">ins. approved</div>
                  </div>
                </div>
              </div>

              {/* Decorative dot grid — bottom-right corner */}
              <div
                className="absolute -bottom-5 -right-5 w-20 h-20 opacity-[0.15] pointer-events-none"
                style={{
                  backgroundImage: 'radial-gradient(circle, #64748b 1px, transparent 1px)',
                  backgroundSize: '8px 8px',
                }}
              />
            </div>
          </div>
        </div>

        {/* Bottom fade to white */}
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white to-transparent pointer-events-none" />
      </section>

      {/* ══════════════════════════════════════════════
          STATS BAND
      ══════════════════════════════════════════════ */}
      <section className="py-14 border-y border-slate-100 bg-white">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-0 md:divide-x divide-slate-100">
            {STATS.map((stat) => (
              <div key={stat.label} className="text-center px-6">
                <div className="text-3xl font-bold text-slate-900 tabular-nums">{stat.value}</div>
                <div className="text-slate-500 text-sm mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          PRODUCT SCREENSHOT + INTRO
      ══════════════════════════════════════════════ */}
      <section className="py-24 px-6 bg-gradient-to-b from-white to-slate-50/60">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="inline-flex items-center gap-2 text-brand-600 text-sm font-semibold mb-4 uppercase tracking-wide">
                <Zap className="w-4 h-4" />
                Platform overview
              </div>
              <h2 className="text-4xl font-bold text-slate-900 leading-tight mb-6">
                One platform for every step of the DME workflow
              </h2>
              <p className="text-slate-500 text-lg leading-relaxed mb-8">
                From the moment a physician writes a prescription to the moment equipment arrives at a patient's home — every step is tracked, verified, and communicated automatically.
              </p>
              <div className="space-y-3">
                {[
                  { icon: Stethoscope, text: 'Clinic creates and submits orders in minutes' },
                  { icon: Shield,     text: 'Insurance eligibility checked in real time' },
                  { icon: Package,    text: 'Vendor fulfills and ships with live tracking' },
                  { icon: CheckCircle, text: 'Patient receives and confirms delivery' },
                ].map((item) => (
                  <div key={item.text} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-brand-50 flex items-center justify-center shrink-0">
                      <item.icon className="w-4 h-4 text-brand-600" />
                    </div>
                    <span className="text-slate-700 text-sm">{item.text}</span>
                  </div>
                ))}
              </div>
              <Link href="/solutions" className="inline-flex items-center gap-2 mt-8 text-brand-600 font-semibold text-sm hover:text-brand-700 transition group">
                Explore all features
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
            <div className="relative">
              {/* Decorative glow behind dashboard */}
              <div className="absolute -inset-6 bg-gradient-to-br from-brand-50 to-blue-50 rounded-3xl blur-2xl opacity-60 pointer-events-none" />
              <div className="relative">
                <DashboardPreview />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          HOW IT WORKS
      ══════════════════════════════════════════════ */}
      <section id="how-it-works" className="py-24 px-6 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-block text-brand-600 text-sm font-semibold uppercase tracking-wide mb-3">Workflow</div>
            <h2 className="text-4xl font-bold text-slate-900 mb-4">From prescription to front door</h2>
            <p className="text-slate-500 max-w-xl mx-auto">
              Fully coordinated, fully tracked — no phone calls, no faxes, no gaps.
            </p>
          </div>

          {/* Step connector line (desktop) */}
          <div className="relative">
            <div className="hidden md:block absolute top-10 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />
            <div className="grid md:grid-cols-4 gap-6 relative">
              {WORKFLOW_STEPS.map((item) => (
                <div key={item.step} className="relative bg-white rounded-2xl p-6 border border-slate-100 shadow-card hover:shadow-card-md transition-shadow group">
                  {/* Step number bubble */}
                  <div className="w-10 h-10 rounded-full bg-brand-50 border-4 border-white shadow-sm flex items-center justify-center mb-5 mx-auto md:mx-0">
                    <span className="text-xs font-bold text-brand-600">{item.step}</span>
                  </div>
                  <item.icon className="w-7 h-7 text-brand-600 mb-3" />
                  <h3 className="font-semibold text-slate-900 mb-2 text-sm">{item.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          FOR CLINICS
      ══════════════════════════════════════════════ */}
      <section id="for-clinics" className="py-24 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 xl:gap-24 items-center">
            <div>
              <div className="text-brand-600 text-sm font-semibold mb-3 uppercase tracking-wide">For Clinics</div>
              <h2 className="text-4xl font-bold text-slate-900 mb-6 leading-tight">
                Everything your team needs to coordinate care
              </h2>
              <p className="text-slate-500 mb-8 leading-relaxed">
                Eliminate fax machines, spreadsheets, and back-and-forth phone calls. Manage the entire DME lifecycle in a single, role-aware platform.
              </p>
              <div className="space-y-3 mb-8">
                {[
                  'Create and manage DME orders in minutes',
                  'Real-time insurance verification workflow',
                  'Patient document management (prescriptions, prior auths)',
                  'Shared messaging with vendors and patients',
                  'Order history and delivery tracking dashboard',
                  'Multi-location clinic support',
                ].map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center mt-0.5 shrink-0">
                      <CheckCircle className="w-3.5 h-3.5 text-green-600" />
                    </div>
                    <span className="text-slate-700 text-sm">{item}</span>
                  </div>
                ))}
              </div>
              <Link href="/for-clinics" className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-600 text-white font-semibold rounded-xl hover:bg-brand-700 transition-all text-sm shadow-glow-sm hover:shadow-glow">
                Learn more for clinics <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            {/* Fake orders panel */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-card-md overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <span className="font-semibold text-slate-900 text-sm">Active Orders</span>
                <span className="text-xs text-brand-600 font-medium bg-brand-50 px-2 py-0.5 rounded-full">23 orders</span>
              </div>
              <div className="p-3 space-y-2">
                {[
                  { num: 'ORD-2026-001', patient: 'Jane Doe',       equip: 'Wheelchair',  status: 'Vendor Accepted', dot: 'bg-blue-400',  badge: 'bg-blue-50 text-blue-700' },
                  { num: 'ORD-2026-002', patient: 'R. Martinez',    equip: 'CPAP Machine',status: 'In Transit',      dot: 'bg-teal-400',  badge: 'bg-teal-50 text-teal-700' },
                  { num: 'ORD-2026-004', patient: 'Jane Doe',       equip: 'Walker',      status: 'Ins. Pending',   dot: 'bg-amber-400', badge: 'bg-amber-50 text-amber-700' },
                  { num: 'ORD-2026-003', patient: 'Linda Chen',     equip: 'Wound Care',  status: 'Delivered',      dot: 'bg-green-400', badge: 'bg-green-50 text-green-700' },
                ].map((row) => (
                  <div key={row.num} className="flex items-center gap-3 px-3 py-3 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors cursor-default">
                    <span className={cn('w-2.5 h-2.5 rounded-full shrink-0', row.dot)} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-slate-800">{row.num}</span>
                        <span className="text-xs text-slate-400">·</span>
                        <span className="text-xs text-slate-500 truncate">{row.equip}</span>
                      </div>
                      <span className="text-xs text-slate-400">{row.patient}</span>
                    </div>
                    <span className={cn('text-xs font-medium px-2.5 py-1 rounded-full shrink-0', row.badge)}>
                      {row.status}
                    </span>
                  </div>
                ))}
              </div>
              <div className="px-5 py-4 border-t border-slate-100 grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-xl font-bold text-brand-600 tabular-nums">23</div>
                  <div className="text-xs text-slate-400 mt-0.5">Active</div>
                </div>
                <div>
                  <div className="text-xl font-bold text-green-600 tabular-nums">18</div>
                  <div className="text-xs text-slate-400 mt-0.5">Delivered</div>
                </div>
                <div>
                  <div className="text-xl font-bold text-amber-600 tabular-nums">4</div>
                  <div className="text-xs text-slate-400 mt-0.5">Pending ins.</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          FOR VENDORS
      ══════════════════════════════════════════════ */}
      <section id="for-vendors" className="py-24 px-6 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 xl:gap-24 items-center">
            {/* Fake vendor panel */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-card-md overflow-hidden order-2 lg:order-1">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <span className="font-semibold text-slate-900 text-sm">Incoming Orders</span>
                <span className="text-xs text-teal-600 font-medium bg-teal-50 px-2 py-0.5 rounded-full">3 new</span>
              </div>
              <div className="p-3 space-y-2">
                {[
                  { name: 'Sunrise Medical', equip: 'Power Wheelchair K0823', urgency: 'URGENT',  status: 'New',        urgencyBg: 'bg-red-50 text-red-700',   statusBg: 'bg-brand-50 text-brand-700' },
                  { name: 'Austin Clinic',   equip: 'CPAP Machine E0601',     urgency: 'ROUTINE', status: 'Accepted',   urgencyBg: 'bg-slate-100 text-slate-600', statusBg: 'bg-green-50 text-green-700' },
                  { name: 'North Health',    equip: 'Hospital Bed E0255',     urgency: 'ROUTINE', status: 'Processing', urgencyBg: 'bg-slate-100 text-slate-600', statusBg: 'bg-blue-50 text-blue-700' },
                ].map((order) => (
                  <div key={order.name + order.equip} className="flex items-center justify-between px-3 py-3 bg-slate-50 rounded-xl">
                    <div>
                      <div className="text-xs font-semibold text-slate-800">{order.equip}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{order.name}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', order.urgencyBg)}>{order.urgency}</span>
                      <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', order.statusBg)}>{order.status}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="px-5 py-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-400">Avg. fulfillment time</span>
                <span className="text-xs font-bold text-teal-600">1.8 days</span>
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <div className="text-brand-600 text-sm font-semibold mb-3 uppercase tracking-wide">For Vendors</div>
              <h2 className="text-4xl font-bold text-slate-900 mb-6 leading-tight">
                Streamline fulfillment from first touch to delivery
              </h2>
              <p className="text-slate-500 mb-8 leading-relaxed">
                Receive orders from multiple clinics in one dashboard. Accept, process, and ship with full status tracking — no more fragmented communication.
              </p>
              <div className="space-y-3 mb-8">
                {[
                  'Receive and manage orders from multiple clinics',
                  'One-click accept / reject with auto-notifications',
                  'Update delivery status with tracking info',
                  'Inventory management and low-stock alerts',
                  'Automated invoice generation',
                  'Performance analytics and delivery metrics',
                ].map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center mt-0.5 shrink-0">
                      <CheckCircle className="w-3.5 h-3.5 text-green-600" />
                    </div>
                    <span className="text-slate-700 text-sm">{item}</span>
                  </div>
                ))}
              </div>
              <Link href="/for-vendors" className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-600 text-white font-semibold rounded-xl hover:bg-brand-700 transition-all text-sm shadow-glow-sm hover:shadow-glow">
                Learn more for vendors <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          FEATURES
      ══════════════════════════════════════════════ */}
      <section id="features" className="py-24 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-block text-brand-600 text-sm font-semibold uppercase tracking-wide mb-3">Features</div>
            <h2 className="text-4xl font-bold text-slate-900 mb-4">Built for healthcare teams</h2>
            <p className="text-slate-500 max-w-xl mx-auto">
              Every feature designed around the real workflows of clinical and vendor teams.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((feat) => (
              <div key={feat.title} className="group p-6 rounded-2xl border border-slate-100 bg-white hover:border-brand-100 hover:shadow-card-md transition-all duration-200">
                <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center mb-4 group-hover:bg-brand-100 transition-colors">
                  <feat.icon className="w-5 h-5 text-brand-600" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2 text-sm">{feat.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          TESTIMONIALS
      ══════════════════════════════════════════════ */}
      <section className="py-24 px-6 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">Trusted by healthcare teams</h2>
            <p className="text-slate-500 max-w-xl mx-auto">
              From single-clinic practices to multi-site networks and regional DME vendors.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="bg-white rounded-2xl p-6 border border-slate-100 shadow-card hover:shadow-card-md transition-shadow">
                <div className="flex gap-0.5 mb-5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-slate-700 text-sm leading-relaxed mb-6">&ldquo;{t.quote}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <div className={cn('w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold', t.color)}>
                    {t.initials}
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900 text-sm">{t.name}</div>
                    <div className="text-slate-400 text-xs">{t.title}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          CTA
      ══════════════════════════════════════════════ */}
      <section className="py-24 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-brand-600 via-brand-700 to-brand-800 px-8 py-16 text-center shadow-glow">
            {/* Decorative orbs */}
            <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-white/5 blur-2xl pointer-events-none" />
            <div className="absolute -bottom-10 -left-10 w-48 h-48 rounded-full bg-white/5 blur-2xl pointer-events-none" />

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full text-brand-100 text-sm font-medium mb-6 border border-white/10">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                Onboarding new clinics now
              </div>
              <h2 className="text-4xl font-bold text-white mb-4 leading-tight">
                Ready to modernize your<br />care coordination?
              </h2>
              <p className="text-brand-100 mb-10 text-lg max-w-xl mx-auto leading-relaxed">
                Join hundreds of clinics and vendors already using HealthCoord to reduce friction and improve patient outcomes.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-white text-brand-700 font-semibold rounded-xl hover:bg-brand-50 transition-all shadow-sm text-sm"
                >
                  Start free today <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-white/10 text-white font-semibold rounded-xl border border-white/20 hover:bg-white/20 transition-all text-sm"
                >
                  Talk to sales
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          FOOTER
      ══════════════════════════════════════════════ */}
      <footer className="bg-slate-900 text-slate-400 py-16 px-6 border-t border-slate-800">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-12">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-7 h-7 bg-brand-600 rounded-lg flex items-center justify-center">
                  <Activity className="w-4 h-4 text-white" />
                </div>
                <span className="text-white font-bold">HealthCoord</span>
              </div>
              <p className="text-sm leading-relaxed">
                Connecting clinics, vendors, and patients for better DME coordination.
              </p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4 text-sm">Product</h4>
              <ul className="space-y-2.5 text-sm">
                <li><a href="#features" className="hover:text-white transition">Features</a></li>
                <li><a href="#how-it-works" className="hover:text-white transition">How it works</a></li>
                <li><Link href="/solutions" className="hover:text-white transition">Solutions</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4 text-sm">Company</h4>
              <ul className="space-y-2.5 text-sm">
                <li><Link href="/about" className="hover:text-white transition">About</Link></li>
                <li><Link href="/contact" className="hover:text-white transition">Contact</Link></li>
                <li><Link href="/book-demo" className="hover:text-white transition">Book Demo</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4 text-sm">Legal</h4>
              <ul className="space-y-2.5 text-sm">
                <li><span className="cursor-default">Privacy Policy</span></li>
                <li><span className="cursor-default">Terms of Service</span></li>
                <li><span className="cursor-default">HIPAA Notice</span></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
            <span>© {new Date().getFullYear()} HealthCoord. All rights reserved.</span>
            <span className="text-slate-500 text-center md:text-right max-w-sm">
              This platform implements HIPAA-aligned technical safeguards. Legal HIPAA compliance requires additional administrative and physical safeguards.
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
