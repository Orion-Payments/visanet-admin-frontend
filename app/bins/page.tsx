import { Bin } from '@/types';
import BinTable from './components/BinTable';
import NewBinRouteModal from './components/NewBinRouteModal';
import { Hash, Terminal } from 'lucide-react';
import { binService } from '@/services/binService';
import { getFriendlyErrorMessage } from '@/lib/error-handler';

export const dynamic = 'force-dynamic';

export default async function BinsPage() {
  let initialBins: Bin[] = [];
  let error = null;

  try {
    const data = await binService.getAll();
    if (Array.isArray(data)) {
      initialBins = data.map((item: any, index: number) => ({
        id: item.binPrefix || String(index),
        binNumber: item.binPrefix,
        issuerId: item.issuerId,
        cardType: item.cardType || item.productType || 'UNKNOWN',
        routeTarget: item.routingTarget || item.routeTarget
      })) as Bin[];
    }
  } catch (e: any) {
    error = getFriendlyErrorMessage(e);
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-3 font-mono">
            <Terminal className="w-6 h-6 text-purple-500" />
            BIN Routing Configuration
          </h1>
          <p className="text-slate-500 font-mono text-sm mt-1">Configure para onde os ISOs de cada BIN devem ser encaminhados.</p>
        </div>
        <NewBinRouteModal />
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg p-4 font-mono text-sm">
          <p className="font-bold flex items-center gap-2">
            <Terminal className="w-4 h-4" /> ERROR: FALHA NA COMUNICAÇÃO COM A API
          </p>
          <p className="mt-1">Não foi possível carregar as rotas do backend. Tabela vazia. ({error})</p>
        </div>
      )}

      <BinTable initialBins={initialBins} />
    </div>
  );
}
