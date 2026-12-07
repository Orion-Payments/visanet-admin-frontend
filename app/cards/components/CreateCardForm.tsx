'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

export default function CreateCardForm() {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const formData = new FormData(e.currentTarget);
    const data = {
      cardholderName: formData.get('cardholderName'),
      binNumber: formData.get('binNumber'),
    };

    try {
      const response = await fetch('/api/cards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error('Failed to create card');
      
      toast.success('Cartão gerado com sucesso!');
      setIsOpen(false);
      router.refresh(); // Refresh the page to load new data
    } catch (error) {
      toast.error('Erro ao gerar cartão. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg font-medium transition-colors"
      >
        Novo Cartão
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-scrim/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl">
            <h3 className="text-xl font-semibold mb-4 text-outline">Gerar Novo Cartão</h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="cardholderName" className="block text-sm font-medium text-outline mb-1">
                  Nome do Titular
                </label>
                <input 
                  type="text" 
                  id="cardholderName" 
                  name="cardholderName" 
                  required 
                  className="w-full border border-outline rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/40"
                  placeholder="Ex: João Silva"
                />
              </div>
              
              <div>
                <label htmlFor="binNumber" className="block text-sm font-medium text-outline mb-1">
                  BIN (6 dígitos)
                </label>
                <input 
                  type="text" 
                  id="binNumber" 
                  name="binNumber" 
                  required
                  maxLength={6}
                  pattern="[0-9]{6}"
                  className="w-full border border-outline rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/40"
                  placeholder="Ex: 411111"
                />
              </div>

              <div className="flex gap-3 justify-end mt-6">
                <button 
                  type="button" 
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 text-on-surface-variant hover:bg-surface-container rounded-lg font-medium transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? 'Gerando...' : 'Gerar Cartão'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
