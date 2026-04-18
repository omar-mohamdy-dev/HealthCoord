'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Activity, Menu, X, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  {
    label: 'Solutions',
    href: '/solutions',
    children: [
      { label: 'For Clinics',    href: '/for-clinics',  desc: 'Streamline DME ordering for your clinic' },
      { label: 'For Vendors',    href: '/for-vendors',  desc: 'Manage fulfillment and orders at scale' },
    ],
  },
  { label: 'About',   href: '/about' },
  { label: 'Contact', href: '/contact' },
];

function PublicNav() {
  const pathname  = usePathname();
  const [open, setOpen]     = useState(false);
  const [dropdown, setDD]   = useState<string | null>(null);

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-gradient-to-br from-brand-500 to-brand-700 rounded-lg flex items-center justify-center shadow-xs">
            <Activity className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-slate-900">HealthCoord</span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) =>
            link.children ? (
              <div
                key={link.href}
                className="relative"
                onMouseEnter={() => setDD(link.href)}
                onMouseLeave={() => setDD(null)}
              >
                <button className={cn(
                  'flex items-center gap-1 px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                  pathname.startsWith(link.href) ? 'text-brand-700' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                )}>
                  {link.label}
                  <ChevronDown className={cn('w-3.5 h-3.5 transition-transform', dropdown === link.href && 'rotate-180')} />
                </button>
                {dropdown === link.href && (
                  <div className="absolute top-full left-0 mt-1 w-56 bg-white border border-slate-200 rounded-xl shadow-float overflow-hidden animate-scale-in">
                    {link.children.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        className="block px-4 py-3 hover:bg-slate-50 transition-colors"
                      >
                        <p className="text-sm font-medium text-slate-900">{child.label}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{child.desc}</p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                  pathname === link.href ? 'text-brand-700 bg-brand-50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                )}
              >
                {link.label}
              </Link>
            )
          )}
        </div>

        {/* CTA buttons */}
        <div className="hidden md:flex items-center gap-2">
          <Link href="/login" className="btn-secondary text-sm px-4 py-2">
            Sign in
          </Link>
          <Link href="/book-demo" className="btn-primary text-sm px-4 py-2">
            Book Demo
          </Link>
        </div>

        {/* Mobile toggle */}
        <button onClick={() => setOpen(!open)} className="md:hidden btn-icon">
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-slate-200 bg-white px-6 py-4 space-y-1 animate-fade-in">
          {NAV_LINKS.flatMap(l => l.children ? l.children : [{ label: l.label, href: l.href }]).map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-100 rounded-lg"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            <Link href="/login"     onClick={() => setOpen(false)} className="btn-secondary text-sm justify-center">Sign in</Link>
            <Link href="/book-demo" onClick={() => setOpen(false)} className="btn-primary  text-sm justify-center">Book Demo</Link>
          </div>
        </div>
      )}
    </nav>
  );
}

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PublicNav />
      {children}
    </>
  );
}
