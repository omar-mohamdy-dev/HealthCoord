'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  LayoutDashboard,
  ClipboardList,
  Users,
  MessageSquare,
  FileText,
  BarChart3,
  Settings,
  Shield,
  Building2,
  Truck,
  LogOut,
  HelpCircle,
} from 'lucide-react';
import { cn, getRoleLabel } from '@/lib/utils';
import { useAuthStore } from '@/store/auth-store';
import { authApi } from '@/lib/api';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

interface NavItem {
  href: string;
  icon: React.ElementType;
  label: string;
  badge?: string;
}

interface NavSection {
  title?: string;
  items: NavItem[];
}

const navSections: Record<string, NavSection[]> = {
  ADMIN: [
    {
      items: [
        { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
      ],
    },
    {
      title: 'Operations',
      items: [
        { href: '/orders',    icon: ClipboardList, label: 'Orders' },
        { href: '/patients',  icon: Users,         label: 'Patients' },
        { href: '/documents', icon: FileText,       label: 'Documents' },
      ],
    },
    {
      title: 'Communication',
      items: [
        { href: '/messages', icon: MessageSquare, label: 'Messages' },
        { href: '/support',  icon: HelpCircle,    label: 'Support' },
      ],
    },
    {
      title: 'Insights',
      items: [
        { href: '/analytics', icon: BarChart3, label: 'Analytics' },
        { href: '/audit',     icon: Shield,    label: 'Audit Logs' },
      ],
    },
    {
      items: [
        { href: '/settings', icon: Settings, label: 'Settings' },
      ],
    },
  ],
  CLINIC_USER: [
    {
      items: [
        { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
      ],
    },
    {
      title: 'Patient Care',
      items: [
        { href: '/orders',    icon: ClipboardList, label: 'Orders' },
        { href: '/patients',  icon: Users,         label: 'Patients' },
        { href: '/documents', icon: FileText,       label: 'Documents' },
      ],
    },
    {
      title: 'Communication',
      items: [
        { href: '/messages', icon: MessageSquare, label: 'Messages' },
        { href: '/support',  icon: HelpCircle,    label: 'Support' },
      ],
    },
    {
      items: [
        { href: '/analytics', icon: BarChart3, label: 'Analytics' },
        { href: '/settings',  icon: Settings,  label: 'Settings' },
      ],
    },
  ],
  VENDOR_USER: [
    {
      items: [
        { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
      ],
    },
    {
      title: 'Fulfillment',
      items: [
        { href: '/orders',    icon: ClipboardList, label: 'Orders' },
        { href: '/documents', icon: FileText,       label: 'Documents' },
      ],
    },
    {
      title: 'Communication',
      items: [
        { href: '/messages', icon: MessageSquare, label: 'Messages' },
        { href: '/support',  icon: HelpCircle,    label: 'Support' },
      ],
    },
    {
      items: [
        { href: '/analytics', icon: BarChart3, label: 'Analytics' },
        { href: '/settings',  icon: Settings,  label: 'Settings' },
      ],
    },
  ],
  PATIENT: [
    {
      items: [
        { href: '/dashboard', icon: LayoutDashboard, label: 'My Orders' },
        { href: '/messages',  icon: MessageSquare,   label: 'Messages' },
        { href: '/documents', icon: FileText,         label: 'Documents' },
        { href: '/support',   icon: HelpCircle,       label: 'Support' },
        { href: '/settings',  icon: Settings,         label: 'Settings' },
      ],
    },
  ],
};

const roleColors: Record<string, { bg: string; text: string; border: string; dot: string }> = {
  CLINIC_USER:  { bg: 'bg-blue-50',   text: 'text-blue-700',   border: 'border-blue-100', dot: 'bg-blue-400' },
  VENDOR_USER:  { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-100', dot: 'bg-purple-400' },
  ADMIN:        { bg: 'bg-slate-100', text: 'text-slate-700',  border: 'border-slate-200', dot: 'bg-slate-400' },
  PATIENT:      { bg: 'bg-green-50',  text: 'text-green-700',  border: 'border-green-100', dot: 'bg-green-400' },
};

export function Sidebar() {
  const pathname = usePathname();
  const router   = useRouter();
  const user     = useAuthStore((s) => s.user);
  const logout   = useAuthStore((s) => s.logout);

  const role     = (user?.role || 'PATIENT') as keyof typeof navSections;
  const sections = navSections[role] ?? navSections.PATIENT;
  const roleClr  = roleColors[role] ?? roleColors.PATIENT;

  const handleLogout = async () => {
    try { await authApi.logout(); } catch {}
    logout();
    router.push('/login');
    toast.success('Signed out successfully');
  };

  const isActive = (href: string) =>
    href === '/dashboard'
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <aside className="w-[220px] bg-white border-r border-slate-100 flex flex-col h-screen sticky top-0 flex-shrink-0">

      {/* ── Logo ── */}
      <div className="flex items-center gap-2.5 px-4 h-[56px] border-b border-slate-100 flex-shrink-0">
        <div className="w-7 h-7 bg-gradient-to-br from-brand-500 to-brand-700 rounded-lg flex items-center justify-center shadow-sm">
          <Activity className="w-3.5 h-3.5 text-white" />
        </div>
        <div>
          <span className="font-bold text-slate-900 text-[13px] tracking-tight">HealthCoord</span>
          <span className="block text-[10px] text-slate-400 leading-none mt-0.5 font-medium">Provider Portal</span>
        </div>
      </div>

      {/* ── User card ── */}
      <div className="px-3 py-3 border-b border-slate-100 flex-shrink-0">
        <Link href="/settings" className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-slate-50 group transition-colors">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 shadow-sm">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[13px] font-semibold text-slate-800 truncate leading-tight group-hover:text-brand-700 transition-colors">
              {user?.firstName} {user?.lastName}
            </div>
            <div className="text-[11px] text-slate-400 font-medium leading-none mt-0.5">{getRoleLabel(role)}</div>
          </div>
        </Link>

        {/* Org pill */}
        {user?.role === 'CLINIC_USER' && user?.clinicUser?.clinic && (
          <div className={cn('mt-1.5 mx-2 px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 border', roleClr.bg, roleClr.border)}>
            <span className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', roleClr.dot)} />
            <span className={cn('text-[11px] font-semibold truncate', roleClr.text)}>
              {user.clinicUser.clinic.name}
            </span>
          </div>
        )}
        {user?.role === 'VENDOR_USER' && user?.vendorUser?.vendor && (
          <div className={cn('mt-1.5 mx-2 px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 border', roleClr.bg, roleClr.border)}>
            <span className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', roleClr.dot)} />
            <span className={cn('text-[11px] font-semibold truncate', roleClr.text)}>
              {user.vendorUser.vendor.name}
            </span>
          </div>
        )}
      </div>

      {/* ── Nav ── */}
      <nav className="flex-1 px-2.5 py-3 overflow-y-auto space-y-4 scrollbar-none">
        {sections.map((section, si) => (
          <div key={si}>
            {section.title && (
              <p className="sidebar-section-title px-2 mb-1">{section.title}</p>
            )}
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn('sidebar-link', active && 'active')}
                    >
                      <item.icon className={cn('w-4 h-4 flex-shrink-0 transition-colors', active ? 'text-brand-600' : 'text-slate-400')} />
                      <span className="flex-1 text-[13px]">{item.label}</span>
                      {item.badge && (
                        <span className="badge bg-red-100 text-red-600 text-[10px] px-1.5 py-0.5">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* ── Sign out ── */}
      <div className="px-2.5 pb-4 pt-2 border-t border-slate-100 flex-shrink-0">
        <button
          onClick={handleLogout}
          className="sidebar-link w-full text-slate-400 hover:text-red-600 hover:bg-red-50 text-[13px]"
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
