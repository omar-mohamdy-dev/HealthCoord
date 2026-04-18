'use client';

import { useEffect } from 'react';
import { X, Download, ExternalLink, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PdfModalProps {
  isOpen: boolean;
  onClose: () => void;
  url: string;
  fileName?: string;
  downloadUrl?: string;
}

export function PdfModal({ isOpen, onClose, url, fileName, downloadUrl }: PdfModalProps) {
  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  // Lock body scroll
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative z-10 flex flex-col w-[90vw] h-[90vh] max-w-5xl bg-white rounded-2xl shadow-float overflow-hidden animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-white flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-red-50 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-red-500" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900 truncate max-w-xs">
                {fileName ?? 'Document Preview'}
              </p>
              <p className="text-xs text-slate-500">PDF Preview</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {(downloadUrl || url) && (
              <a
                href={downloadUrl ?? url}
                download={fileName}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary btn-sm gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </a>
            )}
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost btn-sm"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button onClick={onClose} className="btn-icon">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* PDF Frame */}
        <div className="flex-1 overflow-hidden bg-slate-100">
          <iframe
            src={`${url}#toolbar=0`}
            title={fileName ?? 'PDF Preview'}
            className="w-full h-full"
            loading="lazy"
          />
        </div>
      </div>
    </div>
  );
}

/* ── Document card that opens the PDF modal ── */
interface DocCardProps {
  name: string;
  size?: string;
  type?: string;
  url: string;
  onPreview?: () => void;
  onDownload?: () => void;
  className?: string;
}

export function DocCard({ name, size, type, url, onPreview, onDownload, className }: DocCardProps) {
  return (
    <div className={cn(
      'flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-colors group',
      className
    )}>
      <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center flex-shrink-0">
        <FileText className="w-5 h-5 text-red-500" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-900 truncate">{name}</p>
        <p className="text-xs text-slate-500 mt-0.5">
          {[type, size].filter(Boolean).join(' · ')}
        </p>
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {onPreview && (
          <button onClick={onPreview} className="btn-ghost btn-sm text-xs gap-1">
            <ExternalLink className="w-3.5 h-3.5" />
            Preview
          </button>
        )}
        {onDownload && (
          <button onClick={onDownload} className="btn-ghost btn-sm">
            <Download className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
