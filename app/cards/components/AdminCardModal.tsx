'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { CreditCard, X, Save, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cardService } from '@/services/cardService';

export default function AdminCardModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const [formData, setFormData] = useState({
    cardNumber: '',
    issuerId: 'ORION_ISS',
    balance: '1000.00',
    dailyLimit: '5000.00',
    active: true,
    simulationDelay: '0',
    forceResponseCode: ''
  });

  const handleOpen = () => {
    setIsOpen(true);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    
    try {
      await cardService.create({
        binPrefix: formData.cardNumber.substring(0, 6),
        pan: formData.cardNumber,
        issuerId: formData.issuerId,
        balance: parseFloat(formData.balance),
        dailyLimit: parseFloat(formData.dailyLimit),
        delayMs: parseInt(formData.simulationDelay) || 0,
        forceResponse: formData.forceResponseCode || null
      });
      toast.success('Cartão físico cadastrado com sucesso!');
      setIsOpen(false);
      setFormData({
        cardNumber: '',
        issuerId: 'ORION_ISS',
        balance: '1000.00',
        dailyLimit: '5000.00',
        active: true,
        simulationDelay: '0',
        forceResponseCode: ''
      });
      router.refresh();
    } catch (err: any) {
      const errorMessage = err.message || err.error || 'Erro inesperado ao cadastrar cartão.';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <button 
        onClick={handleOpen}
        className="bg-secondary hover:bg-secondary/90 text-white px-5 py-2.5 rounded-md font-medium transition-colors font-mono text-sm border border-secondary/40 shadow-sm flex items-center gap-2"
      >
        <CreditCard className="w-4 h-4" />
        Cadastrar Cartão Físico
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-scrim/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4 overflow-y-auto">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl w-full max-w-2xl shadow-2xl overflow-hidden font-mono text-on-surface my-auto animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between p-4 border-b border-outline-variant bg-surface-container-low">
              <h3 className="text-lg font-bold text-on-surface flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-secondary" />
                Administração de Cartões
              </h3>
              <button onClick={() => setIsOpen(false)} className="text-on-surface-variant hover:text-on-surface transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {error && (
                <div className="bg-error-container border border-error/40 text-error p-3 rounded-lg text-xs flex items-center gap-2 animate-pulse">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Coluna 1: Info Básica */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-2 font-bold">
                      PAN (Número do Cartão)
                    </label>
                    <input 
                      type="text" 
                      required
                      maxLength={16}
                      pattern="[0-9]{16}"
                      value={formData.cardNumber}
                      onChange={(e) => setFormData(prev => ({ ...prev, cardNumber: e.target.value.replace(/\D/g, '') }))}
                      className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-4 py-2.5 focus:ring-1 focus:ring-secondary/40 focus:border-secondary outline-none transition-all text-sm placeholder:text-outline"
                      placeholder="Ex: 4111111111111111"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-2 font-bold">
                      Emissor (Issuer)
                    </label>
                    <select 
                      value={formData.issuerId}
                      onChange={(e) => setFormData(prev => ({ ...prev, issuerId: e.target.value }))}
                      className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-4 py-2.5 focus:ring-1 focus:ring-secondary/40 focus:border-secondary outline-none transition-all text-sm"
                    >
                      <option value="ORION_ISS">ORION_ISS</option>
                      <option value="SIMULATOR_ISS">SIMULATOR_ISS</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-2 font-bold">
                        Saldo Inicial (R$)
                      </label>
                      <input 
                        type="number" 
                        step="0.01"
                        required
                        value={formData.balance}
                        onChange={(e) => setFormData(prev => ({ ...prev, balance: e.target.value }))}
                        className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-4 py-2.5 focus:ring-1 focus:ring-secondary/40 focus:border-secondary outline-none transition-all text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-2 font-bold">
                        Limite Diário (R$)
                      </label>
                      <input 
                        type="number" 
                        step="0.01"
                        required
                        value={formData.dailyLimit}
                        onChange={(e) => setFormData(prev => ({ ...prev, dailyLimit: e.target.value }))}
                        className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-4 py-2.5 focus:ring-1 focus:ring-secondary/40 focus:border-secondary outline-none transition-all text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Coluna 2: Caos & Status */}
                <div className="space-y-4">
                  <div className="p-5 rounded-xl border border-outline-variant bg-surface-container-low shadow-inner">
                    <label className="flex items-center justify-between cursor-pointer">
                      <span className="text-sm font-bold text-on-surface uppercase tracking-wider flex items-center gap-2">
                        Status do Cartão
                      </span>
                      <div className="relative">
                        <input 
                          type="checkbox" 
                          className="sr-only"
                          checked={formData.active}
                          onChange={(e) => setFormData(prev => ({ ...prev, active: e.target.checked }))}
                        />
                        <div className={`block w-12 h-7 rounded-full transition-colors ${formData.active ? 'bg-success' : 'bg-surface-container-highest'}`}></div>
                        <div className={`dot absolute left-1 top-1 bg-white w-5 h-5 rounded-full transition-transform ${formData.active ? 'transform translate-x-5' : ''}`}></div>
                      </div>
                    </label>
                    <p className="text-xs text-on-surface-variant mt-2">Define se o cartão está apto a transacionar no simulador.</p>
                  </div>

                  <div className="p-5 rounded-xl border border-warning/40 bg-warning-container shadow-inner">
                    <h4 className="text-xs uppercase tracking-wider text-warning font-bold mb-4 flex items-center gap-2">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-warning opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-warning"></span>
                      </span>
                      Configuração de Caos
                    </h4>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-2 font-bold">
                          Delay de Simulação (ms)
                        </label>
                        <input 
                          type="number" 
                          value={formData.simulationDelay}
                          onChange={(e) => setFormData(prev => ({ ...prev, simulationDelay: e.target.value }))}
                          className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-4 py-2.5 focus:ring-1 focus:ring-warning/40 focus:border-warning outline-none transition-all text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-2 font-bold">
                          Forçar Código de Resposta
                        </label>
                        <select 
                          value={formData.forceResponseCode}
                          onChange={(e) => setFormData(prev => ({ ...prev, forceResponseCode: e.target.value }))}
                          className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-4 py-2.5 focus:ring-1 focus:ring-warning/40 focus:border-warning outline-none transition-all text-sm"
                        >
                          <option value="">(Nenhum / Dinâmico)</option>
                          <option value="00">00 - Aprovado</option>
                          <option value="51">51 - Saldo Insuficiente</option>
                          <option value="05">05 - Não Honrar</option>
                          <option value="54">54 - Cartão Vencido</option>
                          <option value="91">91 - Fora do Ar</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-5 mt-6 border-t border-outline-variant flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsOpen(false)}
                  className="px-5 py-2.5 text-on-surface-variant hover:text-on-surface text-sm font-medium transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmitting || formData.cardNumber.length !== 16}
                  className="px-6 py-2.5 bg-secondary hover:bg-secondary/90 text-white rounded-lg text-sm font-bold transition-colors shadow-sm disabled:opacity-50 disabled:shadow-none flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  {isSubmitting ? 'Salvando...' : 'Salvar Cartão'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
