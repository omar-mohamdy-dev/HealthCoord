'use client';

import { useCallback, useState, useRef } from 'react';
import { Upload, X, FileText, File, Image, CheckCircle2 } from 'lucide-react';
import { cn, formatFileSize } from '@/lib/utils';

export interface UploadedFile {
  id: string;
  file: File;
  preview?: string;
  progress: number;
  error?: string;
  uploaded?: boolean;
}

interface FileUploadProps {
  accept?: string;
  maxSizeMB?: number;
  multiple?: boolean;
  onFilesChange?: (files: UploadedFile[]) => void;
  className?: string;
  label?: string;
  hint?: string;
}

const ICON_MAP: Record<string, React.ElementType> = {
  'application/pdf': FileText,
  'image/': Image,
};

function getFileIcon(mimeType: string): React.ElementType {
  for (const [key, Icon] of Object.entries(ICON_MAP)) {
    if (mimeType.startsWith(key)) return Icon;
  }
  return File;
}

export function FileUpload({
  accept = '.pdf,.jpg,.jpeg,.png,.doc,.docx',
  maxSizeMB = 25,
  multiple = true,
  onFilesChange,
  className,
  label = 'Upload files',
  hint,
}: FileUploadProps) {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((incoming: FileList | null) => {
    if (!incoming) return;
    const maxBytes = maxSizeMB * 1024 * 1024;
    const newFiles: UploadedFile[] = Array.from(incoming).map((file) => ({
      id: `${file.name}-${Date.now()}-${Math.random()}`,
      file,
      progress: 0,
      error: file.size > maxBytes ? `File exceeds ${maxSizeMB}MB limit` : undefined,
    }));

    setFiles((prev) => {
      const updated = multiple ? [...prev, ...newFiles] : newFiles;
      onFilesChange?.(updated);
      return updated;
    });
  }, [maxSizeMB, multiple, onFilesChange]);

  const removeFile = (id: string) => {
    setFiles((prev) => {
      const updated = prev.filter(f => f.id !== id);
      onFilesChange?.(updated);
      return updated;
    });
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    addFiles(e.dataTransfer.files);
  }, [addFiles]);

  const onDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); };
  const onDragLeave = () => setIsDragging(false);

  return (
    <div className={cn('space-y-4', className)}>
      {/* Drop zone */}
      <div
        className={cn('upload-zone', isDragging && 'border-brand-500 bg-brand-50')}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onClick={() => inputRef.current?.click()}
      >
        <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center">
          <Upload className="w-6 h-6 text-slate-500" />
        </div>
        <div>
          <p className="text-sm font-medium text-slate-700">
            {isDragging ? 'Drop files here' : label}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {hint ?? `Drag & drop or click to browse · Max ${maxSizeMB}MB · ${accept.replace(/\./g, '').toUpperCase()}`}
          </p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          className="hidden"
          onChange={(e) => addFiles(e.target.files)}
        />
      </div>

      {/* File list */}
      {files.length > 0 && (
        <ul className="space-y-2">
          {files.map((f) => {
            const FileIcon = getFileIcon(f.file.type);
            return (
              <li
                key={f.id}
                className={cn(
                  'flex items-center gap-3 p-3 rounded-lg border',
                  f.error ? 'border-red-200 bg-red-50' : 'border-slate-200 bg-white'
                )}
              >
                <div className={cn(
                  'w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0',
                  f.error ? 'bg-red-100' : 'bg-slate-100'
                )}>
                  <FileIcon className={cn('w-5 h-5', f.error ? 'text-red-500' : 'text-slate-500')} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{f.file.name}</p>
                  <p className={cn('text-xs mt-0.5', f.error ? 'text-red-600' : 'text-slate-500')}>
                    {f.error ?? formatFileSize(f.file.size)}
                  </p>
                </div>
                {f.uploaded && !f.error && (
                  <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                )}
                <button
                  onClick={(e) => { e.stopPropagation(); removeFile(f.id); }}
                  className="p-1 rounded-md hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors flex-shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
