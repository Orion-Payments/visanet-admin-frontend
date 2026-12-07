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
        className="bg-purple-600 hover:bg-purple-500 text-white px-5 py-2.5 rounded-md font-medium transition-colors font-mono text-sm border border-purple-500/50 shadow-[0_0_15px_rgba(168,85,247,0.3)]"
      >
        Novo Emissor
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 w-full max-w-md shadow-2xl font-mono">
            <h3 className="text-lg font-bold mb-4 text-slate-100">Cadastrar Emissor</h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-500 mb-1">
                  Nome da Instituição
                </label>
                <input 
                  type="text" 
                  name="name" 
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 focus:ring-1 focus:ring-purple-500 focus:border-purple-500 hover:border-slate-700 outline-none text-sm text-slate-200 transition-all"
                  placeholder="Ex: Banco Alpha"
                />
              </div>
              
              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-500 mb-1">
                  ID do Emissor
                </label>
                <input 
                  type="text" 
                  name="issuerId" 
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 focus:ring-1 focus:ring-purple-500 focus:border-purple-500 hover:border-slate-700 outline-none text-sm text-slate-200 uppercase transition-all"
                  placeholder="Ex: ORION_ISS"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-500 mb-1">
                  Tipo de Handler
                </label>
                <select 
                  name="handlerType" 
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 focus:ring-1 focus:ring-purple-500 focus:border-purple-500 hover:border-slate-700 outline-none text-sm text-slate-200 transition-all"
                >
                  <option value="KAFKA">KAFKA</option>
                  <option value="ISSUER_LOCAL">Local</option>
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-500 mb-1">
                  Configuração de Endpoint (JSON)
                </label>
                <textarea 
                  name="endpointConfig" 
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 focus:ring-1 focus:ring-purple-500 focus:border-purple-500 hover:border-slate-700 outline-none text-sm text-slate-200 font-mono transition-all"
                  placeholder='{"url": "http://localhost:8080"}'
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
                  disabled={isSubmitting}
                  className="px-6 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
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
