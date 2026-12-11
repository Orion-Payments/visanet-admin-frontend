'use client';

import { useState, useEffect } from 'react';
import { Issuer } from '@/types';
import { issuerService } from '@/services/issuerService';
import toast from 'react-hot-toast';

export default function IssuerTable({ initialIssuers }: { initialIssuers: Issuer[] }) {
  const [issuers, setIssuers] = useState<Issuer[]>(initialIssuers);

  useEffect(() => {
    setIssuers(initialIssuers);
  }, [initialIssuers]);

  const toggleStatus = async (issuer: Issuer) => {
    try {
      const updatedIssuer = await issuerService.toggleStatus(issuer.issuerId) as unknown as Issuer; // interceptor devolve response.data
      setIssuers(issuers.map(i => i.issuerId === issuer.issuerId ? { ...i, isOnline: updatedIssuer.isOnline } : i));
      toast.success(`Emissor ${issuer.name} agora está ${updatedIssuer.isOnline ? 'Online' : 'Offline'}`);
    } catch (error: any) {
      toast.error(error.message || 'Erro ao atualizar status do emissor');
    }
  };

  return (
    <div className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant overflow-hidden mt-6">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-surface-container-low border-b border-outline-variant text-xs uppercase tracking-wider text-on-surface-variant">
              <th className="px-6 py-4 font-medium">Nome do Emissor</th>
              <th className="px-6 py-4 font-medium">ID do Emissor</th>
              <th className="px-6 py-4 font-medium">Handler</th>
              <th className="px-6 py-4 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {issuers.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-on-surface-variant">
                  Nenhum emissor cadastrado.
                </td>
              </tr>
            ) : (
              issuers.map((issuer) => (
                <tr key={issuer.issuerId} className="hover:bg-surface-container transition-colors">
                  <td className="px-6 py-4 font-medium text-on-surface">{issuer.name}</td>
                  <td className="px-6 py-4 text-on-surface-variant font-mono text-sm">{issuer.issuerId}</td>
                  <td className="px-6 py-4 text-on-surface-variant">
                    <span className="px-2 py-1 bg-surface-container border border-outline-variant rounded text-xs font-medium text-on-surface">
                      {issuer.handlerType}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${issuer.isOnline ? 'bg-success-container text-success border-success/40' : 'bg-surface-container text-on-surface-variant border-outline-variant'}`}>
                        {issuer.isOnline ? 'Online' : 'Offline'}
                      </span>
                      <button 
                        onClick={() => toggleStatus(issuer)}
                        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${issuer.isOnline ? 'bg-secondary' : 'bg-surface-container-highest'}`}
                      >
                        <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${issuer.isOnline ? 'translate-x-4' : 'translate-x-1'}`} />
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
  );
}
