import { NetworkLog } from '@/types';
import NetworkLogTable from './components/NetworkLogTable';
import { Terminal } from 'lucide-react';
import { transactionService } from '@/services/transactionService';
import { getFriendlyErrorMessage } from '@/lib/error-handler';

// Busca o log na renderização: sem isto o Next gera a página no build (sem backend) e o HTML estático fica com
// "Falha na comunicação com a API" para sempre. Igual a bins e issuers.
export const dynamic = 'force-dynamic';

export default async function NetworkLogPage() {
  let initialLogs: NetworkLog[] = [];
  let error = null;

  try {
    const data = await transactionService.getReadableLogs();
    if (Array.isArray(data)) {
      initialLogs = data;
    } else {
      error = "A API retornou um formato inválido (provavelmente a página de Login do Spring Security interceptou a requisição).";
      initialLogs = [];
    }
  } catch (e: any) {
    error = getFriendlyErrorMessage(e);
    initialLogs = [];
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="border-b border-outline-variant pb-6 mb-8">
        <h1 className="text-2xl font-bold text-on-surface flex items-center gap-3 font-mono">
          <Terminal className="w-6 h-6 text-success" />
          Live Feed ISO 8583
        </h1>
        <p className="text-on-surface-variant font-mono text-sm mt-1">Monitoramento em tempo real de requisições de autorização.</p>
      </div>

      {error && (
        <div className="bg-error-container border border-error/40 text-error rounded-lg p-4 font-mono text-sm">
          <p className="font-bold flex items-center gap-2">
            <Terminal className="w-4 h-4" /> ERROR: FALHA NA COMUNICAÇÃO COM A API
          </p>
          <p className="mt-1">Não foi possível carregar o log do backend. Tabela vazia. ({error})</p>
        </div>
      )}

      <NetworkLogTable initialLogs={initialLogs} />
    </div>
  );
}
