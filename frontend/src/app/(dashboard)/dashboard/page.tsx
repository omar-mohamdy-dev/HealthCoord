'use client';

import { useQuery } from '@tanstack/react-query';
import {
  ClipboardList, CheckCircle2, Clock, AlertTriangle, TrendingUp,
  ArrowRight, Package, DollarSign, Plus, Upload, MessageSquare,
  Truck, Activity, Users, Zap, ChevronRight, Flame, Bell,
  Shield, AlertCircle, RefreshCw, FileText, TrendingDown,
} from 'lucide-react';
import Link from 'next/link';
import { analyticsApi } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';
import { formatCurrency, timeAgo, formatDate, formatStatusLabel } from '@/lib/utils';
import { StatusBadge } from '@/components/ui/status-badge';
import { SkeletonDashboard } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';

// ─── Color tokens ─────────────────────────────────────────────────────────────
const colorTokens = {
  blue:   { bg: 'bg-blue-50',   icon: 'text-blue-500',   border: 'border-blue-100',   ring: 'ring-blue-100'   },
  green:  { bg: 'bg-green-50',  icon: 'text-green-500',  border: 'border-green-100',  ring: 'ring-green-100'  },
  orange: { bg: 'bg-orange-50', icon: 'text-orange-500', border: 'border-orange-100', ring: 'ring-orange-100' },
  purple: { bg: 'bg-purple-50', icon: 'text-purple-500', border: 'border-purple-100', ring: 'ring-purple-100' },
  yellow: { bg: 'bg-amber-50',  icon: 'text-amber-500',  border: 'border-amber-100',  ring: 'ring-amber-100'  },
  red:    { bg: 'bg-red-50',    icon: 'text-red-500',    border: 'border-red-100',    ring: 'ring-red-100'    },
};

// ─── KPI Card ─────────────────────────────────────────────────────────────────
function KPICard({
  icon: Icon, label, value, color = 'blue', trend, href,
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  color?: keyof typeof colorTokens;
  trend?: { value: number; label?: string; direction?: 'up' | 'down' };
  href?: string;
}) {
  const c       = colorTokens[color];
  const trendUp = trend?.direction === 'up' || (trend && trend.value > 0 && trend.direction !== 'down');
  const content = (
    <div className="card p-5 group cursor-default transition-all duration-200 hover:shadow-md hover:-translate-y-px hover:border-slate-200">
      <div className="flex items-start justify-between mb-4">
        <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center border', c.bg, c.border)}>
          <Icon className={cn('w-5 h-5', c.icon)} />
        </div>
        {trend !== undefined && (
          <div className={cn(
            'flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full',
            trendUp ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600',
          )}>
            {trendUp
              ? <TrendingUp className="w-3 h-3" />
              : <TrendingDown className="w-3 h-3" />
            }
            {Math.abs(trend.value)}%
          </div>
        )}
      </div>
      <div className="kpi-value mb-1">
        {typeof value === 'number' ? value.toLocaleString() : value}
      </div>
      <p className="kpi-label">{label}</p>
      {trend?.label && (
        <p className="text-[11px] text-slate-400 mt-1">{trend.label}</p>
      )}
    </div>
  );

  return href ? <Link href={href}>{content}</Link> : content;
}

// ─── Status distribution bars ─────────────────────────────────────────────────
const STATUS_BARS = [
  { key: 'draftOrders',       label: 'Draft',             color: 'bg-slate-300' },
  { key: 'pendingInsurance',  label: 'Pending Insurance', color: 'bg-amber-400' },
  { key: 'processingOrders',  label: 'Processing',        color: 'bg-blue-500'  },
  { key: 'completedOrders',   label: 'Delivered',         color: 'bg-green-500' },
];

// ─── Pending action types ─────────────────────────────────────────────────────
interface PendingAction {
  id: string;
  type: 'insurance_denied' | 'approval_needed' | 'on_hold' | 'missing_docs';
  title: string;
  detail: string;
  href: string;
  urgency: 'high' | 'medium' | 'low';
}

function PendingActionItem({ action }: { action: PendingAction }) {
  const urgencyStyles = {
    high:   { dot: 'bg-red-400',    badge: 'bg-red-50 text-red-700 border-red-200',   label: 'Urgent'  },
    medium: { dot: 'bg-amber-400',  badge: 'bg-amber-50 text-amber-700 border-amber-200', label: 'Attention' },
    low:    { dot: 'bg-blue-400',   badge: 'bg-blue-50 text-blue-700 border-blue-200', label: 'Action'  },
  };
  const s = urgencyStyles[action.urgency];

  return (
    <Link
      href={action.href}
      className="flex items-start gap-3 p-3.5 rounded-xl hover:bg-slate-50 transition-colors group border border-transparent hover:border-slate-100"
    >
      <span className={cn('w-2 h-2 rounded-full flex-shrink-0 mt-1.5', s.dot)} />
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-semibold text-slate-800 group-hover:text-brand-700 transition-colors truncate">{action.title}</p>
        <p className="text-xs text-slate-500 mt-0.5 truncate">{action.detail}</p>
      </div>
      <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded-full border flex-shrink-0 mt-0.5', s.badge)}>
        {s.label}
      </span>
    </Link>
  );
}

// ─── Quick Action ─────────────────────────────────────────────────────────────
const actionColors = {
  blue:   { icon: 'bg-blue-50 text-blue-500',   hover: 'hover:border-blue-200 hover:bg-blue-50/40' },
  indigo: { icon: 'bg-indigo-50 text-indigo-500', hover: 'hover:border-indigo-200 hover:bg-indigo-50/40' },
  green:  { icon: 'bg-green-50 text-green-500',  hover: 'hover:border-green-200 hover:bg-green-50/40' },
  purple: { icon: 'bg-purple-50 text-purple-500', hover: 'hover:border-purple-200 hover:bg-purple-50/40' },
};

function QuickAction({
  href, icon: Icon, label, desc, color = 'blue',
}: {
  href: string;
  icon: LucideIcon;
  label: string;
  desc: string;
  color?: keyof typeof actionColors;
}) {
  const c = actionColors[color];
  return (
    <Link
      href={href}
      className={cn(
        'flex items-center gap-3 p-2.5 rounded-xl border border-transparent transition-all duration-150 group',
        c.hover,
      )}
    >
      <div className={cn('w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0', c.icon)}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="min-w-0">
        <p className="text-[13px] font-semibold text-slate-800 group-hover:text-slate-900 truncate">{label}</p>
        <p className="text-[11px] text-slate-400">{desc}</p>
      </div>
      <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-400 ml-auto flex-shrink-0 transition-colors" />
    </Link>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);

  const { data: dashData, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn:  () => analyticsApi.getDashboard(),
    staleTime: 30000,
  });

  if (isLoading) return <SkeletonDashboard />;

  const stats        = dashData?.data || {};
  const overview     = stats.overview || {};
  const recentOrders = stats.recentOrders || [];

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  // Build pending actions from overview data
  const pendingActions: PendingAction[] = [];
  if (overview.insuranceDenied > 0) {
    pendingActions.push({
      id: 'denied',
      type: 'insurance_denied',
      title: `${overview.insuranceDenied} insurance denial${overview.insuranceDenied > 1 ? 's' : ''} require action`,
      detail: 'Review denied claims and upload appeal documentation',
      href: '/orders?status=INSURANCE_DENIED',
      urgency: 'high',
    });
  }
  if (overview.pendingApprovals > 0) {
    pendingActions.push({
      id: 'approvals',
      type: 'approval_needed',
      title: `${overview.pendingApprovals} account${overview.pendingApprovals > 1 ? 's' : ''} pending approval`,
      detail: 'New users waiting for access to the platform',
      href: '/settings?tab=approvals',
      urgency: 'medium',
    });
  }
  if (overview.onHoldOrders > 0) {
    pendingActions.push({
      id: 'onhold',
      type: 'on_hold',
      title: `${overview.onHoldOrders} order${overview.onHoldOrders > 1 ? 's' : ''} currently on hold`,
      detail: 'Orders paused pending additional information',
      href: '/orders?status=ON_HOLD',
      urgency: 'medium',
    });
  }

  return (
    <div className="space-y-6 max-w-7xl animate-fade-in">

      {/* ── Page header ── */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
            {greeting()},{' '}
            <span className="text-brand-600">{user?.firstName}</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {formatDate(new Date().toISOString(), 'EEEE, MMMM d, yyyy')}
          </p>
        </div>
        {(user?.role === 'ADMIN' || user?.role === 'CLINIC_USER') && (
          <Link href="/orders/new" className="btn-primary shrink-0">
            <Plus className="w-4 h-4" />
            New Order
          </Link>
        )}
      </div>

      {/* ── Pending actions alert bar ── */}
      {pendingActions.length > 0 && (
        <div className="card border-amber-200 bg-gradient-to-r from-amber-50/80 to-orange-50/50 p-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5">
              <Flame className="w-4 h-4 text-amber-600" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <p className="text-[13px] font-bold text-amber-900">
                  {pendingActions.length} item{pendingActions.length > 1 ? 's' : ''} need{pendingActions.length === 1 ? 's' : ''} your attention
                </p>
              </div>
              <div className="space-y-1">
                {pendingActions.map((action) => (
                  <PendingActionItem key={action.id} action={action} />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── KPI Cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {user?.role === 'ADMIN' && (
          <>
            <KPICard icon={ClipboardList} label="Total Orders"  value={overview.totalOrders || 0}  color="blue"   trend={{ value: 12, label: 'vs last month' }} href="/orders" />
            <KPICard icon={Clock}         label="Active Orders"  value={overview.activeOrders || 0}  color="orange" trend={{ value: 4,  label: 'this week', direction: 'up' }} href="/orders?view=active" />
            <KPICard icon={Users}         label="Total Clinics"  value={overview.totalClinics || 0}  color="purple" />
            <KPICard icon={DollarSign}    label="Revenue"        value={formatCurrency(overview.totalRevenue || 0)} color="green" trend={{ value: 8, label: 'vs last month' }} />
          </>
        )}
        {user?.role === 'CLINIC_USER' && (
          <>
            <KPICard icon={ClipboardList}  label="Total Orders"       value={overview.totalOrders || 0}     color="blue"   href="/orders" />
            <KPICard icon={Clock}          label="Active Orders"       value={overview.activeOrders || 0}    color="orange" trend={{ value: 3, direction: 'up', label: 'this week' }} href="/orders?view=active" />
            <KPICard icon={CheckCircle2}   label="Delivered"           value={overview.completedOrders || 0} color="green"  href="/orders?status=DELIVERED" />
            <KPICard icon={AlertTriangle}  label="Needs Attention"     value={overview.pendingInsurance || 0} color="yellow" href="/orders?view=attention" />
          </>
        )}
        {user?.role === 'VENDOR_USER' && (
          <>
            <KPICard icon={Package}       label="New Orders"    value={overview.pendingOrders || 0}    color="orange" />
            <KPICard icon={Activity}      label="Processing"    value={overview.processingOrders || 0} color="blue" />
            <KPICard icon={Truck}         label="Shipped"       value={overview.shippedOrders || 0}    color="purple" />
            <KPICard icon={CheckCircle2}  label="Delivered"     value={overview.deliveredOrders || 0}  color="green" />
          </>
        )}
        {user?.role === 'PATIENT' && (
          <>
            <KPICard icon={ClipboardList} label="My Orders"   value={overview.totalOrders || 0}    color="blue" />
            <KPICard icon={Clock}         label="Active"      value={overview.activeOrders || 0}    color="orange" />
            <KPICard icon={CheckCircle2}  label="Delivered"   value={overview.deliveredOrders || 0} color="green" />
          </>
        )}
      </div>

      {/* ── Main content grid ── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

        {/* ── Recent Orders ── */}
        <div className="xl:col-span-2">
          <div className="card overflow-hidden h-full">
            {/* Card header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-50">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 bg-slate-100 rounded-lg flex items-center justify-center">
                  <ClipboardList className="w-3.5 h-3.5 text-slate-500" />
                </div>
                <div>
                  <h2 className="text-[13px] font-semibold text-slate-900">Recent Orders</h2>
                  <p className="text-[11px] text-slate-400">{recentOrders.length} most recent</p>
                </div>
              </div>
              <Link
                href="/orders"
                className="flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 transition-colors"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Order list */}
            {recentOrders.length === 0 ? (
              <div className="py-16 text-center">
                <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-3 border border-slate-100">
                  <ClipboardList className="w-6 h-6 text-slate-300" />
                </div>
                <p className="text-sm font-semibold text-slate-700">No orders yet</p>
                <p className="text-xs text-slate-400 mt-1">Create your first order to get started</p>
                {(user?.role === 'CLINIC_USER' || user?.role === 'ADMIN') && (
                  <Link href="/orders/new" className="btn-primary inline-flex mt-4 text-xs">
                    <Plus className="w-3.5 h-3.5" /> Create Order
                  </Link>
                )}
              </div>
            ) : (
              <div>
                {recentOrders.slice(0, 8).map((order: any) => (
                  <Link
                    key={order.id}
                    href={`/orders/${order.id}`}
                    className="flex items-center gap-4 px-5 py-3.5 border-b border-slate-50 last:border-0 hover:bg-slate-50/60 transition-colors group"
                  >
                    {/* Icon */}
                    <div className="w-8 h-8 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-brand-50 group-hover:border-brand-100 transition-colors">
                      <Package className="w-3.5 h-3.5 text-slate-400 group-hover:text-brand-500 transition-colors" />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[13px] font-semibold text-slate-900 group-hover:text-brand-700 transition-colors font-mono">
                          {order.orderNumber}
                        </span>
                        {order.urgency && order.urgency !== 'ROUTINE' && (
                          <span className={cn(
                            'text-[10px] font-bold px-1.5 py-0.5 rounded-md',
                            order.urgency === 'STAT' ? 'bg-red-50 text-red-600' : 'bg-orange-50 text-orange-600',
                          )}>
                            {order.urgency}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5 truncate">
                        {order.patient?.firstName} {order.patient?.lastName}
                        {order.equipmentType && <> · {order.equipmentType}</>}
                      </p>
                    </div>

                    {/* Right */}
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <StatusBadge status={order.status} />
                      <span className="text-[11px] text-slate-400 hidden lg:block tabular-nums">{timeAgo(order.createdAt)}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-brand-400 transition-colors" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Right sidebar ── */}
        <div className="space-y-4">

          {/* Quick actions */}
          <div className="card p-4">
            <h3 className="text-[13px] font-semibold text-slate-700 mb-3">Quick Actions</h3>
            <div className="space-y-1">
              {(user?.role === 'ADMIN' || user?.role === 'CLINIC_USER') && (
                <QuickAction href="/orders/new" icon={Plus}         label="Create Order"     desc="Start a new DME order"     color="blue" />
              )}
              <QuickAction href="/documents"   icon={Upload}        label="Upload Document"  desc="Attach patient files"       color="indigo" />
              <QuickAction href="/messages"    icon={MessageSquare} label="Send Message"     desc="Contact support or team"    color="green" />
              {user?.role !== 'PATIENT' && (
                <QuickAction href="/analytics" icon={Activity}      label="View Analytics"   desc="Reports and insights"       color="purple" />
              )}
            </div>
          </div>

          {/* Order Activity bars */}
          <div className="card p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[13px] font-semibold text-slate-700">Order Activity</h3>
              <div className="flex items-center gap-1 text-[11px] font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                <TrendingUp className="w-3 h-3" />
                Live
              </div>
            </div>

            <div className="space-y-3.5">
              {STATUS_BARS.map((row) => {
                const val   = overview[row.key] || 0;
                const total = Math.max(overview.totalOrders || 1, 1);
                const pct   = Math.round((val / total) * 100);
                return (
                  <div key={row.key}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs text-slate-500 font-medium">{row.label}</span>
                      <span className="text-xs font-bold text-slate-900 tabular-nums">{val}</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={cn('h-full rounded-full transition-all duration-700', row.color)}
                        style={{ width: `${Math.max(pct, val > 0 ? 4 : 0)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {overview.totalOrders > 0 && (
              <div className="mt-4 pt-3 border-t border-slate-50 flex items-center justify-between">
                <span className="text-xs text-slate-400">Total orders</span>
                <span className="text-sm font-bold text-slate-900 tabular-nums">{overview.totalOrders || 0}</span>
              </div>
            )}
          </div>

          {/* Insurance status summary (clinic/admin) */}
          {(user?.role === 'ADMIN' || user?.role === 'CLINIC_USER') && (
            <div className="card p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 bg-indigo-50 rounded-lg flex items-center justify-center">
                  <Shield className="w-3.5 h-3.5 text-indigo-500" />
                </div>
                <h3 className="text-[13px] font-semibold text-slate-700">Insurance Status</h3>
              </div>
              <div className="space-y-2">
                {[
                  { label: 'Pending verification',  val: overview.pendingInsurance || 0,  color: 'text-amber-600 bg-amber-50'  },
                  { label: 'Approved',              val: overview.approvedInsurance || 0,  color: 'text-green-600 bg-green-50'  },
                  { label: 'Denied / Appeal',       val: overview.insuranceDenied || 0,    color: 'text-red-600 bg-red-50'      },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between">
                    <span className="text-xs text-slate-500">{row.label}</span>
                    <span className={cn('text-xs font-bold px-2 py-0.5 rounded-full tabular-nums', row.color)}>
                      {row.val}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
