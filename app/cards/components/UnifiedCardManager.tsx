'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/types';
import { cardService } from '@/services/cardService';
import { 
  RefreshCw, PlusCircle, CreditCard, CheckCircle, XCircle, 
  Settings2, Trash2, Wand2, Plus, MoreHorizontal, Clock, AlertTriangle,
  ChevronDown, Search, Filter
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import AdminCardModal from './AdminCardModal';
import CardGeneratorModal from './CardGeneratorModal';
import EditCardModal from './EditCardModal';

export default function UnifiedCardManager({ initialCards }: { initialCards: Card[] }) {
  const [cards, setCards] = useState<Card[]>(initialCards);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'ACTIVE' | 'BLOCKED'>('ALL');
  
  // Modals state
  const [selectedCardForEdit, setSelectedCardForEdit] = useState<Card | null>(null);
  const [selectedCardForReload, setSelectedCardForReload] = useState<Card | null>(null);
  const [cardToDelete, setCardToDelete] = useState<Card | null>(null);
  const [reloadAmount, setReloadAmount] = useState('');
  const [isReloading, setIsReloading] = useState(false);

  const router = useRouter();

  useEffect(() => {
    setCards(initialCards);
  }, [initialCards]);

  const syncData = async () => {
    setIsRefreshing(true);
    try {
      router.refresh();
      // O interceptor do apiClient já devolve response.data: lista ou página ({ content })
      const data: unknown = await cardService.getAll();
      const cardsArray = Array.isArray(data) ? data : ((data as { content?: unknown[] })?.content || []);
      
      const mappedCards = await Promise.all(cardsArray.map(async (item: any, index: number) => {
        const base = {
          id: item.id || item.cardNumberMasked || String(index),
          cardNumber: item.cardNumberMasked || '**** **** **** ****',
          // Prioriza o cardNumberMasked para exibição pois ele contém os últimos 4 dígitos
          pan: item.cardNumberMasked || item.pan || '', 
          cardholderName: item.cardholderName || "SIMULATOR",
          status: item.active ? 'ACTIVE' : 'BLOCKED',
          balance: item.balance !== undefined ? item.balance : (item.availableLimit || 0),
          profile: item.forceResponseCode === '00' ? 'APPROVER' : (item.forceResponseCode ? 'DECLINER' : 'STANDARD'),
          forceResponseCode: item.forceResponseCode,
          simulationDelay: item.simulationDelay || 0,
        } as Card;

        // Tenta buscar saldo real se tiver cardNumber (masked)
        if (base.cardNumber && base.cardNumber.length >= 12) {
          try {
            const freshBalance = await cardService.getBalance(base.cardNumber);
            const balanceValue = typeof freshBalance === 'number' ? freshBalance : (freshBalance as any).balance;
            if (balanceValue !== undefined) base.balance = balanceValue;
          } catch (e) {}
        }
        return base;
      }));
      
      setCards(mappedCards);
      toast.success('Ambiente sincronizado com o motor!');
    } catch (error) {
      toast.error('Erro ao sincronizar dados');
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleToggleStatus = async (card: Card) => {
    const newStatus = card.status === 'ACTIVE' ? false : true;
    try {
      await cardService.update(card.id, { active: newStatus });
      toast.success(`Cartão ${newStatus ? 'ativado' : 'desativado'}`);
      syncData();
    } catch (error) {
      toast.error('Erro ao alterar status');
    }
  };

  const handleDelete = async () => {
    if (!cardToDelete) return;
    try {
      await cardService.delete(cardToDelete.id);
      toast.success('Cartão removido');
      setCardToDelete(null);
      syncData();
    } catch (error) {
      toast.error('Erro ao remover cartão');
    }
  };

  const handleReload = async () => {
    if (!selectedCardForReload || !reloadAmount || !selectedCardForReload.cardNumber) return;
    setIsReloading(true);
    try {
      await cardService.reloadBalance(selectedCardForReload.cardNumber, parseFloat(reloadAmount));
      toast.success('Saldo recarregado!');
      setSelectedCardForReload(null);
      setReloadAmount('');
      syncData();
    } catch (error) {
      toast.error('Erro na recarga');
    } finally {
      setIsReloading(false);
    }
  };

  const filteredCards = cards.filter(card => {
    const matchesSearch = card.cardNumber.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (card.pan && card.pan.includes(searchTerm));
    const matchesStatus = filterStatus === 'ALL' || card.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const obscurePan = (pan: string) => {
    if (!pan) return '**** **** **** ****';
    
    // Remove espaços e caracteres não numéricos, mantendo asteriscos se existirem
    const clean = pan.replace(/\s/g, '');
    
    // Se for o formato mascarado padrão do backend (ex: 402602******2526)
    if (clean.includes('*') || clean.length >= 15) {
      const first4 = clean.substring(0, 4);
      const next2 = clean.substring(4, 6);
      const last4 = clean.substring(clean.length - 4);
      return `${first4} ${next2}** **** ${last4}`;
    }

    // Se for apenas o BIN ou PAN curto (ex: 402602)
    if (clean.length <= 6) {
      return `${clean.substring(0, 4)} ${clean.substring(4, 6)}** **** ****`;
    }

    // Caso padrão para PAN completo
    return `${clean.substring(0, 4)} ${clean.substring(4, 6)}** **** ${clean.substring(12, 16)}`;
  };

  return (
    <div className="space-y-6 font-mono">
      {/* Search & Filter Bar */}
      <div className="bg-surface-container-lowest border border-outline-variant p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between backdrop-blur-sm">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant" />
          <input 
            type="text"
            placeholder="Buscar por PAN ou ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-surface-container-low border border-outline-variant rounded-xl pl-10 pr-4 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary/40 outline-none transition-all"
          />
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="flex bg-surface-container-low border border-outline-variant rounded-xl p-1">
            {(['ALL', 'ACTIVE', 'BLOCKED'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-3 py-1 rounded-lg text-[10px] font-bold transition-all ${
                  filterStatus === status 
                    ? 'bg-primary text-white shadow-lg' 
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
          
          <button 
            onClick={() => syncData()}
            disabled={isRefreshing}
            className="p-2 bg-surface-container hover:bg-surface-container-highest text-on-surface rounded-xl transition-all disabled:opacity-50 border border-outline-variant"
            title="Sincronizar com Motor C++"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low border-b border-outline-variant text-on-surface-variant uppercase tracking-wider text-[10px] font-bold">
                <th className="px-6 py-4">Informações do Cartão</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Configuração de Caos</th>
                <th className="px-6 py-4 text-right">Saldo Disponível</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filteredCards.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-outline italic text-sm">
                    {searchTerm ? 'Nenhum resultado para a busca.' : 'Nenhum cartão configurado no ambiente.'}
                  </td>
                </tr>
              ) : (
                filteredCards.map((card) => (
                  <tr key={card.id} className="hover:bg-surface-container transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${card.status === 'ACTIVE' ? 'bg-primary-container' : 'bg-surface-container'}`}>
                          <CreditCard className={`w-5 h-5 ${card.status === 'ACTIVE' ? 'text-primary' : 'text-outline'}`} />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-on-surface font-bold tracking-widest text-sm">{obscurePan(card.pan || '')}</span>
                          <span className="text-[10px] text-on-surface-variant uppercase mt-0.5">{card.cardNumber} • SIMULATOR</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <button 
                        onClick={() => handleToggleStatus(card)}
                        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-all focus:outline-none ${
                          card.status === 'ACTIVE' ? 'bg-success shadow-sm' : 'bg-surface-container-highest'
                        }`}
                      >
                        <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-all ${
                          card.status === 'ACTIVE' ? 'translate-x-5' : 'translate-x-1'
                        }`} />
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        {card.simulationDelay ? (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-warning-container text-warning border border-warning/40 text-[9px] font-bold">
                            <Clock className="w-2.5 h-2.5" /> {card.simulationDelay}ms
                          </span>
                        ) : null}
                        {card.forceResponseCode ? (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-error-container text-error border border-error/40 text-[9px] font-bold">
                            <AlertTriangle className="w-2.5 h-2.5" /> RC {card.forceResponseCode}
                          </span>
                        ) : (
                          <span className="text-[10px] text-outline uppercase">Standard</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex flex-col items-end">
                        <span className={`text-sm font-bold ${card.balance <= 0 ? 'text-error' : 'text-on-surface'}`}>
                          {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(card.balance)}
                        </span>
                        <button 
                          onClick={() => setSelectedCardForReload(card)}
                          disabled={card.status !== 'ACTIVE'}
                          className="text-[9px] text-primary hover:text-primary font-bold uppercase mt-1 transition-colors disabled:text-outline"
                        >
                          + Recarregar
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => setSelectedCardForEdit(card)}
                          className="p-2 text-on-surface-variant hover:text-primary hover:bg-primary-container rounded-lg transition-all"
                          title="Editar Configurações"
                        >
                          <Settings2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => setCardToDelete(card)}
                          className="p-2 text-on-surface-variant hover:text-error hover:bg-error-container rounded-lg transition-all"
                          title="Remover Cartão"
                        >
                          <Trash2 className="w-4 h-4" />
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

      {/* Modals Integration */}
      <EditCardModal 
        cardData={selectedCardForEdit} 
        isOpen={!!selectedCardForEdit} 
        onClose={() => {
          setSelectedCardForEdit(null);
          syncData();
        }} 
      />

      {/* Reload Modal */}
      {selectedCardForReload && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-scrim/40 backdrop-blur-md">
          <div className="bg-surface-container-lowest border border-outline-variant w-full max-w-md rounded-2xl shadow-2xl overflow-hidden font-mono">
            <div className="p-6 border-b border-outline-variant bg-surface-container-low flex items-center justify-between">
              <h3 className="text-lg font-bold text-on-surface flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-primary" />
                Recarga Rápida
              </h3>
              <button onClick={() => setSelectedCardForReload(null)} className="text-on-surface-variant hover:text-on-surface">
                <XCircle className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant">
                <label className="text-[10px] text-on-surface-variant uppercase font-bold block mb-1">Destino</label>
                <span className="text-on-surface font-bold tracking-widest">{obscurePan(selectedCardForReload.pan || '')}</span>
              </div>
              <div>
                <label className="text-[10px] text-on-surface-variant uppercase font-bold block mb-2">Valor da Recarga (R$)</label>
                <input 
                  type="number" 
                  step="0.01"
                  autoFocus
                  value={reloadAmount}
                  onChange={(e) => setReloadAmount(e.target.value)}
                  className="w-full bg-surface-container-low border border-outline-variant rounded-xl px-4 py-3 text-2xl font-bold text-primary outline-none focus:ring-1 focus:ring-primary/40"
                />
              </div>
              <div className="flex gap-3">
                <button onClick={() => setSelectedCardForReload(null)} className="flex-1 py-3 text-on-surface-variant font-bold text-sm">Cancelar</button>
                <button 
                  onClick={handleReload}
                  disabled={isReloading || !reloadAmount}
                  className="flex-1 py-3 bg-primary hover:bg-primary/90 text-white rounded-xl font-bold text-sm shadow-lg shadow-sm disabled:opacity-50"
                >
                  {isReloading ? 'Sincronizando...' : 'Confirmar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {cardToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-scrim/40 backdrop-blur-md">
          <div className="bg-surface-container-lowest border border-outline-variant w-full max-w-sm rounded-2xl p-6 text-center">
            <div className="w-16 h-16 bg-error-container rounded-full flex items-center justify-center mx-auto mb-4 border border-error/40">
              <Trash2 className="w-8 h-8 text-error" />
            </div>
            <h3 className="text-lg font-bold text-on-surface mb-2">Excluir Cartão?</h3>
            <p className="text-sm text-on-surface-variant mb-6">Esta ação removerá o cartão {obscurePan(cardToDelete.pan || '')} permanentemente do simulador.</p>
            <div className="flex gap-3">
              <button onClick={() => setCardToDelete(null)} className="flex-1 py-2.5 text-on-surface-variant font-bold text-sm">Cancelar</button>
              <button onClick={handleDelete} className="flex-1 py-2.5 bg-error hover:bg-error/90 text-white rounded-xl font-bold text-sm">Excluir</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
