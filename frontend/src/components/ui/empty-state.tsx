import { type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: {
    label: string;
    href?: string;
    onClick?: () => void;
  };
  secondaryAction?: {
    label: string;
    href?: string;
    onClick?: () => void;
  };
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  secondaryAction,
  size = 'md',
  className,
}: EmptyStateProps) {
  const sizeMap = {
    sm: { py: 'py-10', icon: 'w-10 h-10', iconContainer: 'w-12 h-12', title: 'text-sm', desc: 'text-xs' },
    md: { py: 'py-16', icon: 'w-12 h-12', iconContainer: 'w-16 h-16', title: 'text-base', desc: 'text-sm' },
    lg: { py: 'py-24', icon: 'w-14 h-14', iconContainer: 'w-20 h-20', title: 'text-lg', desc: 'text-base' },
  };
  const s = sizeMap[size];

  return (
    <div className={cn('flex flex-col items-center justify-center text-center px-6', s.py, className)}>
      {Icon && (
        <div className={cn('rounded-2xl bg-slate-100 flex items-center justify-center mb-4', s.iconContainer)}>
          <Icon className={cn('text-slate-400', s.icon)} />
        </div>
      )}
      <h3 className={cn('font-semibold text-slate-900 mb-1', s.title)}>{title}</h3>
      {description && (
        <p className={cn('text-slate-500 max-w-sm mb-6 leading-relaxed', s.desc)}>{description}</p>
      )}
      {(action || secondaryAction) && (
        <div className="flex items-center gap-3">
          {action && (
            action.href ? (
              <Link href={action.href} className="btn-primary">
                {action.label}
              </Link>
            ) : (
              <button onClick={action.onClick} className="btn-primary">
                {action.label}
              </button>
            )
          )}
          {secondaryAction && (
            secondaryAction.href ? (
              <Link href={secondaryAction.href} className="btn-secondary">
                {secondaryAction.label}
              </Link>
            ) : (
              <button onClick={secondaryAction.onClick} className="btn-secondary">
                {secondaryAction.label}
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}
