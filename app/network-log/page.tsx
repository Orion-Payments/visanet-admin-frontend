import { NetworkLog } from '@/types';
import NetworkLogTable from './components/NetworkLogTable';
import { Terminal } from 'lucide-react';
import { transactionService } from '@/services/transactionService';
import { getFriendlyErrorMessage } from '@/lib/error-handler';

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
      <div className="border-b border-slate-800 pb-6 mb-8">
        <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-3 font-mono">
          <Terminal className="w-6 h-6 text-emerald-500" />
          Live Feed ISO 8583
        </h1>
        <p className="text-slate-500 font-mono text-sm mt-1">Monitoramento em tempo real de requisições de autorização.</p>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg p-4 font-mono text-sm">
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
