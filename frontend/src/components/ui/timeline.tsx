import { cn } from '@/lib/utils';
import { type LucideIcon, CheckCircle2, Circle } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';

export interface TimelineEvent {
  id: string;
  title: string;
  description?: string;
  timestamp: string;
  icon?: LucideIcon;
  iconColor?: string;
  iconBg?: string;
  badge?: string;
  badgeColor?: string;
  actor?: string;
  metadata?: Record<string, string>;
}

interface TimelineProps {
  events: TimelineEvent[];
  className?: string;
}

export function Timeline({ events, className }: TimelineProps) {
  return (
    <div className={cn('space-y-0', className)}>
      {events.map((event, idx) => {
        const Icon = event.icon || Circle;
        const isLast = idx === events.length - 1;
        return (
          <div key={event.id} className="relative flex gap-4">
            {/* Vertical line */}
            {!isLast && (
              <div className="absolute left-4 top-8 bottom-0 w-px bg-slate-200" />
            )}

            {/* Icon */}
            <div
              className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 z-10 mt-0.5',
                event.iconBg || 'bg-slate-100'
              )}
            >
              <Icon className={cn('w-4 h-4', event.iconColor || 'text-slate-500')} />
            </div>

            {/* Content */}
            <div className={cn('flex-1 min-w-0', !isLast && 'pb-8')}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-slate-900">{event.title}</span>
                    {event.badge && (
                      <span className={cn('badge text-xs', event.badgeColor || 'bg-slate-100 text-slate-600')}>
                        {event.badge}
                      </span>
                    )}
                  </div>
                  {event.description && (
                    <p className="text-sm text-slate-600 mt-0.5 leading-relaxed">{event.description}</p>
                  )}
                  {event.actor && (
                    <p className="text-xs text-slate-400 mt-1">by {event.actor}</p>
                  )}
                  {event.metadata && Object.keys(event.metadata).length > 0 && (
                    <div className="mt-2 p-2.5 bg-slate-50 rounded-lg border border-slate-100 space-y-1">
                      {Object.entries(event.metadata).map(([k, v]) => (
                        <div key={k} className="flex justify-between text-xs gap-4">
                          <span className="text-slate-500">{k}</span>
                          <span className="text-slate-700 font-medium">{v}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <time className="text-xs text-slate-400 whitespace-nowrap mt-0.5 flex-shrink-0">
                  {formatDateTime(event.timestamp)}
                </time>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ── Compact variant for small spaces ── */
export function TimelineCompact({ events, className }: TimelineProps) {
  return (
    <div className={cn('space-y-3', className)}>
      {events.map((event) => {
        const Icon = event.icon || CheckCircle2;
        return (
          <div key={event.id} className="flex items-start gap-3">
            <div className={cn('w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5', event.iconBg || 'bg-slate-100')}>
              <Icon className={cn('w-3.5 h-3.5', event.iconColor || 'text-slate-500')} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-slate-800">{event.title}</span>
                <time className="text-xs text-slate-400 flex-shrink-0">{formatDateTime(event.timestamp)}</time>
              </div>
              {event.description && (
                <p className="text-xs text-slate-500 mt-0.5">{event.description}</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
