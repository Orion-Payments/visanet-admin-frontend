'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/types';
import { cardService } from '@/services/cardService';
import { RefreshCw, PlusCircle, CreditCard, CheckCircle, XCircle, Wallet } from 'lucide-react';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

export default function BalanceManager() {
  const [cards, setCards] = useState<Card[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [reloadAmount, setReloadAmount] = useState('');
  const [isReloading, setIsReloading] = useState(false);
  const router = useRouter();

  const fetchCards = async (showToast = false) => {
    try {
      if (showToast) setIsRefreshing(true);
      
      // Sincroniza o servidor primeiro se for manual
      if (showToast) router.refresh();

      const data = await cardService.getAll();
      const cardsArray = Array.isArray(data) ? data : ((data as any)?.content || []);
      
      let mappedCards = cardsArray.map((item: any, index: number) => ({
        id: item.id || item.cardNumberMasked || String(index),
        cardNumber: item.cardNumberMasked || '**** **** **** ****',
        pan: item.pan || item.cardNumberMasked || '', 
        cardholderName: item.cardholderName || "SIMULATOR",
        status: item.active ? 'ACTIVE' : 'BLOCKED',
        balance: item.balance !== undefined ? item.balance : (item.availableLimit || 0),
      })) as Card[];

      // Se for um refresh manual, vamos buscar o saldo REAL de cada cartão via motor
      if (showToast) {
        mappedCards = await Promise.all(mappedCards.map(async (card) => {
          if (card.pan && card.pan.length >= 12) {
            try {
              const freshBalance = await cardService.getBalance(card.pan);
              // O retorno pode ser o objeto direto ou envolto em data dependendo do axios-client
              const balanceValue = typeof freshBalance === 'number' ? freshBalance : (freshBalance as any).balance;
              return { ...card, balance: balanceValue !== undefined ? balanceValue : card.balance };
            } catch (e) {
              return card;
            }
          }
          return card;
        }));
      }
      
      setCards(mappedCards);
      if (showToast) toast.success('Saldos sincronizados com o motor C++!');
    } catch (error: any) {
      console.error('Error fetching cards:', error);
      if (showToast) toast.error('Erro ao atualizar saldos');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCards();
  }, []);

  const handleReload = async () => {
    if (!selectedCard || !reloadAmount || !selectedCard.pan) {
      toast.error('PAN do cartão não encontrado');
      return;
    }
    setIsReloading(true);
    try {
      await cardService.reloadBalance(selectedCard.pan, parseFloat(reloadAmount));
      toast.success('Recarga efetuada com sucesso!');
      setSelectedCard(null);
      setReloadAmount('');
      router.refresh();
      fetchCards();
    } catch (error: any) {
      toast.error(error.message || 'Erro ao recarregar saldo');
    } finally {
      setIsReloading(false);
    }
  };

  const obscurePan = (pan: string) => {
    if (!pan || pan.length < 12) return pan;
    const cleanPan = pan.replace(/\s/g, '');
    return `${cleanPan.substring(0, 4)} ${cleanPan.substring(4, 6)}** **** ${cleanPan.substring(cleanPan.length - 4)}`;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(amount);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl transition-all duration-300 hover:shadow-blue-500/5 font-mono">
      {/* Header */}
      <div className="p-6 border-b border-slate-800 bg-slate-950/50 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-3">
            <Wallet className="w-6 h-6 text-blue-500" />
            Gerenciamento de Saldo
          </h2>
          <p className="text-xs text-slate-500 mt-1 uppercase tracking-tighter">Sincronização em tempo real com o motor ISO 8583.</p>
        </div>
        <button 
          onClick={() => fetchCards(true)}
          disabled={isRefreshing}
          className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-lg text-xs font-bold transition-all active:scale-95 disabled:opacity-50 border border-slate-700 shadow-lg"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          Atualizar
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-slate-950/30 border-b border-slate-800 text-slate-500 uppercase tracking-wider text-[10px] font-bold">
              <th className="px-6 py-4">Card / PAN (Ofuscado)</th>
              <th className="px-6 py-4 text-center">Status</th>
              <th className="px-6 py-4 text-right">Saldo Atual</th>
              <th className="px-6 py-4 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {isLoading ? (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
                    <span className="text-slate-500 animate-pulse text-xs">Aguardando resposta do motor...</span>
                  </div>
                </td>
              </tr>
            ) : cards.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-slate-600 italic">
                  Nenhum cartão de teste encontrado no banco de dados.
                </td>
              </tr>
            ) : (
              cards.map((card) => (
                <tr key={card.id} className="hover:bg-slate-800/20 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-slate-300 font-bold tracking-widest text-base">{obscurePan(card.pan || '')}</span>
                      <span className="text-[10px] text-slate-600 uppercase mt-1">Masked ID: {card.cardNumber}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase border ${
                      card.status === 'ACTIVE' 
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.1)]' 
                        : 'bg-red-500/10 text-red-400 border-red-500/20'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${card.status === 'ACTIVE' ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}></span>
                      {card.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className={`text-lg font-bold ${card.balance <= 0 ? 'text-red-500' : 'text-slate-100'}`}>
                      {formatCurrency(card.balance)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => setSelectedCard(card)}
                      disabled={card.status !== 'ACTIVE'}
                      className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-600 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-xs font-bold transition-all shadow-lg shadow-blue-600/20 active:scale-95 border border-blue-400/20"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      Recarregar
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Reload Modal */}
      {selectedCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl shadow-[0_0_50px_rgba(59,130,246,0.15)] overflow-hidden animate-in fade-in zoom-in duration-200 font-mono">
            <div className="p-6 border-b border-slate-800 bg-slate-950/50 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-blue-500" />
                Recarga de Saldo
              </h3>
              <button onClick={() => setSelectedCard(null)} className="text-slate-500 hover:text-slate-300 transition-colors">
                <XCircle className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 shadow-inner">
                <label className="text-[10px] text-slate-500 uppercase font-bold block mb-2">Cartão de Destino</label>
                <div className="flex items-center gap-3">
                  <div className="bg-blue-500/10 p-2 rounded-lg border border-blue-500/20">
                    <CreditCard className="w-5 h-5 text-blue-400" />
                  </div>
                  <span className="text-slate-200 font-bold tracking-widest">{obscurePan(selectedCard.pan || '')}</span>
                </div>
              </div>

              <div>
                <label className="text-[10px] text-slate-500 uppercase font-bold block mb-2">Novo Valor para Testes (R$)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-xl">R$</span>
                  <input 
                    type="number" 
                    step="0.01"
                    autoFocus
                    placeholder="0,00"
                    value={reloadAmount}
                    onChange={(e) => setReloadAmount(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-12 pr-4 py-4 text-3xl font-bold text-blue-400 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all placeholder:text-slate-800 shadow-inner"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  onClick={() => setSelectedCard(null)}
                  className="flex-1 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 font-bold text-sm transition-all border border-transparent hover:border-slate-700"
                >
                  Cancelar
                </button>
                <button 
                  onClick={handleReload}
                  disabled={isReloading || !reloadAmount || parseFloat(reloadAmount) <= 0}
                  className="flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-xl font-bold text-sm transition-all shadow-xl shadow-blue-600/30 active:scale-95 border border-blue-400/30"
                >
                  {isReloading ? 'Processando...' : 'Confirmar Recarga'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
