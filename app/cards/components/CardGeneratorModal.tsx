'use client';

import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Wand2, X, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';

import { cardService } from '@/services/cardService';
import { binService } from '@/services/binService';

export default function CardGeneratorModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    binNumber: '',
    profile: 'APPROVER',
    cardNumber: ''
  });

  const { data: binOptions, isLoading: isBinsLoading } = useQuery({
    queryKey: ['bin-select-options'],
    queryFn: async () => {
      const data = await binService.getSelectOptions();
      return Array.isArray(data) ? data : [];
    },
    staleTime: 1000 * 60 * 5, // 5 minutos de cache
  });

  // Atualiza o valor inicial do select quando a API responde
  useEffect(() => {
    if (binOptions && binOptions.length > 0 && !formData.binNumber) {
      setFormData(prev => ({ ...prev, binNumber: binOptions[0].binPrefix }));
    }
  }, [binOptions, formData.binNumber]);

  const handleMagicGenerate = () => {
    if (!formData.binNumber) {
      toast.error('Selecione um BIN primeiro');
      return;
    }
    // Generate a random 10-digit number to append to the BIN
    const randomSuffix = Math.floor(Math.random() * 10000000000).toString().padStart(10, '0');
    setFormData(prev => ({ ...prev, cardNumber: prev.binNumber + randomSuffix }));
    toast.success('Número mágico gerado!');
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      await cardService.generateSmartCard({
        binPrefix: formData.binNumber,
        issuerId: 'ISS-001', // Harcoded for now as per prompt example payload, or could be a select
        profile: formData.profile
      });
      toast.success(`Smart Card gerado e injetado no ambiente!`);
      setIsOpen(false);
      router.refresh();
    } catch (error: any) {
      const errorMessage = error.message || error.error || 'Erro ao gerar Smart Card.';
      toast.error(errorMessage, {
        duration: 5000,
        icon: '⚠️'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-md font-medium transition-colors font-mono text-sm border border-primary/40 shadow-sm flex items-center gap-2"
      >
        <Wand2 className="w-4 h-4" />
        Gerar Smart Card
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-scrim/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4 overflow-y-auto">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl w-full max-w-md shadow-2xl overflow-hidden font-mono text-on-surface my-auto animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between p-4 border-b border-outline-variant bg-surface-container-low">
              <h3 className="text-lg font-bold text-on-surface flex items-center gap-2">
                <Wand2 className="w-5 h-5 text-primary" />
                Smart Card Generator
              </h3>
              <button onClick={() => setIsOpen(false)} className="text-on-surface-variant hover:text-on-surface">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div>
                <label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-2">
                  BIN (Prefixo) Dinâmico
                </label>
                <div className="relative">
                  <select 
                    value={formData.binNumber}
                    onChange={(e) => setFormData(prev => ({ ...prev, binNumber: e.target.value, cardNumber: '' }))}
                    disabled={isBinsLoading || !binOptions || binOptions.length === 0}
                    className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-4 py-2.5 focus:ring-1 focus:ring-primary/40 focus:border-primary outline-none transition-all text-sm disabled:opacity-70 disabled:cursor-not-allowed appearance-none"
                  >
                    {isBinsLoading ? (
                      <option value="">Carregando BINs do Servidor...</option>
                    ) : binOptions?.length === 0 ? (
                      <option value="">Nenhum BIN configurado no backend</option>
                    ) : (
                      binOptions?.map((bin: any) => (
                        <option key={bin.binPrefix} value={bin.binPrefix}>
                          {bin.binPrefix} - {bin.cardBrand} ({bin.productType})
                        </option>
                      ))
                    )}
                  </select>
                  {isBinsLoading && (
                    <Loader2 className="w-4 h-4 text-primary animate-spin absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  )}
                  {!isBinsLoading && (
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-on-surface-variant">
                      <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-2">
                  Perfil de Simulação
                </label>
                <select 
                  value={formData.profile}
                  onChange={(e) => setFormData(prev => ({ ...prev, profile: e.target.value }))}
                  className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-4 py-2.5 focus:ring-1 focus:ring-primary/40 focus:border-primary outline-none transition-all text-sm"
                >
                  <option value="APPROVER">Aprovador (Always 00)</option>
                  <option value="DECLINER">Negador de Saldo (Always 51)</option>
                  <option value="TIMEOUT">Timeout (Simula atraso na rede)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-2">
                  Número do Cartão
                </label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    required
                    value={formData.cardNumber}
                    onChange={(e) => setFormData(prev => ({ ...prev, cardNumber: e.target.value }))}
                    className="flex-1 bg-surface-container-low border border-outline-variant rounded-lg px-4 py-2.5 focus:ring-1 focus:ring-primary/40 focus:border-primary outline-none transition-all text-sm"
                    placeholder="Clique na varinha ->"
                  />
                  <button 
                    type="button" 
                    onClick={handleMagicGenerate}
                    disabled={!formData.binNumber}
                    className="bg-surface-container hover:bg-surface-container-highest border border-outline-variant text-primary p-2.5 rounded-lg transition-colors flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Varinha Mágica (Auto-Gerar)"
                  >
                    <Wand2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="pt-4 mt-6 border-t border-outline-variant flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 text-on-surface-variant hover:text-on-surface text-sm"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmitting || !formData.binNumber}
                  className="px-6 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg text-sm font-medium transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Injetando...' : 'Gerar e Injetar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
