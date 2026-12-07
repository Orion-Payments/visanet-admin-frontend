import { Issuer } from '@/types';
import IssuerTable from './components/IssuerTable';
import CreateIssuerForm from './components/CreateIssuerForm';
import { Building2, AlertTriangle } from 'lucide-react';
import { issuerService } from '@/services/issuerService';
import { getFriendlyErrorMessage } from '@/lib/error-handler';

export const dynamic = 'force-dynamic';

export default async function IssuersPage() {
  let initialIssuers: Issuer[] = [];
  let error = null;

  try {
    const data = await issuerService.getAll();
    initialIssuers = Array.isArray(data) ? data : [];
  } catch (e: any) {
    error = getFriendlyErrorMessage(e);
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <Building2 className="w-6 h-6 text-purple-500" />
            Emissores
          </h1>
          <p className="text-slate-400 mt-1">Gerencie os bancos e instituições financeiras parceiras.</p>
        </div>
        <CreateIssuerForm />
      </div>

      {error && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4 mb-6 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-medium text-amber-500">Aviso de Conexão: Backend Offline</h3>
            <p className="text-sm text-amber-500/80 mt-1">
              Não conseguimos nos comunicar com o servidor Spring Boot. Verifique se a API está rodando localmente na porta <code className="bg-amber-500/20 px-1.5 py-0.5 rounded text-amber-400 font-mono text-xs">8883</code>.
              <br />
              <span className="text-amber-500/60 text-xs block mt-1">Detalhes: {error}</span>
            </p>
          </div>
        </div>
      )}

      <IssuerTable initialIssuers={initialIssuers} />
    </div>
  );
}
