'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Activity, Clock, ShieldAlert, Zap, WifiOff, AlertTriangle, Save, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { configService } from '@/services/configService';
import { ResponseCodeSelect } from '@/app/cards/components/ResponseCodeSelect';
import { ChaosGauge } from './components/ChaosGauge';

export default function ChaosLabPage() {
  const queryClient = useQueryClient();

  const { data: config, isLoading } = useQuery({
    queryKey: ['global-config'],
    queryFn: () => configService.getConfig()
  });

  const [latency, setLatency] = useState(0);
  const [offlineMode, setOfflineMode] = useState(false);
  const [errorProb, setErrorProb] = useState(0);
  const [defaultRc, setDefaultRc] = useState('00');

  useEffect(() => {
    if (config) {
      setLatency(config.globalLatencyMs || 0);
      setOfflineMode(config.offlineMode || false);
      setErrorProb(config.errorProbability || 0);
      setDefaultRc(config.defaultResponseCode || '00');
    }
  }, [config]);

  const mutation = useMutation({
    mutationFn: async (payload: any) => {
      return configService.updateConfig(payload);
    },
    onSuccess: () => {
      toast.success('Configurações de Caos Global aplicadas com sucesso!', {
        icon: '🌋',
        style: {
          borderRadius: '10px',
          background: '#1e293b',
          color: '#fff',
        },
      });
      queryClient.invalidateQueries({ queryKey: ['global-config'] });
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Falha ao aplicar configurações de caos.');
    }
  });

  const handleSave = () => {
    mutation.mutate({
      globalLatencyMs: latency,
      offlineMode: offlineMode,
      errorProbability: errorProb,
      defaultResponseCode: defaultRc
    });
  };

  const getLatencyColor = (ms: number) => {
    if (ms < 500) return '#10b981'; // Emerald
    if (ms < 2000) return '#facc15'; // Yellow
    if (ms < 5000) return '#f97316'; // Orange
    return '#ef4444'; // Red
  };

  const calculateApprovalRate = () => {
    if (offlineMode) return 0;
    const baseRate = defaultRc === '00' ? 100 : 0;
    const finalRate = baseRate * (1 - errorProb / 100);
    return Math.round(finalRate);
  };

  const approvalRate = calculateApprovalRate();
  const approvalColor = approvalRate > 80 ? '#10b981' : approvalRate > 40 ? '#facc15' : '#ef4444';

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 font-mono pb-32">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4 border-b border-white/5 pb-8">
        <div>
          <h1 className="text-4xl font-black text-slate-100 flex items-center gap-4 tracking-tighter">
            <div className="p-3 bg-orange-600 rounded-2xl shadow-[0_0_30px_rgba(234,88,12,0.3)]">
              <Activity className="w-8 h-8 text-white" />
            </div>
            Chaos <span className="text-orange-500 italic">Laboratory</span>
          </h1>
          <p className="text-slate-500 font-medium text-sm mt-4 max-w-2xl leading-relaxed">
            Ambiente controlado para injeção de falhas sistêmicas. Simule degradação de infraestrutura e valide a resiliência do ecossistema de pagamentos sob estresse extremo.
          </p>
        </div>
      </div>

      {/* Impact Gauges */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <ChaosGauge 
          label="Network Latency"
          value={latency}
          unit="ms"
          max={15000}
          color={getLatencyColor(latency)}
          description="Atraso artificial injetado em cada etapa do handshake ISO 8583."
        />
        <ChaosGauge 
          label="Theoretical Approval Rate"
          value={approvalRate}
          unit="%"
          max={100}
          color={approvalColor}
          description="Probabilidade estimada de sucesso para transações com cartões padrão."
        />
        <div className="bg-orange-500/5 border border-orange-500/20 rounded-2xl p-6 flex flex-col items-center justify-center text-center">
           <AlertTriangle className="w-10 h-10 text-orange-500 mb-3 animate-pulse" />
           <h3 className="text-slate-100 font-bold text-sm uppercase mb-1">Status do Ambiente</h3>
           <p className={`text-xl font-black ${offlineMode ? 'text-red-500' : 'text-emerald-500'}`}>
             {offlineMode ? 'COMPLETELY OFFLINE' : 'DEGRADED PERFORMANCE'}
           </p>
           <p className="text-[10px] text-slate-600 mt-2 uppercase">Monitoramento ativo via Motor C++</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Latency Control */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-32 bg-orange-500/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
          
          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 bg-orange-500/10 rounded-xl">
              <Clock className="w-6 h-6 text-orange-500" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-100">Controle de Latência</h2>
              <p className="text-xs text-slate-500">Ajuste o atraso global de rede</p>
            </div>
          </div>

          <div className="space-y-10">
            <div>
              <div className="flex justify-between items-end mb-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Tempo de Resposta</span>
                <span className="text-4xl font-black tabular-nums text-slate-100">
                  {latency}<span className="text-sm text-slate-500 ml-1">ms</span>
                </span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="15000" 
                step="50"
                value={latency}
                onChange={(e) => setLatency(parseInt(e.target.value, 10))}
                className="w-full h-3 bg-slate-800 rounded-full appearance-none cursor-pointer accent-orange-500"
              />
              <div className="flex justify-between mt-3 text-[10px] font-bold text-slate-600 uppercase">
                <span>Fast (0ms)</span>
                <span>Critical (15s)</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Fiber', val: 20, color: 'hover:border-emerald-500/50' },
                { label: '3G/4G', val: 800, color: 'hover:border-yellow-500/50' },
                { label: 'Timeout', val: 12000, color: 'hover:border-red-500/50' },
              ].map(preset => (
                <button
                  key={preset.label}
                  onClick={() => setLatency(preset.val)}
                  className="py-3 rounded-xl bg-slate-950 border border-slate-800 text-[10px] font-bold text-slate-400 transition-all hover:text-white"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Fault Injection */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl space-y-6">
          <div className="flex items-center gap-4 mb-2">
            <div className="p-3 bg-red-500/10 rounded-xl">
              <ShieldAlert className="w-6 h-6 text-red-500" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-100">Injeção de Falhas</h2>
              <p className="text-xs text-slate-500">Simule erros sistêmicos intermitentes</p>
            </div>
          </div>

          <div className="space-y-4">
            <div 
              onClick={() => setOfflineMode(!offlineMode)}
              className={`p-6 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${
                offlineMode 
                ? 'bg-red-500/10 border-red-500/50 shadow-[0_0_20px_rgba(239,68,68,0.1)]' 
                : 'bg-slate-950 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-xl ${offlineMode ? 'bg-red-500 text-white' : 'bg-slate-800 text-slate-500'}`}>
                  <WifiOff className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-100">Modo Offline Total</h3>
                  <p className="text-[10px] text-slate-500 mt-1 uppercase">Força RC 91 em 100% das chamadas</p>
                </div>
              </div>
              <div className={`w-12 h-6 rounded-full relative transition-colors ${offlineMode ? 'bg-red-500' : 'bg-slate-700'}`}>
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${offlineMode ? 'right-1' : 'left-1'}`} />
              </div>
            </div>

            <div className={`p-6 rounded-2xl bg-slate-950 border border-slate-800 transition-opacity ${offlineMode ? 'opacity-30 pointer-events-none' : ''}`}>
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Erro Intermitente</span>
                <span className="text-2xl font-black text-orange-500">{errorProb}%</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="100" 
                step="5"
                value={errorProb}
                onChange={(e) => setErrorProb(parseInt(e.target.value, 10))}
                className="w-full h-2 bg-slate-800 rounded-full appearance-none cursor-pointer accent-orange-500"
              />
            </div>
          </div>
        </div>

        {/* Default Behavior */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl relative">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 bg-blue-500/10 rounded-xl">
              <Zap className="w-6 h-6 text-blue-500" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-100">Fallback de Comportamento</h2>
              <p className="text-xs text-slate-500">Configuração para cartões sem perfil individual</p>
            </div>
          </div>

          <div className="max-w-xl">
            <ResponseCodeSelect 
              value={defaultRc}
              onChange={setDefaultRc}
            />
            <p className="text-[10px] text-slate-500 mt-4 leading-relaxed italic">
              * Este código de resposta será utilizado como padrão para qualquer transação que não possua uma regra de caos específica definida no cadastro do cartão.
            </p>
          </div>
        </div>
      </div>

      {/* Global Action Bar */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[90%] max-w-4xl bg-slate-900/80 backdrop-blur-xl border border-white/10 p-4 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] z-50 flex items-center justify-between">
        <div className="flex items-center gap-4 px-4">
          <div className="w-3 h-3 rounded-full bg-orange-500 animate-ping" />
          <div>
            <p className="text-xs font-bold text-slate-100 uppercase tracking-widest">Propagação Instantânea</p>
            <p className="text-[10px] text-slate-500">As regras afetam o Motor C++ em tempo real.</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={() => {
              setLatency(0);
              setOfflineMode(false);
              setErrorProb(0);
              setDefaultRc('00');
              toast.success('Parâmetros de caos resetados localmente. Clique em Aplicar para propagar.');
            }}
            className="px-6 py-3 rounded-2xl font-bold text-slate-400 hover:text-white hover:bg-white/5 transition-all flex items-center gap-2"
          >
            <RefreshCw className="w-5 h-5" />
            Resetar
          </button>

          <button 
            onClick={handleSave}
            disabled={mutation.isPending}
            className="bg-orange-600 hover:bg-orange-500 text-white px-8 py-3 rounded-2xl font-bold transition-all flex items-center gap-3 shadow-lg shadow-orange-600/20 active:scale-95 disabled:opacity-50"
          >
            {mutation.isPending ? (
              <RefreshCw className="w-5 h-5 animate-spin" />
            ) : (
              <Save className="w-5 h-5" />
            )}
            Aplicar Configurações
          </button>
        </div>
      </div>
    </div>
  );
}
