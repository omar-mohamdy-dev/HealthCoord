'use client';

import { useState, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import {
  Plus, Search, SlidersHorizontal, ClipboardList, ChevronLeft, ChevronRight,
  MoreHorizontal, Download, RotateCcw, X, Eye, Ban, ChevronUp, ChevronDown,
  Calendar, Filter,
} from 'lucide-react';
import { ordersApi } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';
import { formatDate, timeAgo } from '@/lib/utils';
import { StatusBadge } from '@/components/ui/status-badge';
import { EmptyState } from '@/components/ui/empty-state';
import { SkeletonTable } from '@/components/ui/skeleton';
import { FilterBar, type ActiveFilter } from '@/components/ui/filter-bar';
import type { Order, OrderStatus } from '@/types';
import { cn } from '@/lib/utils';

const ORDER_STATUSES: OrderStatus[] = [
  'DRAFT', 'SUBMITTED', 'PENDING_INSURANCE', 'INSURANCE_APPROVED',
  'INSURANCE_DENIED', 'ASSIGNED_TO_VENDOR', 'VENDOR_ACCEPTED', 'VENDOR_REJECTED',
  'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'ON_HOLD',
];

type SortDir = 'asc' | 'desc';

const SAVED_VIEWS = [
  { id: 'all',       label: 'All Orders',      filter: {} },
  { id: 'active',    label: 'Active',          filter: { status: 'SUBMITTED,PENDING_INSURANCE,INSURANCE_APPROVED,ASSIGNED_TO_VENDOR,VENDOR_ACCEPTED,PROCESSING' } },
  { id: 'attention', label: 'Needs Attention', filter: { status: 'INSURANCE_DENIED,VENDOR_REJECTED,ON_HOLD' } },
  { id: 'shipped',   label: 'Shipped',         filter: { status: 'SHIPPED' } },
  { id: 'done',      label: 'Completed',       filter: { status: 'DELIVERED' } },
];

export default function OrdersPage() {
  const user = useAuthStore((s) => s.user);

  // Filters
  const [activeView, setActiveView]     = useState('all');
  const [page, setPage]                 = useState(1);
  const [search, setSearch]             = useState('');
  const [status, setStatus]             = useState<OrderStatus | ''>('');
  const [urgency, setUrgency]           = useState('');
  const [showFilters, setShowFilters]   = useState(false);
  const [sortField, setSortField]       = useState<string | null>('createdAt');
  const [sortDir, setSortDir]           = useState<SortDir>('desc');
  const [pageSize, setPageSize]         = useState(20);

  const viewFilter = SAVED_VIEWS.find(v => v.id === activeView)?.filter || {};

  const { data, isLoading } = useQuery({
    queryKey: ['orders', { page, search, status, urgency, sortField, sortDir, pageSize, activeView }],
    queryFn:  () => ordersApi.list({
      page,
      limit: pageSize,
      search: search || undefined,
      status: status || (viewFilter as any).status || undefined,
      urgency: urgency || undefined,
    }),
  });

  const orders: Order[] = data?.data?.data || [];
  const meta = data?.data?.meta || { total: 0, totalPages: 1, page: 1 };

  const canCreateOrder = user?.role === 'ADMIN' || user?.role === 'CLINIC_USER';

  // Active filters for pill bar
  const activeFilters: ActiveFilter[] = [
    ...(status   ? [{ key: 'status',  label: 'Status',  value: status.replace(/_/g, ' ')   }] : []),
    ...(urgency  ? [{ key: 'urgency', label: 'Urgency', value: urgency                      }] : []),
    ...(search   ? [{ key: 'search',  label: 'Search',  value: search                       }] : []),
  ];

  const removeFilter = (key: string) => {
    if (key === 'status')  setStatus('');
    if (key === 'urgency') setUrgency('');
    if (key === 'search')  setSearch('');
    setPage(1);
  };

  const handleSort = (field: string) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('asc'); }
  };

  const SortIcon = ({ field }: { field: string }) => {
    if (sortField !== field) return <span className="opacity-30">↕</span>;
    return sortDir === 'asc' ? <ChevronUp className="w-3 h-3 inline" /> : <ChevronDown className="w-3 h-3 inline" />;
  };

  return (
    <div className="space-y-5 max-w-full animate-fade-in">

      {/* ── Page header ── */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Orders</h1>
          <p className="text-sm text-slate-500 mt-1">
            {meta.total.toLocaleString()} total orders
          </p>
        </div>
        {canCreateOrder && (
          <Link href="/orders/new" className="btn-primary shrink-0">
            <Plus className="w-4 h-4" />
            New Order
          </Link>
        )}
      </div>

      {/* ── Saved views tabs ── */}
      <div className="tab-list overflow-x-auto scrollbar-none">
        {SAVED_VIEWS.map((view) => (
          <button
            key={view.id}
            onClick={() => { setActiveView(view.id); setStatus(''); setPage(1); }}
            className={cn('tab-trigger', activeView === view.id && 'active')}
          >
            {view.label}
          </button>
        ))}
      </div>

      {/* ── Search + filter bar ── */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          {/* Search */}
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2 flex-1 max-w-md hover:border-slate-300 focus-within:ring-2 focus-within:ring-brand-500 focus-within:border-transparent transition-all">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              placeholder="Search orders, patients, MRN..."
              className="bg-transparent text-sm outline-none flex-1 text-slate-700 placeholder:text-slate-400"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
            {search && (
              <button onClick={() => { setSearch(''); setPage(1); }} className="text-slate-400 hover:text-slate-600">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Advanced filters toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn('btn-secondary gap-2', showFilters && 'bg-brand-50 border-brand-200 text-brand-700')}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
            {activeFilters.length > 0 && (
              <span className="bg-brand-600 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold">
                {activeFilters.length}
              </span>
            )}
          </button>

          <div className="ml-auto flex items-center gap-2">
            <select
              className="input text-xs w-auto py-1.5 text-slate-600 bg-white"
              value={pageSize}
              onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
            >
              <option value={10}>10 / page</option>
              <option value={20}>20 / page</option>
              <option value={50}>50 / page</option>
            </select>
          </div>
        </div>

        {/* Expanded filter row */}
        {showFilters && (
          <div className="card p-4 flex flex-wrap gap-3 animate-fade-in">
            <div className="field min-w-40">
              <label className="label">Status</label>
              <select
                className="input text-sm"
                value={status}
                onChange={(e) => { setStatus(e.target.value as OrderStatus | ''); setPage(1); }}
              >
                <option value="">All Statuses</option>
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                ))}
              </select>
            </div>

            <div className="field min-w-32">
              <label className="label">Urgency</label>
              <select
                className="input text-sm"
                value={urgency}
                onChange={(e) => { setUrgency(e.target.value); setPage(1); }}
              >
                <option value="">All</option>
                <option value="ROUTINE">Routine</option>
                <option value="URGENT">Urgent</option>
                <option value="STAT">STAT</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={() => { setStatus(''); setUrgency(''); setSearch(''); setPage(1); }}
                className="btn-ghost text-xs text-slate-500"
              >
                <X className="w-3.5 h-3.5" /> Clear filters
              </button>
            </div>
          </div>
        )}

        {/* Active filter pills */}
        <FilterBar activeFilters={activeFilters} onRemove={removeFilter} onClearAll={() => { setStatus(''); setUrgency(''); setSearch(''); }} />
      </div>

      {/* ── Table ── */}
      {isLoading ? (
        <SkeletonTable rows={8} columns={8} />
      ) : orders.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={ClipboardList}
            title="No orders found"
            description="Try adjusting your filters or create a new order to get started."
            action={canCreateOrder ? { label: 'Create Order', href: '/orders/new' } : undefined}
            secondaryAction={activeFilters.length > 0 ? { label: 'Clear filters', onClick: () => { setStatus(''); setUrgency(''); setSearch(''); setActiveView('all'); } } : undefined}
          />
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th
                    className="cursor-pointer hover:text-slate-700 select-none"
                    onClick={() => handleSort('orderNumber')}
                  >
                    <span className="flex items-center gap-1">Order # <SortIcon field="orderNumber" /></span>
                  </th>
                  <th>Provider</th>
                  <th
                    className="cursor-pointer hover:text-slate-700 select-none"
                    onClick={() => handleSort('patient')}
                  >
                    <span className="flex items-center gap-1">Patient <SortIcon field="patient" /></span>
                  </th>
                  <th>DOB</th>
                  <th
                    className="cursor-pointer hover:text-slate-700 select-none hidden md:table-cell"
                    onClick={() => handleSort('createdAt')}
                  >
                    <span className="flex items-center gap-1">Order Date <SortIcon field="createdAt" /></span>
                  </th>
                  <th>Status</th>
                  <th className="hidden lg:table-cell">Remarks</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <OrderRow key={order.id} order={order} canCreate={canCreateOrder} />
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-slate-100 bg-slate-50/50">
            <span className="text-xs text-slate-500">
              Showing <span className="font-medium text-slate-700">{((meta.page - 1) * pageSize) + 1}</span>–<span className="font-medium text-slate-700">{Math.min(meta.page * pageSize, meta.total)}</span> of <span className="font-medium text-slate-700">{meta.total.toLocaleString()}</span> orders
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn-secondary p-1.5 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {/* Page numbers */}
              {Array.from({ length: Math.min(5, meta.totalPages) }, (_, i) => {
                const pageNum = Math.max(1, Math.min(page - 2, meta.totalPages - 4)) + i;
                return (
                  <button
                    key={pageNum}
                    onClick={() => setPage(pageNum)}
                    className={cn(
                      'w-8 h-8 text-xs rounded-lg font-medium transition-colors',
                      page === pageNum
                        ? 'bg-brand-600 text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    )}
                  >
                    {pageNum}
                  </button>
                );
              })}
              <button
                onClick={() => setPage(p => Math.min(meta.totalPages, p + 1))}
                disabled={page >= meta.totalPages}
                className="btn-secondary p-1.5 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function OrderRow({ order, canCreate }: { order: Order; canCreate: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <tr className="group">
      <td className="px-4 py-3.5">
        <Link
          href={`/orders/${order.id}`}
          className="font-semibold text-brand-600 hover:text-brand-700 transition-colors text-sm"
        >
          {order.orderNumber}
        </Link>
        {order.urgency && order.urgency !== 'ROUTINE' && (
          <span className={cn(
            'ml-2 badge text-xs',
            order.urgency === 'STAT' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
          )}>
            {order.urgency}
          </span>
        )}
      </td>

      {/* Provider — physician name if available, else clinic */}
      <td className="px-4 py-3.5">
        <span className="text-sm text-slate-700">
          {(order as any).physicianName || order.clinic?.name || '—'}
        </span>
      </td>

      {/* Patient */}
      <td className="px-4 py-3.5">
        <div className="text-sm font-medium text-slate-900">
          {order.patient?.firstName} {order.patient?.lastName}
        </div>
        {order.patient?.mrn && (
          <div className="text-xs text-slate-400 font-mono">{order.patient.mrn}</div>
        )}
      </td>

      {/* DOB */}
      <td className="px-4 py-3.5 text-sm text-slate-600">
        {(order.patient as any)?.dateOfBirth
          ? formatDate((order.patient as any).dateOfBirth, 'MM/dd/yyyy')
          : '—'}
      </td>

      {/* Order date */}
      <td className="px-4 py-3.5 text-sm text-slate-600 hidden md:table-cell">
        <div>{formatDate(order.createdAt, 'MMM d, yyyy')}</div>
        <div className="text-xs text-slate-400">{timeAgo(order.createdAt)}</div>
      </td>

      {/* Status */}
      <td className="px-4 py-3.5">
        <StatusBadge status={order.status} />
      </td>

      {/* Remarks */}
      <td className="px-4 py-3.5 text-xs text-slate-500 hidden lg:table-cell max-w-40">
        <span className="truncate block">
          {order.vendor?.name
            ? `Vendor: ${order.vendor.name}`
            : order.trackingNumber
            ? `Tracking: ${order.trackingNumber}`
            : '—'}
        </span>
      </td>

      {/* Actions */}
      <td className="px-4 py-3.5 text-right">
        <div className="relative inline-block">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="btn-ghost p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-8 z-20 w-44 bg-white border border-slate-200 rounded-xl shadow-float overflow-hidden animate-scale-in">
              <Link
                href={`/orders/${order.id}`}
                className="flex items-center gap-2.5 px-3.5 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                onClick={() => setMenuOpen(false)}
              >
                <Eye className="w-4 h-4 text-slate-500" />
                View details
              </Link>
              {canCreate && (
                <button
                  className="flex items-center gap-2.5 px-3.5 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors w-full text-left"
                  onClick={() => setMenuOpen(false)}
                >
                  <RotateCcw className="w-4 h-4 text-slate-500" />
                  Reorder
                </button>
              )}
              <button
                className="flex items-center gap-2.5 px-3.5 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors w-full text-left"
                onClick={() => setMenuOpen(false)}
              >
                <Download className="w-4 h-4 text-slate-500" />
                Download PDF
              </button>
              {canCreate && order.status === 'DRAFT' && (
                <div className="border-t border-slate-100">
                  <button
                    className="flex items-center gap-2.5 px-3.5 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors w-full text-left"
                    onClick={() => setMenuOpen(false)}
                  >
                    <Ban className="w-4 h-4" />
                    Cancel
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </td>
    </tr>
  );
}
