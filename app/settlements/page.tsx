'use client';

import { useState, useEffect } from 'react';
import { 
  FileText, Download, Send, RefreshCw, CheckCircle2, 
  Clock, AlertCircle, Calendar, ArrowRight, Database
} from 'lucide-react';
import { settlementService, TC50File } from '@/services/settlementService';
import toast from 'react-hot-toast';

export default function SettlementsPage() {
  const [history, setHistory] = useState<TC50File[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);

  const fetchHistory = async () => {
    try {
      setIsLoading(true);
      const data = await settlementService.getHistory();
      setHistory(data);
    } catch (error) {
      toast.error('Erro ao carregar histórico de fechamentos');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleGenerateBatch = async () => {
    setIsGenerating(true);
    try {
      await settlementService.generateDailyBatch();
      toast.success('Arquivo TC50 gerado com sucesso!');
      fetchHistory();
    } catch (error: any) {
      toast.error(error.message || 'Erro ao gerar arquivo TC50');
    } finally {
      setIsGenerating(false);
    }
  };

  const getStatusBadge = (status: TC50File['status']) => {
    switch (status) {
      case 'SENT':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold uppercase tracking-wider">
            <CheckCircle2 className="w-3 h-3" /> Enviado
          </span>
        );
      case 'GENERATED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[10px] font-bold uppercase tracking-wider">
            <Database className="w-3 h-3" /> Gerado
          </span>
        );
      case 'PENDING':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] font-bold uppercase tracking-wider">
            <Clock className="w-3 h-3" /> Pendente
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/10 text-red-400 border border-red-500/20 text-[10px] font-bold uppercase tracking-wider">
            <AlertCircle className="w-3 h-3" /> Erro
          </span>
        );
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(amount);
  };

  const formatDate = (dateStr: string) => {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(dateStr));
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 font-mono pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b border-slate-800/50 pb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-100 flex items-center gap-4 tracking-tighter">
            <div className="p-3 bg-blue-600 rounded-2xl shadow-[0_0_30px_rgba(37,99,235,0.3)]">
              <FileText className="w-8 h-8 text-white" />
            </div>
            Fechamento <span className="text-blue-500">de Lote</span>
          </h1>
          <p className="text-slate-500 font-medium text-sm mt-4 max-w-2xl leading-relaxed">
            Gestão de arquivos de liquidação financeira (TC50). Processe o fechamento diário e realize a auditoria das transações capturadas.
          </p>
        </div>

        <button 
          onClick={handleGenerateBatch}
          disabled={isGenerating}
          className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 rounded-2xl font-bold transition-all shadow-[0_10px_25px_rgba(37,99,235,0.3)] flex items-center gap-3 active:scale-95 disabled:opacity-50"
        >
          {isGenerating ? (
            <RefreshCw className="w-5 h-5 animate-spin" />
          ) : (
            <Send className="w-5 h-5" />
          )}
          Gerar Fechamento Diário
        </button>
      </div>

      {/* Main Stats Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-3xl backdrop-blur-sm">
          <div className="flex items-center gap-3 mb-4 text-slate-500">
            <Calendar className="w-5 h-5" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Data do Movimento</span>
          </div>
          <p className="text-2xl font-black text-slate-100">{new Date().toLocaleDateString('pt-BR')}</p>
          <p className="text-[10px] text-blue-500 mt-1 uppercase font-bold">Aguardando Fechamento</p>
        </div>
        
        <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-3xl backdrop-blur-sm">
          <div className="flex items-center gap-3 mb-4 text-slate-500">
            <RefreshCw className="w-5 h-5" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Total em Aberto</span>
          </div>
          <p className="text-2xl font-black text-slate-100">{formatCurrency(12450.80)}</p>
          <p className="text-[10px] text-amber-500 mt-1 uppercase font-bold">142 Transações Pendentes</p>
        </div>

        <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-3xl backdrop-blur-sm">
          <div className="flex items-center gap-3 mb-4 text-slate-500">
            <CheckCircle2 className="w-5 h-5" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Último Arquivo</span>
          </div>
          <p className="text-lg font-black text-slate-100 truncate">TC50_20260429_001.txt</p>
          <p className="text-[10px] text-emerald-500 mt-1 uppercase font-bold">Enviado com Sucesso</p>
        </div>
      </div>

      {/* History Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-slate-800 bg-slate-950/50 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-3 tracking-tight">
            <RefreshCw className="w-5 h-5 text-blue-500" />
            Histórico de Arquivos TC50
          </h2>
          <button onClick={fetchHistory} className="p-2 text-slate-500 hover:text-white transition-colors">
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-950/30 border-b border-slate-800 text-slate-500 uppercase tracking-wider text-[10px] font-bold">
                <th className="px-6 py-4">Arquivo / Data de Geração</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Volumetria</th>
                <th className="px-6 py-4 text-right">Total Financeiro</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <RefreshCw className="w-8 h-8 text-blue-500 animate-spin mx-auto" />
                    <p className="text-slate-500 mt-4 text-xs">Consultando repositório de fechamentos...</p>
                  </td>
                </tr>
              ) : history.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-600 italic">
                    Nenhum arquivo de lote encontrado.
                  </td>
                </tr>
              ) : (
                history.map((file) => (
                  <tr key={file.id} className="hover:bg-slate-800/30 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-slate-200 font-bold text-sm tracking-tight">{file.filename}</span>
                        <span className="text-[10px] text-slate-500 mt-1">{formatDate(file.generationDate)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(file.status)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-slate-300 font-bold">{file.transactionCount}</span>
                      <span className="text-[10px] text-slate-500 ml-1">TXs</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-slate-100 font-black tracking-tighter">
                        {formatCurrency(file.totalAmount)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button className="p-2 text-slate-500 hover:text-blue-400 hover:bg-blue-500/10 rounded-xl transition-all" title="Download">
                          <Download className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-slate-500 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-xl transition-all" title="Re-enviar para Visa">
                          <Send className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Info Box */}
      <div className="bg-blue-500/5 border border-blue-500/20 rounded-3xl p-6 flex gap-4 items-start">
        <div className="p-3 bg-blue-500/10 rounded-2xl">
          <Database className="w-6 h-6 text-blue-500" />
        </div>
        <div>
          <h4 className="text-sm font-bold text-slate-200 uppercase tracking-widest mb-1">Padrão TC50 (Settlement)</h4>
          <p className="text-xs text-slate-500 leading-relaxed max-w-3xl">
            O arquivo TC50 contém todos os registros de transações aprovadas e capturadas para liquidação financeira. 
            Uma vez gerado, o lote é transmitido via protocolo seguro para a VisaNet, iniciando o ciclo de pagamento.
          </p>
        </div>
      </div>
    </div>
  );
}
