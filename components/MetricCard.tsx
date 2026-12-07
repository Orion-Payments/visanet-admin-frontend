import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  trendUp?: boolean;
  colorClass?: string;
  isLoading?: boolean;
  onClick?: () => void;
}

/** Fundo tonal do ícone a partir da cor do texto (text-success -> bg-success-container). */
function containerFor(colorClass: string) {
  const role = colorClass.replace('text-', '');
  const map: Record<string, string> = {
    primary: 'bg-primary-container',
    secondary: 'bg-secondary-container',
    success: 'bg-success-container',
    warning: 'bg-warning-container',
    error: 'bg-error-container',
  };
  return map[role] ?? 'bg-surface-container';
}

export function MetricCard({
  title,
  value,
  icon: Icon,
  trend,
  trendUp,
  colorClass = 'text-primary',
  isLoading = false,
  onClick,
}: MetricCardProps) {
  if (isLoading) {
    return (
      <div className="m3-card p-5 animate-pulse">
        <div className="flex items-center justify-between mb-5">
          <div className="h-3 w-24 rounded bg-surface-container" />
          <div className="h-10 w-10 rounded-xl bg-surface-container" />
        </div>
        <div className="h-8 w-28 rounded bg-surface-container mb-4" />
        <div className="h-5 w-36 rounded-full bg-surface-container" />
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className={`m3-card relative overflow-hidden p-5 transition-shadow ${onClick ? 'cursor-pointer hover:shadow-md' : ''}`}
    >
      {onClick && <md-ripple></md-ripple>}
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-sm font-medium text-on-surface-variant">{title}</h3>
        <div className={`h-10 w-10 shrink-0 rounded-xl flex items-center justify-center ${containerFor(colorClass)} ${colorClass}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <p className={`mt-3 text-[32px] leading-none font-bold tracking-tight ${colorClass}`}>{value}</p>
      {trend && (
        <span
          className={`mt-4 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
            trendUp ? 'bg-success-container text-on-success-container' : 'bg-error-container text-on-error-container'
          }`}
        >
          <md-icon style={{ fontSize: 16 }}>{trendUp ? 'trending_up' : 'trending_down'}</md-icon>
          {trend}
        </span>
      )}
    </div>
  );
}
