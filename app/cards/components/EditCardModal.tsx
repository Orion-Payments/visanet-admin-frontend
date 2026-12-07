'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/types';
import { X, Save, AlertCircle, Zap } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { cardService } from '@/services/cardService';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { ResponseCodeSelect } from './ResponseCodeSelect';

interface EditCardModalProps {
  cardData: Card | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function EditCardModal({ cardData, isOpen, onClose }: EditCardModalProps) {
  const queryClient = useQueryClient();
  const router = useRouter();

  const [balance, setBalance] = useState('0,00');
  const [isActive, setIsActive] = useState(false);
  const [profile, setProfile] = useState('');
  const [responseCode, setResponseCode] = useState('');
  const [delay, setDelay] = useState(0);

  useEffect(() => {
    if (cardData && isOpen) {
      setBalance(cardData.balance?.toFixed(2).replace('.', ',') || '0,00');
      setIsActive(cardData.status === 'ACTIVE');
      setProfile(cardData.profile === 'STANDARD' ? '' : (cardData.profile || ''));
      setResponseCode(cardData.forceResponseCode || '');
      setDelay(cardData.simulationDelay || 0);
    }
  }, [cardData, isOpen]);

  const mutation = useMutation({
    mutationFn: async (payload: any) => {
      if (!cardData?.id) throw new Error("ID do cartão não encontrado");
      return cardService.update(cardData.id, payload);
    },
    onSuccess: () => {
      toast.success('Cartão atualizado com sucesso!');
      queryClient.invalidateQueries({ queryKey: ['cards'] });
      router.refresh(); 
      onClose();
    },
    onError: (error: any) => {
      const errorMessage = error.message || error.error || 'Falha ao atualizar o cartão';
      toast.error(errorMessage, {
        duration: 5000,
        icon: '⚠️'
      });
    }
  });

  const handleBalanceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, ''); // Somente números
    if (!val) val = '0';
    const num = (parseInt(val, 10) / 100).toFixed(2);
    setBalance(num.replace('.', ','));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const rawBalance = parseFloat(balance.replace(',', '.'));

    const payload = {
      availableLimit: rawBalance,
      active: isActive,
      profile: profile || null,
      // Envia configurações manuais APENAS se nenhum perfil estiver selecionado
      forceResponseCode: profile === '' ? (responseCode || null) : null,
      simulationDelay: profile === '' ? delay : null
    };

    mutation.mutate(payload);
  };

  if (!isOpen || !cardData) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-scrim/40 backdrop-blur-sm">
      <div className="bg-surface-container-lowest border border-outline-variant w-full max-w-xl rounded-2xl shadow-sm overflow-hidden flex flex-col font-mono text-on-surface">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-outline-variant bg-surface-container-low">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-secondary-container rounded-lg">
              <Zap className="w-5 h-5 text-secondary" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-on-surface">Editor Contextual</h2>
              <p className="text-xs text-on-surface-variant">Cartão {cardData.cardNumber}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-container rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-visible max-h-[90vh]">
          
          <div className="grid grid-cols-2 gap-6">
            {/* Balance */}
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-2 font-bold">
                Saldo Disponível
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant font-medium">R$</span>
                <input 
                  type="text" 
                  value={balance}
                  onChange={handleBalanceChange}
                  className="w-full bg-surface-container-low border border-outline-variant rounded-lg pl-10 pr-4 py-2.5 text-on-surface outline-none focus:ring-1 focus:ring-secondary/40 focus:border-secondary transition-all font-medium"
                />
              </div>
            </div>

            {/* Status Toggle */}
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-2 font-bold">
                Status do Cartão
              </label>
              <div 
                className="flex items-center gap-3 mt-1 cursor-pointer"
                onClick={() => setIsActive(!isActive)}
              >
                <div className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${isActive ? 'bg-success' : 'bg-surface-container-highest'}`}>
                  <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${isActive ? 'translate-x-6' : 'translate-x-1'}`} />
                </div>
                <span className={`text-sm font-bold ${isActive ? 'text-success' : 'text-on-surface-variant'}`}>
                  {isActive ? 'ACTIVE' : 'BLOCKED'}
                </span>
              </div>
            </div>
          </div>

          <div className="h-px w-full bg-surface-container my-2"></div>

          {/* Profile */}
          <div>
            <label className="block text-xs uppercase tracking-wider text-secondary mb-2 font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4" /> Configuração de Caos
            </label>
            <p className="text-xs text-on-surface-variant mb-4">Modifique as propriedades para testar como o motor C++ lida com cenários anômalos.</p>

            <div className="space-y-5">
              <div>
                <label className="block text-xs text-on-surface-variant mb-1">Perfil do Simulação</label>
                <select 
                  value={profile}
                  onChange={(e) => setProfile(e.target.value)}
                  className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-3 py-2 text-sm text-on-surface outline-none focus:border-secondary transition-colors"
                >
                  <option value="">Nenhum (Configuração Manual)</option>
                  <option value="APPROVER">Aprovador Nato</option>
                  <option value="DECLINER">Negador Oculto</option>
                  <option value="TIMEOUT">Gerador de Timeout</option>
                </select>
              </div>

              {/* Condicional para configurações manuais */}
              {profile === '' && (
                <div className="p-4 bg-surface-container-low border border-outline-variant rounded-lg space-y-4">
                  <div>
                    <label className="block text-xs text-on-surface-variant mb-1">Force Response Code</label>
                    <ResponseCodeSelect 
                      value={responseCode}
                      onChange={setResponseCode}
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-end mb-2">
                      <label className="block text-xs text-on-surface-variant">Latência Injetada (Delay)</label>
                      <span className="text-sm font-bold text-warning">{delay} ms</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" 
                      max="30000" 
                      step="500"
                      value={delay}
                      onChange={(e) => setDelay(parseInt(e.target.value, 10))}
                      className="w-full h-2 bg-surface-container rounded-lg appearance-none cursor-pointer accent-warning"
                    />
                    <div className="flex justify-between text-[10px] text-outline mt-1 font-sans">
                      <span>0s</span>
                      <span>15s</span>
                      <span>30s (Timeout Crítico)</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-6 border-t border-outline-variant flex justify-end gap-3">
            <button 
              type="button" 
              onClick={onClose}
              className="px-5 py-2.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors text-sm font-medium"
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              disabled={mutation.isPending}
              className="px-6 py-2.5 rounded-lg bg-secondary hover:bg-secondary/90 text-white flex items-center gap-2 text-sm font-bold shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {mutation.isPending ? 'Salvando...' : <><Save className="w-4 h-4" /> Salvar Alterações</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
