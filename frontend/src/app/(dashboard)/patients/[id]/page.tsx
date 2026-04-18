'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft, User, Phone, Mail, MapPin, Calendar,
  ClipboardList, Shield, AlertTriangle, Activity,
  ChevronRight, Plus, Building2, Hash,
} from 'lucide-react';
import Link from 'next/link';
import { patientsApi } from '@/lib/api';
import { formatDate, timeAgo, getInitials } from '@/lib/utils';
import { StatusBadge } from '@/components/ui/status-badge';
import { cn } from '@/lib/utils';

function InfoRow({ label, value, icon: Icon }: { label: string; value?: string | null; icon?: React.ElementType }) {
  if (!value) return null;
  return (
    <div>
      <dt className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-0.5">{label}</dt>
      <dd className="text-sm text-slate-800 flex items-center gap-1.5">
        {Icon && <Icon className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />}
        {value}
      </dd>
    </div>
  );
}

export default function PatientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const { data, isLoading } = useQuery({
    queryKey: ['patient', id],
    queryFn: () => patientsApi.getById(id),
  });

  const patient = data?.data;

  if (isLoading) {
    return (
      <div className="max-w-5xl animate-fade-in space-y-5">
        <div className="h-6 bg-slate-100 rounded w-32 animate-pulse" />
        <div className="card h-40 animate-pulse" />
        <div className="grid md:grid-cols-3 gap-5">
          <div className="card h-64 animate-pulse" />
          <div className="md:col-span-2 space-y-5">
            <div className="card h-48 animate-pulse" />
            <div className="card h-32 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="text-center py-20 max-w-5xl">
        <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-8 h-8 text-red-400" />
        </div>
        <p className="text-slate-700 font-semibold text-lg">Patient not found</p>
        <p className="text-slate-400 text-sm mt-1">This patient may have been removed or you don't have access.</p>
        <button onClick={() => router.back()} className="btn-secondary mt-5">Go back</button>
      </div>
    );
  }

  const initials = getInitials(patient.firstName, patient.lastName);
  const fullAddress = [patient.address, patient.city, patient.state, patient.zipCode].filter(Boolean).join(', ');

  return (
    <div className="max-w-5xl space-y-5 animate-fade-in">

      {/* ── Back nav ── */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to patients
      </button>

      {/* ── Patient hero card ── */}
      <div className="card p-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-brand-100 flex items-center justify-center text-brand-700 text-xl font-bold flex-shrink-0">
              {initials}
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">
                {patient.firstName} {patient.lastName}
              </h1>
              <div className="flex items-center gap-2.5 mt-1.5 flex-wrap">
                {patient.mrn && (
                  <span className="flex items-center gap-1 text-xs font-mono text-slate-500 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-md">
                    <Hash className="w-3 h-3" /> {patient.mrn}
                  </span>
                )}
                <span className={cn(
                  'badge text-xs font-medium border',
                  patient.isActive
                    ? 'bg-green-50 text-green-700 border-green-200'
                    : 'bg-slate-100 text-slate-500 border-slate-200',
                )}>
                  {patient.isActive ? 'Active' : 'Inactive'}
                </span>
                <span className="text-xs text-slate-400">
                  {patient._count?.orders || 0} order{(patient._count?.orders || 0) !== 1 ? 's' : ''}
                </span>
              </div>
            </div>
          </div>
          <Link href={`/orders/new?patientId=${patient.id}`} className="btn-primary text-sm flex-shrink-0">
            <Plus className="w-4 h-4" /> New Order
          </Link>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-5">

        {/* ── Left column: demographics ── */}
        <div className="space-y-5">
          <div className="card p-5">
            <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-4 flex items-center gap-2">
              <User className="w-3.5 h-3.5" /> Demographics
            </h2>
            <dl className="space-y-4">
              <InfoRow label="Date of Birth" value={formatDate(patient.dateOfBirth)} icon={Calendar} />
              <InfoRow label="Gender" value={patient.gender} />
              <InfoRow label="Phone" value={patient.phone} icon={Phone} />
              <InfoRow label="Email" value={patient.email} icon={Mail} />
              {fullAddress && (
                <div>
                  <dt className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-0.5">Address</dt>
                  <dd className="text-sm text-slate-800 flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 mt-0.5" />
                    {fullAddress}
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-0.5">Clinic</dt>
                <dd className="text-sm text-slate-800 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  {patient.clinic?.name}
                </dd>
              </div>
            </dl>
          </div>

          {/* Stats */}
          <div className="card p-5">
            <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-4 flex items-center gap-2">
              <Activity className="w-3.5 h-3.5" /> Summary
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-50 rounded-xl p-3 text-center">
                <p className="text-2xl font-bold text-slate-900">{patient._count?.orders || 0}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Orders</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 text-center">
                <p className="text-2xl font-bold text-slate-900">{patient._count?.insuranceRecords || 0}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Insurance</p>
              </div>
            </div>
          </div>
        </div>

        {/* ── Right column: orders + insurance ── */}
        <div className="md:col-span-2 space-y-5">

          {/* Orders */}
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
              <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-slate-400" /> Orders
              </h2>
              <Link href={`/orders?patientId=${patient.id}`} className="text-xs text-brand-600 hover:text-brand-700 font-medium flex items-center gap-0.5">
                View all <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
            <div>
              {!patient.orders || patient.orders.length === 0 ? (
                <div className="py-10 text-center">
                  <ClipboardList className="w-7 h-7 mx-auto mb-2 text-slate-200" />
                  <p className="text-sm text-slate-500 font-medium">No orders yet</p>
                  <p className="text-xs text-slate-400 mt-0.5">Create the first order for this patient</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-50">
                  {patient.orders.map((order: any) => (
                    <Link
                      key={order.id}
                      href={`/orders/${order.id}`}
                      className="flex items-center justify-between px-5 py-3.5 hover:bg-slate-50/70 transition-colors group"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-brand-600 group-hover:text-brand-700 font-mono">
                          {order.orderNumber}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5 truncate">{order.equipmentType}</p>
                      </div>
                      <div className="flex items-center gap-2.5 flex-shrink-0">
                        <StatusBadge status={order.status} />
                        <span className="text-[11px] text-slate-400">{timeAgo(order.createdAt)}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-400" />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Insurance */}
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
              <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                <Shield className="w-4 h-4 text-slate-400" /> Insurance Records
              </h2>
            </div>
            <div>
              {!patient.insuranceRecords || patient.insuranceRecords.length === 0 ? (
                <div className="py-10 text-center">
                  <Shield className="w-7 h-7 mx-auto mb-2 text-slate-200" />
                  <p className="text-sm text-slate-500 font-medium">No insurance records</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-50">
                  {patient.insuranceRecords.map((ins: any) => (
                    <div key={ins.id} className="px-5 py-3.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900">{ins.primaryPayerName}</p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Policy {ins.primaryPolicyNumber} · Member {ins.primaryMemberId}
                          </p>
                          {ins.priorAuthRequired && ins.priorAuthNumber && (
                            <p className="text-xs text-amber-600 mt-1">
                              Prior Auth: {ins.priorAuthNumber}
                            </p>
                          )}
                        </div>
                        <StatusBadge status={ins.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
