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
          <h1 className="text-2xl font-bold text-on-surface flex items-center gap-2">
            <Building2 className="w-6 h-6 text-secondary" />
            Emissores
          </h1>
          <p className="text-on-surface-variant mt-1">Gerencie os bancos e instituições financeiras parceiras.</p>
        </div>
        <CreateIssuerForm />
      </div>

      {error && (
        <div className="bg-warning-container border border-warning/40 rounded-lg p-4 mb-6 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-warning shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-medium text-warning">Aviso de Conexão: Backend Offline</h3>
            <p className="text-sm text-warning mt-1">
              Não conseguimos nos comunicar com o servidor Spring Boot. Verifique se a API está rodando localmente na porta <code className="bg-warning-container px-1.5 py-0.5 rounded text-warning font-mono text-xs">8883</code>.
              <br />
              <span className="text-warning text-xs block mt-1">Detalhes: {error}</span>
            </p>
          </div>
        </div>
      )}

      <IssuerTable initialIssuers={initialIssuers} />
    </div>
  );
}
