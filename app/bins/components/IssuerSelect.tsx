'use client';

import { useQuery } from '@tanstack/react-query';
import { issuerService } from '@/services/issuerService';
import { AlertCircle, Loader2 } from 'lucide-react';
import { SelectHTMLAttributes, useEffect } from 'react';

interface IssuerSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  name?: string;
  onIssuersLoad?: (count: number) => void;
}

export default function IssuerSelect({ name = "issuerId", onIssuersLoad, ...props }: IssuerSelectProps) {
  const { data: issuers, isLoading, isError } = useQuery({
    queryKey: ['issuers'],
    queryFn: async () => {
      const data = await issuerService.getAll();
      return Array.isArray(data) ? data : [];
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  useEffect(() => {
    if (issuers) {
      onIssuersLoad?.(issuers.length);
    }
  }, [issuers, onIssuersLoad]);

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-slate-400 text-sm bg-slate-950 border border-slate-800 rounded-lg px-4 py-2">
        <Loader2 className="w-4 h-4 animate-spin text-purple-500" />
        Carregando emissores...
      </div>
    );
  }

  if (isError || !issuers) {
    return (
      <div className="flex items-center gap-2 text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-2">
        <AlertCircle className="w-4 h-4" />
        Erro ao carregar emissores.
      </div>
    );
  }

  if (issuers.length === 0) {
    return (
      <div className="flex flex-col gap-2">
        <select 
          name={name} 
          disabled 
          className="w-full bg-slate-950 border border-red-500/50 rounded-lg px-4 py-2 text-sm text-slate-500 cursor-not-allowed outline-none"
        >
          <option value="">Nenhum emissor encontrado</option>
        </select>
        <span className="text-xs text-red-400 font-medium">Nenhum emissor encontrado. Cadastre um primeiro na aba de Emissores.</span>
      </div>
    );
  }

  return (
    <select 
      name={name} 
      required
      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 focus:ring-1 focus:ring-purple-500 focus:border-purple-500 outline-none text-sm text-slate-200 transition-all hover:border-slate-700"
      {...props}
    >
      <option value="" disabled>Selecione um Emissor</option>
      {issuers.map((issuer: any) => (
        <option key={issuer.issuerId || issuer.id} value={issuer.issuerId || issuer.id}>
          {issuer.name} ({issuer.issuerId || issuer.id})
        </option>
      ))}
    </select>
  );
}
