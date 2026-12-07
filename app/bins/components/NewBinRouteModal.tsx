'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { Plus, X } from 'lucide-react';
import { binService } from '@/services/binService';
import IssuerSelect from './IssuerSelect';

export default function NewBinRouteModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [binError, setBinError] = useState('');
  const [binNumber, setBinNumber] = useState('');
  const [selectedIssuer, setSelectedIssuer] = useState('');
  const [hasIssuers, setHasIssuers] = useState(false);
  const router = useRouter();

  const handleBinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, ''); // Apenas números
    if (val.length <= 10) { // Bloqueia mais de 10
      setBinNumber(val);
      setBinError('');
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    // Validação estrita de 6 ou 8 dígitos
    if (binNumber.length !== 6 && binNumber.length !== 8) {
      setBinError('O BIN deve ter exatamente 6 ou 8 dígitos numéricos.');
      return;
    }

    setIsSubmitting(true);
    
    const formData = new FormData(e.currentTarget);
    const data = {
      binPrefix: binNumber,
      issuerId: formData.get('issuerId'),
      cardBrand: "VISA", 
      productType: formData.get('cardType'),
      countryCode: "BRA",
      routeTarget: formData.get('routeTarget')
    };

    try {
      await binService.create(data);
      toast.success('BIN configurado com sucesso!');
      setIsOpen(false);
      setBinNumber('');
      setSelectedIssuer('');
      router.refresh();
    } catch (error: any) {
      toast.error(error.message || 'Erro ao configurar BIN.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="bg-purple-600 hover:bg-purple-500 text-white px-5 py-2.5 rounded-md font-medium transition-colors font-mono text-sm border border-purple-500/50 flex items-center gap-2 shadow-[0_0_15px_rgba(168,85,247,0.3)]"
      >
        <Plus className="w-4 h-4" />
        Configurar Novo BIN
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-md shadow-2xl overflow-hidden font-mono text-slate-300">
            <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-950/50">
              <h3 className="text-lg font-bold text-slate-100">Novo BIN Route</h3>
              <button onClick={() => setIsOpen(false)} className="text-slate-500 hover:text-slate-300 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-500 mb-1">
                  Número do BIN
                </label>
                <input 
                  type="text" 
                  name="binNumber" 
                  required
                  value={binNumber}
                  onChange={handleBinChange}
                  placeholder="6 ou 8 dígitos numéricos"
                  className={`w-full bg-slate-950 border rounded-lg px-4 py-2 outline-none text-sm text-slate-200 transition-all ${
                    binError ? 'border-red-500 focus:ring-1 focus:ring-red-500' : 'border-slate-800 focus:ring-1 focus:ring-purple-500 focus:border-purple-500 hover:border-slate-700'
                  }`}
                />
                {binError && <p className="text-red-500 text-xs mt-1">{binError}</p>}
              </div>
              
              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-500 mb-1">
                  ID do Emissor (Integração Dinâmica)
                </label>
                <IssuerSelect 
                  name="issuerId" 
                  value={selectedIssuer}
                  onChange={(e) => setSelectedIssuer(e.target.value)}
                  onIssuersLoad={(count) => setHasIssuers(count > 0)}
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-500 mb-1">
                  Tipo de Cartão
                </label>
                <select 
                  name="cardType" 
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 focus:ring-1 focus:ring-purple-500 focus:border-purple-500 hover:border-slate-700 outline-none text-sm text-slate-200 transition-all"
                >
                  <option value="CREDIT">Crédito</option>
                  <option value="DEBIT">Débito</option>
                  <option value="PREPAID">Pré-pago</option>
                </select>
              </div>
              
              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-500 mb-1">
                  Routing Target
                </label>
                <input 
                  type="text" 
                  name="routeTarget" 
                  required
                  placeholder="ex: KAFKA-TOPIC-A"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 focus:ring-1 focus:ring-purple-500 focus:border-purple-500 hover:border-slate-700 outline-none text-sm uppercase text-slate-200 transition-all"
                />
              </div>

              <div className="pt-4 mt-6 border-t border-slate-800 flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 text-slate-400 hover:text-slate-200 text-sm transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmitting || !selectedIssuer || !hasIssuers}
                  className="px-6 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Salvando...' : 'Salvar Rota'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
