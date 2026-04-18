'use client';

import { useState, useEffect } from 'react';
import { Activity, Shield, Package, Stethoscope, User, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

// ─────────────────────────────────────────────────────────────────────────────
// HeroIllustration
//
// Premium product visual for the homepage hero right panel.
// Shows the four parties in HealthCoord's coordination network — Clinic,
// Insurance, Vendor, Patient — orbiting a central hub, connected by
// animated SVG lines.
//
// To replace with a live Spline scene later:
//   1. In page.tsx, import SplineScene from this file
//   2. Swap <HeroIllustration /> for <SplineScene embedUrl="https://my.spline.design/..." />
//   3. The SplineScene component below handles skeleton + fallback automatically
// ─────────────────────────────────────────────────────────────────────────────

// Node layout — coordinates in a 400 × 300 viewBox (4:3)
// The HTML cards use left/top as percentages of the same space so SVG lines
// connect exactly to card centres.
const NODES = [
  {
    id: 'clinic',
    icon: Stethoscope,
    label: 'Clinic',
    sub: 'DME order created',
    color: 'text-brand-600',
    bg: 'bg-brand-50',
    ring: 'ring-brand-100',
    dot: 'bg-brand-400',
    // position in 400×300 space
    svgX: 68,
    svgY: 64,
  },
  {
    id: 'insurance',
    icon: Shield,
    label: 'Insurance',
    sub: 'Auth verified',
    color: 'text-indigo-600',
    bg: 'bg-indigo-50',
    ring: 'ring-indigo-100',
    dot: 'bg-indigo-400',
    svgX: 332,
    svgY: 64,
  },
  {
    id: 'vendor',
    icon: Package,
    label: 'Vendor',
    sub: 'Processing',
    color: 'text-teal-600',
    bg: 'bg-teal-50',
    ring: 'ring-teal-100',
    dot: 'bg-teal-400',
    svgX: 332,
    svgY: 236,
  },
  {
    id: 'patient',
    icon: User,
    label: 'Patient',
    sub: 'Order delivered',
    color: 'text-green-600',
    bg: 'bg-green-50',
    ring: 'ring-green-100',
    dot: 'bg-green-400',
    svgX: 68,
    svgY: 236,
  },
];

const CENTER = { svgX: 200, svgY: 150 };

// Convert SVG coordinates (in 400×300 space) to CSS percentages
function pct(svgX: number, svgY: number) {
  return { left: `${(svgX / 400) * 100}%`, top: `${(svgY / 300) * 100}%` };
}

export function HeroIllustration() {
  const [tick, setTick] = useState(0);

  // Slowly cycle the "active" node to simulate live coordination
  useEffect(() => {
    const id = setInterval(() => setTick((t) => (t + 1) % NODES.length), 2200);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden select-none bg-gradient-to-br from-white via-slate-50/60 to-blue-50/40">

      {/* ── Radial ambient glow at center ── */}
      <div
        className="absolute pointer-events-none"
        style={{
          left: '50%', top: '50%',
          transform: 'translate(-50%, -50%)',
          width: '55%', height: '70%',
          background: 'radial-gradient(ellipse, rgba(99,102,241,0.08) 0%, transparent 70%)',
        }}
      />

      {/* ── SVG connection lines ── */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox="0 0 400 300"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          {/* Gradient along each line — faint at node end, slightly stronger at hub */}
          {NODES.map((n, i) => (
            <linearGradient
              key={`lg-${n.id}`}
              id={`line-grad-${n.id}`}
              x1={n.svgX} y1={n.svgY}
              x2={CENTER.svgX} y2={CENTER.svgY}
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%"   stopColor="#cbd5e1" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#94a3b8" stopOpacity="0.7" />
            </linearGradient>
          ))}

          {/* "Pulse dot" travelling along each line */}
          {NODES.map((n) => (
            <marker key={`m-${n.id}`} id={`dot-${n.id}`} viewBox="0 0 6 6" refX="3" refY="3" markerWidth="6" markerHeight="6">
              <circle cx="3" cy="3" r="2.5" fill="#6366f1" opacity="0.7" />
            </marker>
          ))}
        </defs>

        {/* Static dashed lines */}
        {NODES.map((n) => (
          <line
            key={n.id}
            x1={n.svgX} y1={n.svgY}
            x2={CENTER.svgX} y2={CENTER.svgY}
            stroke={`url(#line-grad-${n.id})`}
            strokeWidth="1.2"
            strokeDasharray="5 4"
          />
        ))}

        {/* Animated pulse dot — travels from active node toward center */}
        {NODES.map((n, i) => {
          const isActive = i === tick;
          return (
            <circle key={`pulse-${n.id}`} r="3" fill="#6366f1" opacity={isActive ? '0.85' : '0'}>
              {isActive && (
                <animateMotion
                  dur="1.8s"
                  repeatCount="1"
                  path={`M${n.svgX},${n.svgY} L${CENTER.svgX},${CENTER.svgY}`}
                />
              )}
            </circle>
          );
        })}
      </svg>

      {/* ── Central hub ── */}
      <div
        className="absolute z-10"
        style={{ ...pct(CENTER.svgX, CENTER.svgY), transform: 'translate(-50%, -50%)' }}
      >
        {/* Outer pulse ring */}
        <div className="absolute -inset-3 rounded-2xl bg-brand-100/50 animate-pulse-soft pointer-events-none" />
        {/* Card */}
        <div className="relative w-[72px] h-[72px] rounded-2xl bg-white border border-brand-200 shadow-card-md flex flex-col items-center justify-center gap-1">
          <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center shadow-glow-sm">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <span className="text-[8px] font-bold text-brand-700 tracking-widest uppercase leading-none mt-0.5">
            HC
          </span>
        </div>
      </div>

      {/* ── Node cards ── */}
      {NODES.map((n, i) => {
        const isActive = i === tick;
        return (
          <div
            key={n.id}
            className="absolute z-10 transition-transform duration-500"
            style={{
              ...pct(n.svgX, n.svgY),
              transform: `translate(-50%, -50%) ${isActive ? 'scale(1.06)' : 'scale(1)'}`,
            }}
          >
            <div className={cn(
              'bg-white rounded-xl border shadow-card transition-shadow duration-300 px-3 py-2.5 min-w-[100px]',
              isActive ? 'border-slate-200 shadow-card-md' : 'border-slate-100 shadow-card',
            )}>
              <div className="flex items-center gap-2 mb-1">
                <div className={cn(
                  'w-6 h-6 rounded-lg flex items-center justify-center ring-2',
                  n.bg, n.ring,
                )}>
                  <n.icon className={cn('w-3.5 h-3.5', n.color)} />
                </div>
                <span className="text-xs font-semibold text-slate-800 leading-none">{n.label}</span>
                {/* Active indicator dot */}
                {isActive && (
                  <span className={cn('ml-auto w-2 h-2 rounded-full animate-pulse', n.dot)} />
                )}
              </div>
              <p className={cn(
                'text-[10px] leading-tight transition-colors duration-300',
                isActive ? 'text-slate-500' : 'text-slate-400',
              )}>
                {n.sub}
              </p>
            </div>
          </div>
        );
      })}

      {/* ── Floating micro-badge: insurance check ── */}
      <div
        className="absolute z-20 flex items-center gap-1.5 bg-white border border-green-100 rounded-full px-2.5 py-1 shadow-sm"
        style={{ left: '53%', top: '14%' }}
      >
        <CheckCircle className="w-3 h-3 text-green-500" />
        <span className="text-[10px] font-semibold text-green-700">Auth approved</span>
      </div>

      {/* ── Floating micro-badge: order in transit ── */}
      <div
        className="absolute z-20 flex items-center gap-1.5 bg-white border border-teal-100 rounded-full px-2.5 py-1 shadow-sm"
        style={{ left: '54%', top: '79%' }}
      >
        <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
        <span className="text-[10px] font-semibold text-teal-700">In transit</span>
      </div>

      {/* ── Corner dot grid decoration ── */}
      <div
        className="absolute bottom-3 right-3 w-16 h-16 opacity-[0.12] pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle, #64748b 1px, transparent 1px)',
          backgroundSize: '7px 7px',
        }}
      />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SplineScene — ready for a published puzzle-only Spline embed
//
// Usage:
//   <SplineScene embedUrl="https://my.spline.design/your-scene/" className="w-full h-full" />
//
// If embedUrl is undefined or the iframe errors, falls back to <HeroIllustration />.
// ─────────────────────────────────────────────────────────────────────────────

export interface SplineSceneProps {
  embedUrl?: string;
  className?: string;
}

function Skeleton() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50/40 rounded-2xl overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full bg-brand-100/50 blur-3xl animate-pulse-soft" />
      <div className="absolute top-1/3 left-1/4 w-48 h-48 rounded-full bg-blue-100/40 blur-2xl animate-pulse-soft" style={{ animationDelay: '0.6s' }} />
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-2 text-slate-400 text-xs z-10">
        <span className="w-1.5 h-1.5 bg-brand-300 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
        <span className="w-1.5 h-1.5 bg-brand-300 rounded-full animate-bounce" style={{ animationDelay: '160ms' }} />
        <span className="w-1.5 h-1.5 bg-brand-300 rounded-full animate-bounce" style={{ animationDelay: '320ms' }} />
      </div>
    </div>
  );
}

export function SplineScene({ embedUrl, className }: SplineSceneProps) {
  const [showSkeleton, setShowSkeleton] = useState(true);
  const [errored, setErrored]           = useState(false);

  useEffect(() => {
    if (!embedUrl) return;
    const t = setTimeout(() => setShowSkeleton(false), 4000);
    return () => clearTimeout(t);
  }, [embedUrl]);

  const showIframe = !!embedUrl && !errored;

  return (
    <div className={cn('relative w-full h-full overflow-hidden', className)}>
      {showIframe && (
        <iframe
          src={embedUrl}
          title="HealthCoord 3D scene"
          allow="autoplay"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 'none' }}
          onLoad={() => setShowSkeleton(false)}
          onError={() => setErrored(true)}
        />
      )}
      {showIframe && showSkeleton && (
        <div className="absolute inset-0 z-10"><Skeleton /></div>
      )}
      {!showIframe && (
        <div className="absolute inset-0"><HeroIllustration /></div>
      )}
    </div>
  );
}
