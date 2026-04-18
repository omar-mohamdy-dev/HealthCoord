'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import {
  ArrowLeft, Download, RotateCcw, Edit, RefreshCw, Package,
  User, Building2, Truck, FileText, MessageSquare,
  Clock, CheckCircle2, AlertCircle, Clipboard,
  Send, ChevronRight, Activity, Shield, ExternalLink,
  Stethoscope, Pill, Info, MapPin, DollarSign,
  Phone, Hash, Zap,
} from 'lucide-react';
import { ordersApi, documentsApi } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';
import {
  cn, formatDate, formatDateTime, timeAgo,
  getStatusColor, formatStatusLabel, formatFileSize,
} from '@/lib/utils';
import { StatusBadge } from '@/components/ui/status-badge';
import { Timeline, type TimelineEvent } from '@/components/ui/timeline';
import { PdfModal, DocCard } from '@/components/ui/pdf-modal';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import type { Order, OrderStatus } from '@/types';

const STATUS_STAGES: { status: OrderStatus; label: string; icon: typeof Activity }[] = [
  { status: 'SUBMITTED',          label: 'Submitted',  icon: CheckCircle2 },
  { status: 'PENDING_INSURANCE',  label: 'Insurance',  icon: Shield },
  { status: 'INSURANCE_APPROVED', label: 'Approved',   icon: CheckCircle2 },
  { status: 'ASSIGNED_TO_VENDOR', label: 'Assigned',   icon: Building2 },
  { status: 'PROCESSING',         label: 'Processing', icon: Activity },
  { status: 'SHIPPED',            label: 'Shipped',    icon: Truck },
  { status: 'DELIVERED',          label: 'Delivered',  icon: Package },
];

const STATUS_ORDER: Record<string, number> = Object.fromEntries(
  STATUS_STAGES.map((s, i) => [s.status, i])
);

const VENDOR_ACTIONS: Partial<Record<OrderStatus, { label: string; next: OrderStatus; style: string }[]>> = {
  ASSIGNED_TO_VENDOR: [
    { label: 'Accept Order',    next: 'VENDOR_ACCEPTED', style: 'btn-primary' },
    { label: 'Reject Order',    next: 'VENDOR_REJECTED', style: 'btn-danger'  },
  ],
  VENDOR_ACCEPTED: [
    { label: 'Start Processing', next: 'PROCESSING', style: 'btn-primary' },
  ],
  PROCESSING: [
    { label: 'Mark Shipped',    next: 'SHIPPED',    style: 'btn-primary' },
  ],
  SHIPPED: [
    { label: 'Mark Delivered',  next: 'DELIVERED',  style: 'btn-primary' },
  ],
};

// ─── Tab types ────────────────────────────────────────────────────────────────
type Tab = 'overview' | 'clinical' | 'timeline' | 'documents' | 'notes';

export default function OrderDetailPage() {
  const { id }  = useParams<{ id: string }>();
  const user    = useAuthStore((s) => s.user);
  const qc      = useQueryClient();

  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [noteText,  setNoteText]  = useState('');
  const [pdfOpen,   setPdfOpen]   = useState(false);
  const [pdfUrl,    setPdfUrl]    = useState('');
  const [pdfName,   setPdfName]   = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn:  () => ordersApi.getOne(id),
  });

  const { data: docsData } = useQuery({
    queryKey: ['order-documents', id],
    queryFn:  () => documentsApi.list({ orderId: id }),
    enabled:  !!id,
  });

  const updateStatus = useMutation({
    mutationFn: ({ status, notes }: { status: OrderStatus; notes?: string }) =>
      ordersApi.updateStatus(id, { status, notes }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['order', id] });
      toast.success('Order status updated');
    },
    onError: () => toast.error('Failed to update status'),
  });

  if (isLoading) return <OrderDetailSkeleton />;

  const order: Order = data?.data;
  if (!order) return (
    <div className="flex flex-col items-center justify-center min-h-64 text-center py-20">
      <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-slate-100">
        <AlertCircle className="w-8 h-8 text-slate-300" />
      </div>
      <p className="text-slate-700 font-semibold text-base">Order not found</p>
      <p className="text-sm text-slate-400 mt-1">This order may have been deleted or moved</p>
      <Link href="/orders" className="btn-secondary mt-5">← Back to orders</Link>
    </div>
  );

  const documents     = docsData?.data?.data || [];
  const isVendor      = user?.role === 'VENDOR_USER';
  const isClinic      = user?.role === 'CLINIC_USER' || user?.role === 'ADMIN';
  const vendorActions = VENDOR_ACTIONS[order.status] || [];
  const statusIdx     = STATUS_ORDER[order.status] ?? -1;
  const isCancelled   = order.status === 'CANCELLED' || order.status === 'ON_HOLD';
  const insurance     = (order as any).insuranceRecord;

  const timelineEvents: TimelineEvent[] = (order.statusHistory || []).map((h) => ({
    id:          h.id,
    title:       formatStatusLabel(h.status),
    description: h.notes,
    timestamp:   h.createdAt,
    icon:        Activity,
    iconBg:      getStatusBg(h.status),
    iconColor:   getStatusIconColor(h.status),
    badge:       h.status,
    badgeColor:  getStatusColor(h.status),
  }));

  return (
    <div className="max-w-7xl animate-fade-in">
      <PdfModal isOpen={pdfOpen} onClose={() => setPdfOpen(false)} url={pdfUrl} fileName={pdfName} downloadUrl={pdfUrl} />

      {/* ── Back link ── */}
      <Link href="/orders" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-600 mb-5 transition-colors group">
        <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
        Back to Orders
      </Link>

      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-4 flex-wrap mb-6">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
              {order.patient?.firstName} {order.patient?.lastName}
            </h1>
            <StatusBadge status={order.status} />
            {order.urgency && order.urgency !== 'ROUTINE' && (
              <span className={cn(
                'text-xs font-bold px-2.5 py-1 rounded-lg',
                order.urgency === 'STAT'
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : 'bg-orange-50 text-orange-700 border border-orange-200',
              )}>
                {order.urgency}
              </span>
            )}
          </div>
          <p className="text-slate-400 text-sm mt-1.5">
            Order{' '}
            <span className="font-mono font-semibold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded text-xs">
              {order.orderNumber}
            </span>
            <span className="mx-1.5 text-slate-200">·</span>
            Created {formatDate(order.createdAt)}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button className="btn-secondary gap-2 text-sm">
            <Download className="w-3.5 h-3.5" /> PDF
          </button>
          {isClinic && (
            <button className="btn-secondary gap-2 text-sm">
              <RotateCcw className="w-3.5 h-3.5" /> Reorder
            </button>
          )}
          {isClinic && (order.status === 'DRAFT' || order.status === 'SUBMITTED') && (
            <Link href={`/orders/${id}/edit`} className="btn-secondary gap-2 text-sm">
              <Edit className="w-3.5 h-3.5" /> Edit
            </Link>
          )}
          {isClinic && (
            <button className="btn-primary gap-2 text-sm">
              <RefreshCw className="w-3.5 h-3.5" /> Request Update
            </button>
          )}
          {isVendor && vendorActions.map((action) => (
            <button
              key={action.next}
              onClick={() => updateStatus.mutate({ status: action.next })}
              disabled={updateStatus.isPending}
              className={action.style}
            >
              {action.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Status tracker ── */}
      {!isCancelled && (
        <div className="card p-5 mb-6">
          <div className="flex items-center overflow-x-auto scrollbar-none gap-0">
            {STATUS_STAGES.map((stage, idx) => {
              const done    = idx < statusIdx;
              const current = idx === statusIdx;
              const isLast  = idx === STATUS_STAGES.length - 1;
              const StageIcon = stage.icon;

              return (
                <div key={stage.status} className={cn('flex items-center', !isLast && 'flex-1 min-w-0')}>
                  <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
                    <div className={cn(
                      'w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all duration-300',
                      done    ? 'bg-brand-600 border-brand-600 shadow-[0_0_0_4px_rgba(37,99,235,0.1)]' : '',
                      current ? 'bg-white border-brand-500 shadow-[0_0_0_4px_rgba(37,99,235,0.12)]' : '',
                      !done && !current ? 'bg-white border-slate-200' : '',
                    )}>
                      {done ? (
                        <CheckCircle2 className="w-4 h-4 text-white" />
                      ) : (
                        <StageIcon className={cn('w-4 h-4', current ? 'text-brand-600' : 'text-slate-300')} />
                      )}
                    </div>
                    <span className={cn(
                      'text-[10px] font-semibold whitespace-nowrap',
                      current ? 'text-brand-600' : done ? 'text-slate-500' : 'text-slate-300',
                    )}>
                      {stage.label}
                    </span>
                  </div>
                  {!isLast && (
                    <div className={cn(
                      'h-0.5 flex-1 mx-2 mb-5 rounded-full transition-all duration-500',
                    )} style={{ backgroundColor: idx < statusIdx ? '#3b82f6' : '#e2e8f0' }} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Cancelled/On Hold banner ── */}
      {isCancelled && (
        <div className={cn(
          'flex items-center gap-3 p-4 rounded-xl border mb-6',
          order.status === 'CANCELLED' ? 'bg-red-50 border-red-200' : 'bg-amber-50 border-amber-200',
        )}>
          <AlertCircle className={cn('w-5 h-5 flex-shrink-0', order.status === 'CANCELLED' ? 'text-red-500' : 'text-amber-500')} />
          <div>
            <p className={cn('text-sm font-semibold', order.status === 'CANCELLED' ? 'text-red-800' : 'text-amber-800')}>
              Order {order.status === 'CANCELLED' ? 'Cancelled' : 'On Hold'}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              {order.status === 'CANCELLED'
                ? 'This order has been cancelled and cannot be modified.'
                : 'This order is on hold pending additional information.'}
            </p>
          </div>
        </div>
      )}

      {/* ── Main layout ── */}
      <div className="flex gap-5 items-start">

        {/* ── Left: tabbed content ── */}
        <div className="flex-1 min-w-0 space-y-4">

          {/* Tab bar */}
          <div className="tab-list overflow-x-auto scrollbar-none">
            {(['overview', 'clinical', 'timeline', 'documents', 'notes'] as Tab[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn('tab-trigger', activeTab === tab && 'active')}
              >
                {tab === 'overview'  && <span className="flex items-center gap-1.5"><Package className="w-3.5 h-3.5" />Summary</span>}
                {tab === 'clinical'  && <span className="flex items-center gap-1.5"><Stethoscope className="w-3.5 h-3.5" />Clinical</span>}
                {tab === 'timeline'  && <span className="flex items-center gap-1.5"><Activity className="w-3.5 h-3.5" />Activity</span>}
                {tab === 'documents' && <span className="flex items-center gap-1.5"><FileText className="w-3.5 h-3.5" />Files{documents.length > 0 && ` (${documents.length})`}</span>}
                {tab === 'notes'     && <span className="flex items-center gap-1.5"><MessageSquare className="w-3.5 h-3.5" />Notes</span>}
              </button>
            ))}
          </div>

          {/* ── Overview ── */}
          {activeTab === 'overview' && (
            <div className="space-y-4 animate-fade-in">
              {/* Order summary */}
              <div className="card p-5">
                <SectionHeader icon={Package} title="Order Summary" />
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-8">
                  <InfoRow label="Equipment Type"    value={order.equipmentType} />
                  <InfoRow label="Quantity"          value={String(order.quantity || 1)} />
                  <InfoRow label="Description"       value={order.equipmentDescription} />
                  <InfoRow label="Urgency"           value={order.urgency || 'Routine'} />
                  {order.hcpcsCodes?.length > 0 && (
                    <InfoRow label="HCPCS Codes" value={order.hcpcsCodes.join(', ')} />
                  )}
                  {order.estimatedCost !== undefined && (
                    <InfoRow label="Est. Cost" value={`$${Number(order.estimatedCost).toFixed(2)}`} />
                  )}
                </div>
              </div>

              {/* Shipping */}
              <div className="card p-5">
                <SectionHeader icon={Truck} title="Shipping Status" />
                <div className="mt-4">
                  {order.trackingNumber ? (
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 p-3.5 bg-blue-50 rounded-xl border border-blue-100">
                        <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                          <Truck className="w-5 h-5 text-blue-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-900">{order.carrierName || 'Carrier'}</p>
                          <p className="text-xs font-mono text-slate-500 mt-0.5 truncate">{order.trackingNumber}</p>
                        </div>
                        <a
                          href={`https://www.fedex.com/fedextrack/?tracknumbers=${order.trackingNumber}`}
                          target="_blank" rel="noopener noreferrer"
                          className="btn-secondary btn-sm gap-1 text-xs flex-shrink-0"
                        >
                          Track <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                      {order.scheduledDelivery && <InfoRow label="Est. Delivery" value={formatDate(order.scheduledDelivery)} />}
                      {order.deliveredAt && <InfoRow label="Delivered On" value={formatDateTime(order.deliveredAt)} />}
                      {order.deliveryAddress && <InfoRow label="Ship To" value={order.deliveryAddress} />}
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 py-4">
                      <div className="w-9 h-9 bg-slate-50 rounded-xl flex items-center justify-center border border-slate-100">
                        <Clock className="w-4 h-4 text-slate-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-600">Shipment not yet created</p>
                        <p className="text-xs text-slate-400 mt-0.5">Tracking information will appear once the order is shipped</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Insurance (if available in overview) */}
              {insurance && (
                <div className="card p-5">
                  <SectionHeader icon={Shield} title="Insurance Summary" />
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-8">
                    <InfoRow label="Primary Payer"   value={insurance.primaryPayerName} />
                    <InfoRow label="Policy #"         value={insurance.primaryPolicyNumber} />
                    <InfoRow label="Member ID"        value={insurance.primaryMemberId} />
                    <InfoRow label="Status"           value={insurance.status} />
                    {insurance.priorAuthRequired && (
                      <InfoRow label="Prior Auth"    value={insurance.priorAuthNumber || 'Pending'} />
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── Clinical ── */}
          {activeTab === 'clinical' && (
            <div className="space-y-4 animate-fade-in">
              <div className="card p-5">
                <SectionHeader icon={Stethoscope} title="Clinical Information" />
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-8">
                  {(order as any).physicianName && <InfoRow label="Signing Physician" value={(order as any).physicianName} />}
                  {(order as any).physicianNpi  && <InfoRow label="Physician NPI"     value={(order as any).physicianNpi} />}
                  {(order as any).diagnosisCodes?.length > 0 && (
                    <InfoRow label="Diagnosis Codes" value={(order as any).diagnosisCodes.join(', ')} />
                  )}
                  <InfoRow label="Urgency" value={order.urgency || 'ROUTINE'} />
                </div>
                {(order as any).clinicalNotes && (
                  <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Clinical Notes</p>
                    <p className="text-sm text-slate-700 leading-relaxed">{(order as any).clinicalNotes}</p>
                  </div>
                )}
              </div>

              <div className="card p-5">
                <SectionHeader icon={Pill} title="Ordered Supplies" />
                <div className="mt-4">
                  {order.hcpcsCodes?.length > 0 ? (
                    <div className="space-y-2.5">
                      {order.hcpcsCodes.map((code, idx) => (
                        <div key={idx} className="flex items-center gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                          <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center border border-slate-200 flex-shrink-0">
                            <Package className="w-4 h-4 text-slate-500" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-slate-900">{order.equipmentType}</p>
                            <p className="text-xs text-slate-400 mt-0.5 truncate">{order.equipmentDescription}</p>
                          </div>
                          <span className="font-mono text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-md flex-shrink-0">{code}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Package className="w-5 h-5 text-blue-500" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{order.equipmentType || 'Equipment'}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{order.equipmentDescription}</p>
                        <p className="text-xs text-slate-400 mt-1">Qty: {order.quantity || 1}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ── Timeline ── */}
          {activeTab === 'timeline' && (
            <div className="card p-5 animate-fade-in">
              <SectionHeader icon={Activity} title="Order Activity" />
              <div className="mt-5">
                {timelineEvents.length === 0 ? (
                  <div className="py-12 text-center">
                    <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-3 border border-slate-100">
                      <Activity className="w-6 h-6 text-slate-300" />
                    </div>
                    <p className="text-sm font-medium text-slate-500">No activity recorded yet</p>
                    <p className="text-xs text-slate-400 mt-1">Order events and status changes will appear here</p>
                  </div>
                ) : (
                  <Timeline events={timelineEvents} />
                )}
              </div>
            </div>
          )}

          {/* ── Documents ── */}
          {activeTab === 'documents' && (
            <div className="card animate-fade-in overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-50">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-slate-400" />
                  <h3 className="text-[13px] font-semibold text-slate-900">Uploaded Files</h3>
                  {documents.length > 0 && (
                    <span className="badge bg-slate-100 text-slate-600 text-[11px]">{documents.length}</span>
                  )}
                </div>
                {isClinic && (
                  <button className="btn-secondary btn-sm gap-1 text-xs">
                    <FileText className="w-3 h-3" /> Upload
                  </button>
                )}
              </div>
              {documents.length === 0 ? (
                <div className="py-14 text-center">
                  <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-3 border border-slate-100">
                    <FileText className="w-6 h-6 text-slate-300" />
                  </div>
                  <p className="text-sm font-semibold text-slate-700">No documents yet</p>
                  <p className="text-xs text-slate-400 mt-1">Documents attached to this order will appear here</p>
                </div>
              ) : (
                <div className="p-5 grid gap-2.5">
                  {documents.map((doc: any) => (
                    <DocCard
                      key={doc.id}
                      name={doc.originalName}
                      size={formatFileSize(doc.fileSize)}
                      type={doc.documentType}
                      url={doc.url || '#'}
                      onPreview={() => { setPdfUrl(doc.url || '#'); setPdfName(doc.originalName); setPdfOpen(true); }}
                      onDownload={() => window.open(doc.url, '_blank')}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── Notes ── */}
          {activeTab === 'notes' && (
            <div className="card animate-fade-in overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-50">
                <h3 className="text-[13px] font-semibold text-slate-900">Internal Notes</h3>
                <p className="text-xs text-slate-400 mt-0.5">Visible to clinic and admin users only</p>
              </div>
              <div className="p-5 space-y-4">
                {/* Existing notes from timeline */}
                {timelineEvents.filter(e => e.description).length > 0 && (
                  <div className="space-y-2.5 mb-4">
                    {timelineEvents.filter(e => e.description).map((e) => (
                      <div key={e.id} className="flex items-start gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                        <div className="w-7 h-7 bg-brand-50 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                          <MessageSquare className="w-3.5 h-3.5 text-brand-500" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-slate-800 leading-relaxed">{e.description}</p>
                          <p className="text-xs text-slate-400 mt-1">{timeAgo(e.timestamp)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <textarea
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  rows={4}
                  placeholder="Add a note about this order..."
                  className="input resize-none"
                />
                <div className="flex justify-end">
                  <button
                    onClick={() => {
                      if (noteText.trim()) {
                        updateStatus.mutate({ status: order.status, notes: noteText });
                        setNoteText('');
                      }
                    }}
                    disabled={!noteText.trim() || updateStatus.isPending}
                    className="btn-primary gap-2"
                  >
                    <Send className="w-4 h-4" /> Add Note
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ── Right rail ── */}
        <div className="w-[268px] flex-shrink-0 space-y-3.5 sticky top-[76px]">

          {/* Patient card */}
          <div className="card p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 bg-blue-50 rounded-lg flex items-center justify-center">
                  <User className="w-3.5 h-3.5 text-blue-500" />
                </div>
                <span className="text-[13px] font-semibold text-slate-800">Patient</span>
              </div>
              {order.patient?.id && (
                <Link href={`/patients/${order.patient.id}`} className="text-[11px] font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-0.5 transition-colors">
                  Profile <ChevronRight className="w-3 h-3" />
                </Link>
              )}
            </div>

            <div className="flex items-center gap-2.5 mb-3 pb-3 border-b border-slate-50">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                {order.patient?.firstName?.[0]}{order.patient?.lastName?.[0]}
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">{order.patient?.firstName} {order.patient?.lastName}</p>
                {order.patient?.mrn && <p className="text-[11px] text-slate-400 font-mono">MRN {order.patient.mrn}</p>}
              </div>
            </div>

            {(order.patient as any)?.dateOfBirth && (
              <InfoRow label="Date of Birth" value={formatDate((order.patient as any).dateOfBirth, 'MM/dd/yyyy')} />
            )}
            {(order.patient as any)?.phone && (
              <InfoRow label="Phone" value={(order.patient as any).phone} />
            )}
          </div>

          {/* Insurance card */}
          <div className="card p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 bg-indigo-50 rounded-lg flex items-center justify-center">
                <Shield className="w-3.5 h-3.5 text-indigo-500" />
              </div>
              <span className="text-[13px] font-semibold text-slate-800">Insurance</span>
              {insurance?.status && (
                <span className={cn(
                  'ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full',
                  insurance.status === 'APPROVED' ? 'bg-green-100 text-green-700' :
                  insurance.status === 'DENIED'   ? 'bg-red-100 text-red-700' :
                  insurance.status === 'PENDING'  ? 'bg-amber-100 text-amber-700' :
                  'bg-slate-100 text-slate-600',
                )}>
                  {insurance.status}
                </span>
              )}
            </div>
            {insurance ? (
              <>
                <InfoRow label="Payer"     value={insurance.primaryPayerName} />
                <InfoRow label="Policy #"  value={insurance.primaryPolicyNumber} />
                <InfoRow label="Member ID" value={insurance.primaryMemberId} />
                {insurance.priorAuthRequired && (
                  <InfoRow label="Prior Auth" value={insurance.priorAuthNumber || 'Pending'} />
                )}
              </>
            ) : (
              <div className="py-2">
                <p className="text-xs text-slate-400">No insurance record attached</p>
                {isClinic && (
                  <button className="text-xs text-brand-600 hover:text-brand-700 font-medium mt-1.5 flex items-center gap-1">
                    <Shield className="w-3 h-3" /> Add insurance info
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Clinic card */}
          <div className="card p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 bg-slate-50 rounded-lg flex items-center justify-center">
                <Building2 className="w-3.5 h-3.5 text-slate-400" />
              </div>
              <span className="text-[13px] font-semibold text-slate-800">Clinic</span>
            </div>
            <InfoRow label="Name" value={order.clinic?.name || '—'} />
            {order.clinic?.npi && <InfoRow label="NPI" value={order.clinic.npi} />}
          </div>

          {/* Vendor card */}
          {order.vendor && (
            <div className="card p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 bg-purple-50 rounded-lg flex items-center justify-center">
                  <Truck className="w-3.5 h-3.5 text-purple-500" />
                </div>
                <span className="text-[13px] font-semibold text-slate-800">Vendor</span>
              </div>
              <InfoRow label="Name" value={order.vendor.name} />
            </div>
          )}

          {/* Financial summary */}
          {(order.estimatedCost || order.insuranceCovered || order.patientResponsibility) && (
            <div className="card p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 bg-green-50 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-3.5 h-3.5 text-green-500" />
                </div>
                <span className="text-[13px] font-semibold text-slate-800">Financial</span>
              </div>
              {order.estimatedCost !== undefined && (
                <InfoRow label="Est. Cost" value={`$${Number(order.estimatedCost).toFixed(2)}`} />
              )}
              {order.insuranceCovered !== undefined && (
                <InfoRow label="Insurance" value={`$${Number(order.insuranceCovered).toFixed(2)}`} />
              )}
              {order.patientResponsibility !== undefined && (
                <InfoRow label="Patient Resp." value={`$${Number(order.patientResponsibility).toFixed(2)}`} />
              )}
            </div>
          )}

          {/* Quick actions */}
          <div className="card p-4">
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2.5">Quick Actions</p>
            <div className="space-y-0.5">
              <RailAction href="/messages" icon={MessageSquare} label="Send Message" />
              <RailAction href="/documents" icon={FileText} label="Upload Document" />
              <button
                onClick={() => setActiveTab('timeline')}
                className="flex items-center gap-2.5 w-full px-2.5 py-2 text-[13px] text-slate-600 rounded-lg hover:bg-slate-50 transition-colors text-left"
              >
                <Clipboard className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                View Timeline
              </button>
            </div>
          </div>

          {/* Metadata */}
          <div className="card p-4">
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5" /> Order Info
            </p>
            <InfoRow label="Created"  value={formatDate(order.createdAt)} />
            <InfoRow label="Updated"  value={timeAgo(order.updatedAt)} />
            <InfoRow label="Order #"  value={order.orderNumber} />
            {(order as any).invoice && <InfoRow label="Invoice #" value={(order as any).invoice.invoiceNumber} />}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────
function SectionHeader({ icon: Icon, title }: { icon: typeof Activity; title: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="w-7 h-7 bg-slate-50 rounded-lg flex items-center justify-center border border-slate-100">
        <Icon className="w-3.5 h-3.5 text-slate-400" />
      </div>
      <h3 className="text-[13px] font-semibold text-slate-700">{title}</h3>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex items-start justify-between py-2.5 border-b border-slate-50 last:border-0 gap-4">
      <span className="text-xs font-medium text-slate-400 flex-shrink-0">{label}</span>
      <span className="text-sm text-slate-900 font-medium text-right truncate">{value || '—'}</span>
    </div>
  );
}

function RailAction({ href, icon: Icon, label }: { href: string; icon: typeof Activity; label: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2.5 px-2.5 py-2 text-[13px] text-slate-600 rounded-lg hover:bg-slate-50 transition-colors"
    >
      <Icon className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
      {label}
    </Link>
  );
}

function OrderDetailSkeleton() {
  return (
    <div className="max-w-7xl space-y-6 animate-fade-in">
      <div className="space-y-2">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-7 w-64" />
        <Skeleton className="h-4 w-40" />
      </div>
      <Skeleton className="h-24 rounded-xl" />
      <div className="flex gap-5">
        <div className="flex-1 space-y-4">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-44 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
        </div>
        <div className="w-[268px] space-y-3.5">
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-20 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

function getStatusBg(status: string): string {
  const m: Record<string, string> = {
    DELIVERED: 'bg-green-100', INSURANCE_APPROVED: 'bg-green-100', SHIPPED: 'bg-blue-100',
    PROCESSING: 'bg-indigo-100', SUBMITTED: 'bg-brand-100', PENDING_INSURANCE: 'bg-amber-100',
    INSURANCE_DENIED: 'bg-red-100', CANCELLED: 'bg-slate-100', ON_HOLD: 'bg-orange-100',
  };
  return m[status] || 'bg-slate-100';
}

function getStatusIconColor(status: string): string {
  const m: Record<string, string> = {
    DELIVERED: 'text-green-600', INSURANCE_APPROVED: 'text-green-600', SHIPPED: 'text-blue-600',
    PROCESSING: 'text-indigo-600', SUBMITTED: 'text-brand-600', PENDING_INSURANCE: 'text-amber-600',
    INSURANCE_DENIED: 'text-red-600', CANCELLED: 'text-slate-500', ON_HOLD: 'text-orange-600',
  };
  return m[status] || 'text-slate-500';
}
