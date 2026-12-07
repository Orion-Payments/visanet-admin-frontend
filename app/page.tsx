'use client';

import { ActivitySquare, CheckCircle, XCircle, Zap, RefreshCw } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useState, useEffect } from 'react';
import { MetricCard } from '@/components/MetricCard';
import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '@/services/dashboardService';
import { useRouter } from 'next/navigation';

const mockData = [
  { time: '10:00', volume: 400 },
  { time: '10:05', volume: 300 },
  { time: '10:10', volume: 550 },
  { time: '10:15', volume: 480 },
  { time: '10:20', volume: 600 },
  { time: '10:25', volume: 800 },
  { time: '10:30', volume: 750 },
];

export default function Home() {
  const router = useRouter();
  const [latency, setLatency] = useState(150);
  const [data, setData] = useState(mockData);
  const [mounted, setMounted] = useState(false);

  // Polling de KPIs reais (Total 24h)
  const { data: stats, isLoading: isStatsLoading } = useQuery({
    queryKey: ['dashboard-total-stats'],
    queryFn: () => dashboardService.getTotalStats(),
    refetchInterval: 15000,
    placeholderData: (previousData) => previousData,
  });

  // Polling de Taxa de Aprovação
  const { data: approval, isLoading: isApprovalLoading } = useQuery({
    queryKey: ['dashboard-approval-rate'],
    queryFn: () => dashboardService.getApprovalRate(),
    refetchInterval: 15000,
    placeholderData: (previousData) => previousData,
  });

  // Polling de Erros Recentes (1h)
  const { data: errors, isLoading: isErrorsLoading } = useQuery({
    queryKey: ['dashboard-recent-errors'],
    queryFn: () => dashboardService.getRecentErrors(),
    refetchInterval: 15000,
    placeholderData: (previousData) => previousData,
  });

  // Cálculos para o Card de Erros
  const totalErrors = errors?.reduce((acc, curr) => acc + curr.errorCount, 0) || 0;
  const topError = errors && errors.length > 0 ? errors[0] : null;

  // Lógica de cores dinâmica para Taxa de Aprovação
  const getApprovalColor = (rate: number) => {
    if (rate >= 90) return 'text-emerald-500';
    if (rate >= 80) return 'text-yellow-500';
    return 'text-red-500';
  };

  // Simulate real-time chart data update
  useEffect(() => {
    setMounted(true);
    const interval = setInterval(() => {
      setData((prev) => {
        const newTime = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const newVolume = Math.floor(Math.random() * 500) + 300;
        return [...prev.slice(1), { time: newTime, volume: newVolume }];
      });
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 font-mono tracking-tight">System Overview</h1>
          <p className="text-slate-500 font-mono text-sm mt-1 uppercase tracking-tighter">Métricas reais em sincronia com o Motor C++</p>
        </div>
        
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 w-full sm:w-72 shadow-lg flex flex-col gap-2">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs font-mono text-slate-400 flex items-center gap-2">
              <Zap className="w-3 h-3 text-amber-500" />
              Network Latency
            </span>
            <span className="text-xs font-mono text-amber-500">{latency}ms</span>
          </div>
          <input 
            type="range" 
            min="10" 
            max="2000" 
            value={latency} 
            onChange={(e) => setLatency(Number(e.target.value))}
            className="w-full accent-amber-500 bg-slate-800 h-1 rounded-lg appearance-none cursor-pointer"
          />
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <MetricCard 
          title="Health Score" 
          value="98/100" 
          icon={ActivitySquare} 
          trend="Status Normal" 
          trendUp={true} 
          colorClass="text-emerald-500"
        />
        <MetricCard 
          title="Total Transações (24h)" 
          value={stats?.currentPeriodCount?.toLocaleString('pt-BR') || '0'} 
          icon={ActivitySquare} 
          trend={`${Math.abs(stats?.percentageChange || 0)}% vs ontem`} 
          trendUp={(stats?.percentageChange || 0) >= 0} 
          colorClass="text-blue-500"
          isLoading={isStatsLoading && !stats}
        />
        <MetricCard 
          title="Taxa de Aprovação" 
          value={`${Math.round(approval?.approvalRate || 0)}%`} 
          icon={CheckCircle} 
          trend={approval?.totalCount ? `${approval.approvedCount} de ${approval.totalCount} aprovadas` : 'Sem transações'} 
          trendUp={(approval?.approvalRate || 0) >= 91} 
          colorClass={getApprovalColor(approval?.approvalRate || 0)}
          isLoading={isApprovalLoading && !approval}
        />
        <MetricCard 
          title="Erros Recentes (1h)" 
          value={totalErrors} 
          icon={XCircle} 
          trend={topError ? `Top: RC ${topError.responseCode} (${topError.issuerId})` : 'Nenhum erro crítico detectado'} 
          trendUp={totalErrors === 0} 
          colorClass="text-red-500"
          isLoading={isErrorsLoading && !errors}
          onClick={() => router.push('/network-log?status=FAILED')}
        />
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-slate-100 font-mono text-sm tracking-widest uppercase">Volume de Transações (TPS)</h3>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-2 text-[10px] font-bold text-slate-500 font-mono">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              LIVE
            </span>
          </div>
        </div>
        <div className="h-72 w-full">
          {mounted && (
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis dataKey="time" stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f1f5f9', fontFamily: 'monospace', fontSize: '12px' }}
                itemStyle={{ color: '#60a5fa' }}
              />
              <Area type="monotone" dataKey="volume" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorVolume)" />
            </AreaChart>
          </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
