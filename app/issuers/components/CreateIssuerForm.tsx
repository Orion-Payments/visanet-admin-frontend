'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { issuerService } from '@/services/issuerService';

export default function CreateIssuerForm() {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const formData = new FormData(e.currentTarget);
    const endpointConfigStr = formData.get('endpointConfig') as string;
    let endpointConfig = null;
    
    if (endpointConfigStr && endpointConfigStr.trim()) {
      try {
        endpointConfig = JSON.parse(endpointConfigStr);
      } catch (err) {
        toast.error('Configuração de Endpoint precisa ser um JSON válido.');
        setIsSubmitting(false);
        return;
      }
    }

    const data = {
      issuerId: formData.get('issuerId'),
      name: formData.get('name'),
      handlerType: formData.get('handlerType'),
      endpointConfig: endpointConfig,
      isOnline: true
    };

    try {
      await issuerService.create(data);
      toast.success('Emissor cadastrado com sucesso!');
      setIsOpen(false);
      router.refresh();
    } catch (error: any) {
      toast.error(error.message || 'Erro ao cadastrar emissor.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="bg-secondary hover:bg-secondary/90 text-white px-5 py-2.5 rounded-md font-medium transition-colors font-mono text-sm border border-secondary/40 shadow-sm"
      >
        Novo Emissor
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-scrim/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 w-full max-w-md shadow-2xl font-mono">
            <h3 className="text-lg font-bold mb-4 text-on-surface">Cadastrar Emissor</h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-1">
                  Nome da Instituição
                </label>
                <input 
                  type="text" 
                  name="name" 
                  required
                  className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-4 py-2 focus:ring-1 focus:ring-secondary/40 focus:border-secondary hover:border-outline-variant outline-none text-sm text-on-surface transition-all"
                  placeholder="Ex: Banco Alpha"
                />
              </div>
              
              <div>
                <label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-1">
                  ID do Emissor
                </label>
                <input 
                  type="text" 
                  name="issuerId" 
                  required
                  className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-4 py-2 focus:ring-1 focus:ring-secondary/40 focus:border-secondary hover:border-outline-variant outline-none text-sm text-on-surface uppercase transition-all"
                  placeholder="Ex: ORION_ISS"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-1">
                  Tipo de Handler
                </label>
                <select 
                  name="handlerType" 
                  required
                  className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-4 py-2 focus:ring-1 focus:ring-secondary/40 focus:border-secondary hover:border-outline-variant outline-none text-sm text-on-surface transition-all"
                >
                  <option value="KAFKA">KAFKA</option>
                  <option value="ISSUER_LOCAL">Local</option>
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-1">
                  Configuração de Endpoint (JSON)
                </label>
                <textarea 
                  name="endpointConfig" 
                  rows={3}
                  className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-4 py-2 focus:ring-1 focus:ring-secondary/40 focus:border-secondary hover:border-outline-variant outline-none text-sm text-on-surface font-mono transition-all"
                  placeholder='{"url": "http://localhost:8080"}'
                />
              </div>

              <div className="pt-4 mt-6 border-t border-outline-variant flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 text-on-surface-variant hover:text-on-surface text-sm transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="px-6 py-2 bg-secondary hover:bg-secondary/90 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? 'Salvando...' : 'Cadastrar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
