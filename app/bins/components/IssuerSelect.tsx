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
      <div className="flex items-center gap-2 text-on-surface-variant text-sm bg-surface-container-low border border-outline-variant rounded-lg px-4 py-2">
        <Loader2 className="w-4 h-4 animate-spin text-secondary" />
        Carregando emissores...
      </div>
    );
  }

  if (isError || !issuers) {
    return (
      <div className="flex items-center gap-2 text-error text-sm bg-error-container border border-error/40 rounded-lg px-4 py-2">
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
          className="w-full bg-surface-container-low border border-error/40 rounded-lg px-4 py-2 text-sm text-on-surface-variant cursor-not-allowed outline-none"
        >
          <option value="">Nenhum emissor encontrado</option>
        </select>
        <span className="text-xs text-error font-medium">Nenhum emissor encontrado. Cadastre um primeiro na aba de Emissores.</span>
      </div>
    );
  }

  return (
    <select 
      name={name} 
      required
      className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-4 py-2 focus:ring-1 focus:ring-secondary/40 focus:border-secondary outline-none text-sm text-on-surface transition-all hover:border-outline-variant"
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
