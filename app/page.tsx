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
    if (rate >= 90) return 'text-success';
    if (rate >= 80) return 'text-warning';
    return 'text-error';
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
          <h1 className="text-[28px] font-normal text-on-surface tracking-tight">Visão geral</h1>
          <p className="text-on-surface-variant text-sm mt-1">Métricas reais do gateway VisaNet (motor C++), atualizadas a cada 15 s.</p>
        </div>
        
        <div className="m3-card p-4 w-full sm:w-80 flex flex-col gap-2">
          <div className="flex justify-between items-center mb-1">
            <span className="text-sm font-medium text-on-surface flex items-center gap-2">
              <Zap className="w-4 h-4 text-tertiary" />
              Latência de rede
            </span>
            <span className="rounded-full bg-tertiary-container px-2 py-0.5 text-xs font-mono font-medium text-on-tertiary-container">{latency} ms</span>
          </div>
          <input 
            type="range" 
            min="10" 
            max="2000" 
            value={latency} 
            onChange={(e) => setLatency(Number(e.target.value))}
            className="w-full accent-secondary cursor-pointer"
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
          colorClass="text-success"
        />
        <MetricCard 
          title="Total Transações (24h)" 
          value={stats?.currentPeriodCount?.toLocaleString('pt-BR') || '0'} 
          icon={ActivitySquare} 
          trend={`${Math.abs(stats?.percentageChange || 0)}% vs ontem`} 
          trendUp={(stats?.percentageChange || 0) >= 0} 
          colorClass="text-primary"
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
          colorClass="text-error"
          isLoading={isErrorsLoading && !errors}
          onClick={() => router.push('/network-log?status=FAILED')}
        />
      </div>

      <div className="m3-card p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-medium text-on-surface">Volume de transações</h3>
            <p className="text-xs text-on-surface-variant">Transações por segundo (TPS)</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-2 rounded-full bg-success-container px-3 py-1 text-xs font-medium text-on-success-container">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-success"></span>
              </span>
              Ao vivo
            </span>
          </div>
        </div>
        <div className="h-72 w-full">
          {mounted && (
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} initialDimension={{ width: 800, height: 288 }}>
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1434cb" stopOpacity={0.25}/>
                  <stop offset="95%" stopColor="#1434cb" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e7f1" vertical={false} />
              <XAxis dataKey="time" stroke="#767684" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#767684" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#ffffff', borderColor: '#c6c6d6', borderRadius: 12, color: '#1a1b22', fontSize: '12px', boxShadow: '0 2px 6px rgba(14,18,82,0.12)' }}
                itemStyle={{ color: '#1434cb' }}
              />
              <Area type="monotone" dataKey="volume" stroke="#1434cb" strokeWidth={2} fillOpacity={1} fill="url(#colorVolume)" />
            </AreaChart>
          </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
