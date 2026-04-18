'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import {
  Plus, Search, Users, ChevronLeft, ChevronRight,
  X, UserCircle2, Activity,
} from 'lucide-react';
import { patientsApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { useAuthStore } from '@/store/auth-store';
import { getInitials } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { SkeletonTable } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import type { Patient } from '@/types';

export default function PatientsPage() {
  const user = useAuthStore((s) => s.user);
  const [page, setPage]     = useState(1);
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['patients', { page, search }],
    queryFn: () => patientsApi.list({ page, limit: 20, search: search || undefined }),
  });

  const patients: Patient[] = data?.data?.data || [];
  const meta = data?.data?.meta || { total: 0, totalPages: 1, page: 1 };

  return (
    <div className="space-y-5 max-w-6xl animate-fade-in">

      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">Patients</h1>
          <p className="text-sm text-slate-400 mt-1">
            {meta.total > 0 ? `${meta.total} patient${meta.total !== 1 ? 's' : ''} in your network` : 'Manage your patient roster'}
          </p>
        </div>
        {(user?.role === 'ADMIN' || user?.role === 'CLINIC_USER') && (
          <Link href="/patients/new" className="btn-primary">
            <Plus className="w-4 h-4" /> New Patient
          </Link>
        )}
      </div>

      {/* ── Search bar ── */}
      <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 max-w-sm hover:border-slate-300 focus-within:ring-2 focus-within:ring-brand-500 focus-within:border-transparent transition-all shadow-xs">
        <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
        <input
          type="text"
          placeholder="Search by name, MRN, or email..."
          className="bg-transparent text-sm outline-none flex-1 text-slate-700 placeholder:text-slate-400"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
        {search && (
          <button onClick={() => setSearch('')} className="text-slate-400 hover:text-slate-600">
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* ── Table ── */}
      {isLoading ? (
        <SkeletonTable rows={8} columns={6} />
      ) : patients.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Users}
            title={search ? 'No patients found' : 'No patients yet'}
            description={search ? 'Try adjusting your search.' : 'Add your first patient to get started.'}
          />
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th className="hidden md:table-cell">MRN</th>
                  <th className="hidden md:table-cell">Date of Birth</th>
                  <th>Clinic</th>
                  <th>Orders</th>
                  <th className="hidden lg:table-cell">Status</th>
                </tr>
              </thead>
              <tbody>
                {patients.map((patient) => {
                  const initials = getInitials(patient.firstName, patient.lastName);
                  return (
                    <tr key={patient.id} className="group">
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 text-xs font-bold flex-shrink-0">
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <Link
                              href={`/patients/${patient.id}`}
                              className="text-sm font-semibold text-slate-900 hover:text-brand-600 transition-colors truncate block"
                            >
                              {patient.firstName} {patient.lastName}
                            </Link>
                            {patient.email && (
                              <p className="text-xs text-slate-400 truncate">{patient.email}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="hidden md:table-cell">
                        <span className="text-xs font-mono text-slate-600 bg-slate-50 border border-slate-100 px-1.5 py-0.5 rounded">
                          {patient.mrn || '—'}
                        </span>
                      </td>
                      <td className="hidden md:table-cell text-sm text-slate-600">
                        {formatDate(patient.dateOfBirth)}
                      </td>
                      <td className="text-sm text-slate-600">
                        {patient.clinic?.name}
                      </td>
                      <td>
                        <div className="flex items-center gap-1.5">
                          <Activity className="w-3.5 h-3.5 text-slate-400" />
                          <span className="text-sm font-semibold text-slate-900">
                            {patient._count?.orders || 0}
                          </span>
                        </div>
                      </td>
                      <td className="hidden lg:table-cell">
                        <span className={cn(
                          'badge text-xs font-medium border',
                          patient.isActive
                            ? 'bg-green-50 text-green-700 border-green-200'
                            : 'bg-slate-100 text-slate-500 border-slate-200',
                        )}>
                          {patient.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {meta.totalPages > 1 && (
            <div className="flex items-center justify-between px-5 py-3 border-t border-slate-50 bg-slate-50/50">
              <span className="text-xs text-slate-500">
                Page <span className="font-medium text-slate-700">{meta.page}</span> of{' '}
                <span className="font-medium text-slate-700">{meta.totalPages}</span>
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="p-1.5 rounded-lg border border-slate-200 hover:bg-white hover:border-slate-300 disabled:opacity-40 disabled:pointer-events-none transition-colors"
                >
                  <ChevronLeft className="w-4 h-4 text-slate-600" />
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                  disabled={page >= meta.totalPages}
                  className="p-1.5 rounded-lg border border-slate-200 hover:bg-white hover:border-slate-300 disabled:opacity-40 disabled:pointer-events-none transition-colors"
                >
                  <ChevronRight className="w-4 h-4 text-slate-600" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
