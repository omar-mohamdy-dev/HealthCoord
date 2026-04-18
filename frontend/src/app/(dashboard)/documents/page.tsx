'use client';

import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useDropzone } from 'react-dropzone';
import {
  FileText, Upload, Download, Trash2, Eye, Search, SlidersHorizontal,
  File, FileImage, FileScan, Lock, CheckCircle2, X, Clock,
  Shield, Loader2,
} from 'lucide-react';
import { toast } from 'sonner';
import { documentsApi } from '@/lib/api';
import { formatDate, formatFileSize } from '@/lib/utils';
import { cn } from '@/lib/utils';
import type { Document } from '@/types';
import { SkeletonTable } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';

const DOC_TYPES = [
  { val: 'PRESCRIPTION',          label: 'Prescription',           color: 'bg-blue-50 text-blue-700 border-blue-200'     },
  { val: 'INSURANCE_CARD',        label: 'Insurance Card',         color: 'bg-green-50 text-green-700 border-green-200'   },
  { val: 'PRIOR_AUTH',            label: 'Prior Authorization',    color: 'bg-purple-50 text-purple-700 border-purple-200'},
  { val: 'DELIVERY_CONFIRMATION', label: 'Delivery Confirmation',  color: 'bg-teal-50 text-teal-700 border-teal-200'     },
  { val: 'INVOICE',               label: 'Invoice',                color: 'bg-orange-50 text-orange-700 border-orange-200'},
  { val: 'LAB_RESULT',            label: 'Lab Result',             color: 'bg-rose-50 text-rose-700 border-rose-200'     },
  { val: 'CLINICAL_NOTE',         label: 'Clinical Note',          color: 'bg-indigo-50 text-indigo-700 border-indigo-200'},
  { val: 'OTHER',                 label: 'Other',                  color: 'bg-slate-100 text-slate-600 border-slate-200' },
];

function docTypeStyle(type: string) {
  return DOC_TYPES.find(d => d.val === type)?.color || 'bg-slate-100 text-slate-600 border-slate-200';
}

function docTypeLabel(type: string) {
  return DOC_TYPES.find(d => d.val === type)?.label || type.replace(/_/g, ' ');
}

function getFileIcon(fileName: string) {
  const ext = fileName.split('.').pop()?.toLowerCase();
  if (['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext || '')) return FileImage;
  if (['pdf'].includes(ext || '')) return FileScan;
  return File;
}

export default function DocumentsPage() {
  const qc = useQueryClient();
  const [filter,    setFilter]   = useState('');
  const [search,    setSearch]   = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadPct, setUploadPct] = useState(0);

  const { data, isLoading } = useQuery({
    queryKey: ['documents', filter],
    queryFn: () => documentsApi.list({ documentType: filter || undefined, limit: 50 }),
  });

  const documents: Document[] = (data?.data?.data || []).filter((doc: Document) =>
    !search || doc.originalName.toLowerCase().includes(search.toLowerCase())
  );

  const deleteMutation = useMutation({
    mutationFn: (id: string) => documentsApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['documents'] });
      toast.success('Document deleted');
    },
    onError: () => toast.error('Failed to delete document'),
  });

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (!acceptedFiles.length) return;
    setUploading(true);
    setUploadPct(0);

    for (let i = 0; i < acceptedFiles.length; i++) {
      const file = acceptedFiles[i];
      const formData = new FormData();
      formData.append('file', file);
      formData.append('documentType', 'OTHER');
      formData.append('title', file.name);
      try {
        await documentsApi.upload(formData);
        toast.success(`${file.name} uploaded`);
      } catch {
        toast.error(`Failed to upload ${file.name}`);
      }
      setUploadPct(Math.round(((i + 1) / acceptedFiles.length) * 100));
    }

    setUploading(false);
    setUploadPct(0);
    qc.invalidateQueries({ queryKey: ['documents'] });
  }, [qc]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/*': ['.jpg', '.jpeg', '.png', '.webp'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxSize: 50 * 1024 * 1024,
    disabled: uploading,
  });

  const handleDownload = async (id: string, name: string) => {
    try {
      const resp = await documentsApi.getDownloadUrl(id);
      const { url } = resp.data;
      const a = document.createElement('a');
      a.href = url; a.download = name; a.click();
    } catch {
      toast.error('Failed to get download link');
    }
  };

  const allCount = data?.data?.data?.length || 0;

  return (
    <div className="space-y-5 max-w-6xl animate-fade-in">

      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">Documents</h1>
          <p className="text-sm text-slate-400 mt-1">Secure, encrypted document storage for all orders and patients</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-400 bg-green-50 border border-green-100 px-3 py-1.5 rounded-lg">
          <Lock className="w-3 h-3 text-green-500" />
          <span className="font-medium text-green-700">AES-256 Encrypted</span>
        </div>
      </div>

      {/* ── Upload zone ── */}
      <div
        {...getRootProps()}
        className={cn(
          'relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200 overflow-hidden',
          isDragActive
            ? 'border-brand-400 bg-brand-50/60 scale-[1.01]'
            : 'border-slate-200 hover:border-brand-300 hover:bg-slate-50/60',
          uploading && 'pointer-events-none',
        )}
      >
        <input {...getInputProps()} />

        {uploading ? (
          <div className="space-y-3">
            <Loader2 className="w-8 h-8 mx-auto text-brand-500 animate-spin" />
            <p className="text-sm font-semibold text-slate-700">Uploading...</p>
            <div className="w-48 mx-auto h-1.5 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-brand-500 rounded-full transition-all duration-300"
                style={{ width: `${uploadPct}%` }}
              />
            </div>
            <p className="text-xs text-slate-400">{uploadPct}% complete</p>
          </div>
        ) : isDragActive ? (
          <div className="space-y-2">
            <div className="w-12 h-12 bg-brand-100 rounded-2xl flex items-center justify-center mx-auto">
              <Upload className="w-6 h-6 text-brand-600" />
            </div>
            <p className="text-sm font-semibold text-brand-700">Drop files here</p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto border border-slate-200">
              <Upload className="w-6 h-6 text-slate-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-700">Drag & drop files, or click to browse</p>
              <p className="text-xs text-slate-400 mt-1">PDF, Word, JPG, PNG · Up to 50MB per file</p>
            </div>
            <div className="flex items-center justify-center gap-4 text-xs text-slate-400">
              <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-green-500" />HIPAA-aligned storage</span>
              <span className="flex items-center gap-1"><Shield className="w-3 h-3 text-green-500" />End-to-end encrypted</span>
            </div>
          </div>
        )}
      </div>

      {/* ── Filters ── */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* Search */}
        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2 flex-1 max-w-sm hover:border-slate-300 focus-within:ring-2 focus-within:ring-brand-500 focus-within:border-transparent transition-all">
          <Search className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
          <input
            type="text"
            placeholder="Search documents..."
            className="bg-transparent text-sm outline-none flex-1 text-slate-700 placeholder:text-slate-400"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button onClick={() => setSearch('')} className="text-slate-400 hover:text-slate-600">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Type filter */}
        <select
          className="input text-sm w-auto py-2 min-w-40"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">All Types</option>
          {DOC_TYPES.map((t) => <option key={t.val} value={t.val}>{t.label}</option>)}
        </select>

        <div className="ml-auto text-xs text-slate-400 font-medium">
          {allCount} document{allCount !== 1 ? 's' : ''}
        </div>
      </div>

      {/* ── Type filter pills ── */}
      <div className="flex items-center gap-2 flex-wrap -mt-2">
        <button
          onClick={() => setFilter('')}
          className={cn(
            'px-3 py-1 rounded-full text-xs font-medium border transition-colors',
            !filter
              ? 'bg-brand-600 text-white border-brand-600'
              : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300',
          )}
        >
          All
        </button>
        {DOC_TYPES.slice(0, 5).map((t) => (
          <button
            key={t.val}
            onClick={() => setFilter(filter === t.val ? '' : t.val)}
            className={cn(
              'px-3 py-1 rounded-full text-xs font-medium border transition-colors',
              filter === t.val
                ? 'bg-brand-600 text-white border-brand-600'
                : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Table ── */}
      {isLoading ? (
        <SkeletonTable rows={5} columns={5} />
      ) : documents.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={FileText}
            title="No documents found"
            description={filter || search ? 'Try adjusting your filters.' : 'Upload your first document using the area above.'}
          />
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>File</th>
                  <th>Type</th>
                  <th className="hidden md:table-cell">Size</th>
                  <th className="hidden lg:table-cell">Uploaded</th>
                  <th className="hidden md:table-cell">Encryption</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((doc) => {
                  const DocIcon = getFileIcon(doc.originalName);
                  return (
                    <tr key={doc.id} className="group">
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-brand-50 group-hover:border-brand-100 transition-colors">
                            <DocIcon className="w-4 h-4 text-slate-400 group-hover:text-brand-500 transition-colors" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900 truncate max-w-[200px]">{doc.originalName}</p>
                            {doc.title && doc.title !== doc.originalName && (
                              <p className="text-xs text-slate-400 truncate max-w-[200px]">{doc.title}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={cn('badge border text-xs', docTypeStyle(doc.documentType))}>
                          {docTypeLabel(doc.documentType)}
                        </span>
                      </td>
                      <td className="hidden md:table-cell text-xs text-slate-500 tabular-nums">
                        {formatFileSize(doc.fileSize)}
                      </td>
                      <td className="hidden lg:table-cell">
                        <div>
                          <p className="text-xs text-slate-600">{formatDate(doc.createdAt)}</p>
                          {doc.uploadedBy && (
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              by {doc.uploadedBy.firstName} {doc.uploadedBy.lastName}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="hidden md:table-cell">
                        <span className="flex items-center gap-1.5 text-xs text-green-600">
                          <Lock className="w-3 h-3" />
                          {doc.isEncrypted ? 'Encrypted' : 'Standard'}
                        </span>
                      </td>
                      <td className="text-right">
                        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => handleDownload(doc.id, doc.originalName)}
                            className="p-1.5 rounded-lg hover:bg-brand-50 text-slate-400 hover:text-brand-600 transition-colors"
                            title="Download"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Delete "${doc.originalName}"? This cannot be undone.`))
                                deleteMutation.mutate(doc.id);
                            }}
                            className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Footer */}
          <div className="px-5 py-3 border-t border-slate-50 bg-slate-50/50 flex items-center justify-between">
            <span className="text-xs text-slate-400">
              Showing <span className="font-medium text-slate-600">{documents.length}</span> of <span className="font-medium text-slate-600">{allCount}</span> documents
            </span>
            <span className="flex items-center gap-1.5 text-xs text-slate-400">
              <Shield className="w-3 h-3" />
              All files stored with AES-256 encryption
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
