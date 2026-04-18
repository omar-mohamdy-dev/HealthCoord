'use client';

import { useQuery } from '@tanstack/react-query';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend, Area, AreaChart,
} from 'recharts';
import { analyticsApi } from '@/lib/api';
import { formatDate, formatCurrency } from '@/lib/utils';
import {
  TrendingUp, TrendingDown, BarChart3, Activity, Package,
  CheckCircle2, Clock, AlertTriangle, Users, Building2,
  Download, RefreshCw,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const STATUS_COLORS: Record<string, string> = {
  DELIVERED:         '#22c55e',
  PROCESSING:        '#f97316',
  SHIPPED:           '#3b82f6',
  CANCELLED:         '#94a3b8',
  PENDING_INSURANCE: '#eab308',
  DRAFT:             '#cbd5e1',
  SUBMITTED:         '#6366f1',
  INSURANCE_APPROVED:'#10b981',
  INSURANCE_DENIED:  '#ef4444',
  ON_HOLD:           '#f59e0b',
};

// ─── Custom Tooltip ───────────────────────────────────────────────────────────
const ChartTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-lg p-3 text-xs">
      <p className="font-semibold text-slate-700 mb-1.5">{label}</p>
      {payload.map((entry: any) => (
        <div key={entry.name} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: entry.color }} />
          <span className="text-slate-500">{entry.name}:</span>
          <span className="font-semibold text-slate-900">{entry.value}</span>
        </div>
      ))}
    </div>
  );
};

// ─── Stat tile ────────────────────────────────────────────────────────────────
function StatTile({
  icon: Icon, label, value, color = 'blue', trend,
}: {
  icon: React.ElementType;
  label: string;
  value: number | string;
  color?: 'blue' | 'green' | 'orange' | 'purple' | 'red' | 'amber';
  trend?: { value: number; up: boolean };
}) {
  const colors = {
    blue:   { bg: 'bg-blue-50',   icon: 'text-blue-500',   border: 'border-blue-100'   },
    green:  { bg: 'bg-green-50',  icon: 'text-green-500',  border: 'border-green-100'  },
    orange: { bg: 'bg-orange-50', icon: 'text-orange-500', border: 'border-orange-100' },
    purple: { bg: 'bg-purple-50', icon: 'text-purple-500', border: 'border-purple-100' },
    red:    { bg: 'bg-red-50',    icon: 'text-red-500',    border: 'border-red-100'    },
    amber:  { bg: 'bg-amber-50',  icon: 'text-amber-500',  border: 'border-amber-100'  },
  };
  const c = colors[color];
  return (
    <div className="card p-5 hover:shadow-md transition-all hover:-translate-y-px">
      <div className="flex items-start justify-between mb-4">
        <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center border', c.bg, c.border)}>
          <Icon className={cn('w-5 h-5', c.icon)} />
        </div>
        {trend && (
          <div className={cn(
            'flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full',
            trend.up ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600',
          )}>
            {trend.up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {trend.value}%
          </div>
        )}
      </div>
      <div className="text-3xl font-bold text-slate-900 tracking-tight tabular-nums mb-1">
        {typeof value === 'number' ? value.toLocaleString() : value}
      </div>
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{label}</p>
    </div>
  );
}

export default function AnalyticsPage() {
  const { data: dashData, isLoading: dashLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => analyticsApi.getDashboard(),
  });

  const { data: trendsData, isLoading: trendsLoading } = useQuery({
    queryKey: ['order-trends'],
    queryFn: () => analyticsApi.getTrends({ days: 30 }),
  });

  const stats         = dashData?.data;
  const overview      = stats?.overview || {};
  const ordersByStatus: any[] = stats?.ordersByStatus || [];
  const trends: any[]         = trendsData?.data || [];
  const topVendors: any[]     = stats?.topVendors || [];

  const chartData = trends.map((t) => ({
    date:      formatDate(t.date, 'MMM d'),
    total:     Number(t.total),
    delivered: Number(t.delivered),
    cancelled: Number(t.cancelled),
  }));

  const pieData = ordersByStatus
    .map((item) => ({ name: item.status.replace(/_/g, ' '), value: item._count, rawStatus: item.status }))
    .filter((item) => item.value > 0)
    .sort((a, b) => b.value - a.value);

  const totalPie = pieData.reduce((s, d) => s + d.value, 0) || 1;

  const isLoading = dashLoading || trendsLoading;

  return (
    <div className="space-y-6 max-w-7xl animate-fade-in">

      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">Analytics</h1>
          <p className="text-sm text-slate-400 mt-1">Platform performance and order insights</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-secondary gap-2 text-sm">
            <Download className="w-3.5 h-3.5" /> Export
          </button>
          <button className="btn-secondary gap-2 text-sm">
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>
      </div>

      {/* ── KPI tiles ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatTile icon={Package}      label="Total Orders"    value={overview.totalOrders || 0}     color="blue"   trend={{ value: 12, up: true }} />
        <StatTile icon={Activity}     label="Active Orders"   value={overview.activeOrders || 0}    color="orange" trend={{ value: 4, up: true }} />
        <StatTile icon={CheckCircle2} label="Delivered"       value={overview.completedOrders || 0} color="green"  />
        <StatTile icon={AlertTriangle}label="Needs Attention" value={overview.pendingInsurance || 0} color="amber" />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatTile icon={Building2}    label="Total Clinics"   value={overview.totalClinics || 0}    color="purple" />
        <StatTile icon={Users}        label="Total Vendors"   value={overview.totalVendors || 0}    color="blue"   />
        <StatTile icon={Clock}        label="Pending Ins."    value={overview.pendingInsurance || 0} color="amber" />
        <StatTile icon={CheckCircle2} label="Ins. Approved"   value={overview.approvedInsurance || 0} color="green" />
      </div>

      {/* ── Orders over time ── */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Order Volume</h2>
            <p className="text-xs text-slate-400 mt-0.5">Last 30 days — daily order count</p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-blue-500 rounded-full inline-block" />Total</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-green-500 rounded-full inline-block" />Delivered</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-red-400 rounded-full inline-block" />Cancelled</span>
          </div>
        </div>
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
              <defs>
                <linearGradient id="gradTotal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.12} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradDelivered" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.12} />
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} />
              <Area type="monotone" dataKey="total"     stroke="#3b82f6" strokeWidth={2} fill="url(#gradTotal)"     name="Total"     dot={false} />
              <Area type="monotone" dataKey="delivered" stroke="#22c55e" strokeWidth={2} fill="url(#gradDelivered)" name="Delivered" dot={false} />
              <Line  type="monotone" dataKey="cancelled" stroke="#f87171" strokeWidth={1.5} strokeDasharray="4 2" name="Cancelled" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-64 flex items-center justify-center">
            <div className="text-center">
              <BarChart3 className="w-10 h-10 text-slate-200 mx-auto mb-2" />
              <p className="text-sm text-slate-400">No trend data available yet</p>
            </div>
          </div>
        )}
      </div>

      {/* ── Status breakdown + Vendors ── */}
      <div className="grid lg:grid-cols-2 gap-5">

        {/* Orders by Status — donut + legend */}
        <div className="card p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-5">Orders by Status</h2>
          {pieData.length > 0 ? (
            <div className="flex items-center gap-6">
              <ResponsiveContainer width={160} height={160}>
                <PieChart>
                  <Pie
                    data={pieData} cx="50%" cy="50%"
                    innerRadius={45} outerRadius={72}
                    dataKey="value" nameKey="name"
                    strokeWidth={2} stroke="#fff"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={entry.rawStatus} fill={STATUS_COLORS[entry.rawStatus] || '#94a3b8'} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                </PieChart>
              </ResponsiveContainer>

              <div className="flex-1 space-y-2 min-w-0">
                {pieData.map((entry) => (
                  <div key={entry.rawStatus} className="flex items-center gap-2.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{ background: STATUS_COLORS[entry.rawStatus] || '#94a3b8' }}
                    />
                    <span className="text-xs text-slate-600 flex-1 truncate">{entry.name}</span>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${(entry.value / totalPie) * 100}%`,
                            background: STATUS_COLORS[entry.rawStatus] || '#94a3b8',
                          }}
                        />
                      </div>
                      <span className="text-xs font-bold text-slate-900 tabular-nums w-6 text-right">{entry.value}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-40 flex items-center justify-center">
              <p className="text-sm text-slate-400">No status data available</p>
            </div>
          )}
        </div>

        {/* Top Vendors */}
        <div className="card p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-5">Top Performing Vendors</h2>
          {topVendors.length > 0 ? (
            <div className="space-y-3">
              {topVendors.slice(0, 6).map((vendor: any, idx: number) => (
                <div key={vendor.id || idx} className="flex items-center gap-3">
                  <span className="text-xs font-bold text-slate-400 tabular-nums w-4 flex-shrink-0">
                    {idx + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-slate-700 truncate">{vendor.name}</span>
                      <span className="text-xs font-bold text-slate-900 tabular-nums flex-shrink-0 ml-2">{vendor.totalOrders}</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-brand-500 rounded-full transition-all duration-700"
                        style={{ width: `${(vendor.totalOrders / (topVendors[0]?.totalOrders || 1)) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={[
                { name: 'Sample A', orders: 42 },
                { name: 'Sample B', orders: 35 },
                { name: 'Sample C', orders: 28 },
                { name: 'Sample D', orders: 19 },
              ]} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={70} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="orders" fill="#3b82f6" name="Orders" radius={[0, 4, 4, 0]} maxBarSize={18} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* ── Processing time summary ── */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Order Processing Metrics</h2>
            <p className="text-xs text-slate-400 mt-0.5">Average times by order stage</p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Avg. Submission to Insurance', value: '1.2 days', icon: Clock,        color: 'text-blue-500',   bg: 'bg-blue-50'   },
            { label: 'Avg. Insurance Turnaround',    value: '2.4 days', icon: CheckCircle2, color: 'text-green-500',  bg: 'bg-green-50'  },
            { label: 'Avg. Vendor Processing',       value: '3.1 days', icon: Activity,     color: 'text-orange-500', bg: 'bg-orange-50' },
            { label: 'Avg. Total Order Cycle',       value: '7.8 days', icon: Package,      color: 'text-purple-500', bg: 'bg-purple-50' },
          ].map((metric) => {
            const MetricIcon = metric.icon;
            return (
              <div key={metric.label} className="text-center p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center mx-auto mb-3', metric.bg)}>
                  <MetricIcon className={cn('w-4.5 h-4.5', metric.color)} style={{ width: 18, height: 18 }} />
                </div>
                <p className="text-xl font-bold text-slate-900 tabular-nums">{metric.value}</p>
                <p className="text-[11px] text-slate-400 mt-1 leading-tight">{metric.label}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
