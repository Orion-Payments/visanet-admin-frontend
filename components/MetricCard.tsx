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

export function MetricCard({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  trendUp, 
  colorClass = "text-blue-500",
  isLoading = false,
  onClick
}: MetricCardProps) {
  if (isLoading) {
    return (
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-lg relative overflow-hidden animate-pulse">
        <div className="h-3 w-20 bg-slate-800 rounded mb-4"></div>
        <div className="h-8 w-32 bg-slate-800 rounded mb-4"></div>
        <div className="h-3 w-24 bg-slate-800 rounded"></div>
      </div>
    );
  }

  return (
    <div 
      onClick={onClick}
      className={`bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-lg relative overflow-hidden group transition-all ${onClick ? 'cursor-pointer hover:border-slate-600 active:scale-95' : ''}`}
    >
      <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity ${colorClass}`}>
        <Icon className="w-16 h-16" />
      </div>
      <h3 className="text-slate-400 text-xs font-mono mb-2 uppercase tracking-wider">{title}</h3>
      <p className={`text-3xl font-bold ${colorClass.replace('text-', 'text-')}`}>{value}</p>
      {trend && (
        <div className={`mt-4 flex items-center gap-2 text-xs font-mono ${trendUp ? 'text-emerald-400' : 'text-red-400'}`}>
          <span className="flex items-center gap-1">
            {trendUp ? '↑' : '↓'} {trend}
          </span>
        </div>
      )}
    </div>
  );
}
