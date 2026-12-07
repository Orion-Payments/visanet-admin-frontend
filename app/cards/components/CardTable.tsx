'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/types';
import toast from 'react-hot-toast';
import { Skull, ShieldAlert, CheckCircle2, Clock, Edit2, Trash2 } from 'lucide-react';
import { CopyButton } from '@/components/CopyButton';
import EditCardModal from './EditCardModal';
import { useRouter } from 'next/navigation';
import { cardService } from '@/services/cardService';

export default function CardTable({ initialCards }: { initialCards: Card[] }) {
  const [cards, setCards] = useState<Card[]>(initialCards);
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const router = useRouter();
  
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10; // Exibindo 10 cartões por página conforme solicitado

  const [cardToDelete, setCardToDelete] = useState<{id: string, cardNumberMasked: string} | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    setCards(initialCards);
    const newTotalPages = Math.ceil(initialCards.length / itemsPerPage);
    if (currentPage > newTotalPages && newTotalPages > 0) {
      setCurrentPage(newTotalPages);
    }
  }, [initialCards, currentPage, itemsPerPage]);

  const totalPages = Math.max(1, Math.ceil(cards.length / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedCards = cards.slice(startIndex, startIndex + itemsPerPage);

  const maskCard = (num: string) => {
    if (!num || num.length < 12) return num;
    return num.replace(/^(\d{6})\d+(\d{4})$/, "$1******$2");
  };

  const confirmDelete = async () => {
    if (!cardToDelete) return;
    setIsDeleting(true);
    try {
      await cardService.delete(cardToDelete.id);
      toast.success('Cartão excluído com sucesso!');
      router.refresh(); // Força o servidor a recarregar a lista
      setCardToDelete(null);
    } catch (error: any) {
      toast.error(error.message || 'Erro ao excluir o cartão.');
    } finally {
      setIsDeleting(false);
    }
  };

  const getProfileIcon = (profile?: string) => {
    switch (profile) {
      case 'APPROVER': return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case 'DECLINER': return <ShieldAlert className="w-4 h-4 text-red-500" />;
      case 'TIMEOUT': return <Clock className="w-4 h-4 text-amber-500" />;
      default: return null;
    }
  };

  return (
    <>
      <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse font-mono text-sm">
            <thead>
              <tr className="bg-slate-950/50 border-b border-slate-800 text-slate-500 uppercase tracking-wider text-xs">
                <th className="px-6 py-4">Card Number</th>
                <th className="px-6 py-4">Tipo</th>
                <th className="px-6 py-4">Profile</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Balance</th>
                <th className="px-6 py-4">Chaos Config</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {paginatedCards.map((card) => (
                <tr key={card.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-300 flex flex-col">
                    <div className="flex items-center gap-2">
                      {maskCard(card.cardNumber)}
                      <CopyButton value={card.cardNumber} />
                    </div>
                    <span className="text-xs text-slate-600 mt-1">{card.cardholderName}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-slate-800 text-slate-300 border border-slate-700 shadow-sm uppercase">
                      {card.productType}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {getProfileIcon(card.profile)}
                      <span className="text-slate-400">{card.profile || 'STANDARD'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-bold ${
                      card.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                      card.status === 'BLOCKED' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                      'bg-slate-500/10 text-slate-400 border border-slate-500/20'
                    }`}>
                      {card.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-400">
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(card.balance)}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1">
                      {card.forceResponseCode && (
                        <span className="inline-flex w-fit bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-0.5 rounded text-[10px] font-bold">
                          RC FORÇADO: {card.forceResponseCode}
                        </span>
                      )}
                      {card.simulationDelay ? (
                        <span className="inline-flex w-fit bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-0.5 rounded text-[10px] font-bold">
                          DELAY: {card.simulationDelay}ms
                        </span>
                      ) : null}
                      {!card.forceResponseCode && !card.simulationDelay && (
                        <span className="text-slate-600 text-xs">Nenhum</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => setSelectedCard(card)}
                        className="p-2 text-slate-400 hover:text-purple-400 hover:bg-purple-500/10 rounded-lg transition-colors border border-transparent hover:border-purple-500/20"
                        title="Editar / Configurar Caos"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => setCardToDelete({ id: card.id, cardNumberMasked: maskCard(card.cardNumber) })}
                        className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors border border-transparent hover:border-red-500/20"
                        title="Excluir Cartão"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {paginatedCards.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                    Nenhum cartão simulado encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-slate-800 bg-slate-950/50">
            <span className="text-sm text-slate-500">
              Mostrando <span className="font-medium text-slate-300">{startIndex + 1}</span> a <span className="font-medium text-slate-300">{Math.min(startIndex + itemsPerPage, cards.length)}</span> de <span className="font-medium text-slate-300">{cards.length}</span> cartões
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1.5 text-sm rounded-md bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Anterior
              </button>
              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentPage(i + 1)}
                    className={`w-8 h-8 flex items-center justify-center rounded-md text-sm transition-colors ${
                      currentPage === i + 1 
                        ? 'bg-purple-600 text-white font-bold shadow-[0_0_10px_rgba(168,85,247,0.3)]' 
                        : 'bg-slate-900 border border-slate-800 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1.5 text-sm rounded-md bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Próximo
              </button>
            </div>
          </div>
        )}
      </div>

      <EditCardModal 
        cardData={selectedCard} 
        isOpen={!!selectedCard} 
        onClose={() => setSelectedCard(null)} 
      />

      {/* Delete Confirmation Premium Modal */}
      {cardToDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl shadow-[0_0_50px_rgba(239,68,68,0.15)] overflow-hidden flex flex-col font-mono text-slate-300">
            <div className="p-6">
              <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mb-5 border border-red-500/20">
                <Trash2 className="w-6 h-6 text-red-500" />
              </div>
              <h2 className="text-xl font-bold text-slate-100 mb-2">Excluir Cartão Simulado?</h2>
              <p className="text-slate-400 text-sm leading-relaxed mb-6">
                Você está prestes a excluir permanentemente o cartão <span className="text-slate-200 font-bold">{cardToDelete.cardNumberMasked}</span> do ambiente. 
                Esta ação é irreversível e afetará os testes dependentes deste cartão.
              </p>
              
              <div className="flex justify-end gap-3 pt-2">
                <button 
                  type="button" 
                  onClick={() => setCardToDelete(null)}
                  disabled={isDeleting}
                  className="px-5 py-2.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors text-sm font-medium disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button 
                  onClick={confirmDelete}
                  disabled={isDeleting}
                  className="px-6 py-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-white flex items-center gap-2 text-sm font-bold shadow-[0_0_15px_rgba(239,68,68,0.3)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isDeleting ? 'Excluindo...' : 'Sim, Excluir Cartão'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
