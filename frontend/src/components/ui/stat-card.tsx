import { cn } from '@/lib/utils';
import { type LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  color?: 'blue' | 'green' | 'orange' | 'purple' | 'yellow' | 'red' | 'teal';
  trend?: {
    value: number;       // percentage change
    label?: string;      // e.g. "vs last month"
    direction?: 'up' | 'down' | 'neutral';
  };
  description?: string;
  isLoading?: boolean;
  className?: string;
}

const colorMap = {
  blue:   { bg: 'bg-blue-50',   icon: 'text-blue-600',   ring: 'ring-blue-100' },
  green:  { bg: 'bg-green-50',  icon: 'text-green-600',  ring: 'ring-green-100' },
  orange: { bg: 'bg-orange-50', icon: 'text-orange-600', ring: 'ring-orange-100' },
  purple: { bg: 'bg-purple-50', icon: 'text-purple-600', ring: 'ring-purple-100' },
  yellow: { bg: 'bg-yellow-50', icon: 'text-yellow-600', ring: 'ring-yellow-100' },
  red:    { bg: 'bg-red-50',    icon: 'text-red-600',    ring: 'ring-red-100' },
  teal:   { bg: 'bg-teal-50',   icon: 'text-teal-600',   ring: 'ring-teal-100' },
};

export function StatCard({
  label,
  value,
  icon: Icon,
  color = 'blue',
  trend,
  description,
  isLoading,
  className,
}: StatCardProps) {
  const colors = colorMap[color];

  const trendDir = trend?.direction ?? (trend && trend.value > 0 ? 'up' : trend && trend.value < 0 ? 'down' : 'neutral');
  const TrendIcon = trendDir === 'up' ? TrendingUp : trendDir === 'down' ? TrendingDown : Minus;
  const trendColor = trendDir === 'up' ? 'text-green-600' : trendDir === 'down' ? 'text-red-600' : 'text-slate-400';
  const trendBg   = trendDir === 'up' ? 'bg-green-50'  : trendDir === 'down' ? 'bg-red-50'   : 'bg-slate-50';

  if (isLoading) {
    return (
      <div className={cn('card p-5 space-y-4', className)}>
        <div className="flex items-center justify-between">
          <div className="h-4 w-24 skeleton" />
          <div className="w-10 h-10 skeleton rounded-xl" />
        </div>
        <div className="h-8 w-20 skeleton" />
        <div className="h-3 w-28 skeleton" />
      </div>
    );
  }

  return (
    <div className={cn('card p-5 space-y-3 group', className)}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{label}</span>
        <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center ring-4', colors.bg, colors.ring)}>
          <Icon className={cn('w-5 h-5', colors.icon)} />
        </div>
      </div>

      <div className="flex items-end justify-between">
        <span className="text-2xl font-bold text-slate-900 tabular-nums">
          {typeof value === 'number' ? value.toLocaleString() : value}
        </span>
        {trend !== undefined && (
          <div className={cn('flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold', trendBg, trendColor)}>
            <TrendIcon className="w-3 h-3" />
            {Math.abs(trend.value)}%
          </div>
        )}
      </div>

      {(description || trend?.label) && (
        <p className="text-xs text-slate-500">
          {trend?.label && <span className={cn('mr-1', trendColor)}>
            {trendDir === 'up' ? '↑' : trendDir === 'down' ? '↓' : '—'} {Math.abs(trend.value)}%
          </span>}
          {description ?? trend?.label}
        </p>
      )}
    </div>
  );
}
