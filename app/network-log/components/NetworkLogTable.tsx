'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { NetworkLog } from '@/types';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { transactionService } from '@/services/transactionService';
import Iso8583Drawer from './Iso8583Drawer';

interface NetworkLogTableProps {
  initialLogs: NetworkLog[];
}

export default function NetworkLogTable({ initialLogs }: NetworkLogTableProps) {
  const [selectedLog, setSelectedLog] = useState<NetworkLog | null>(null);
  const [page, setPage] = useState(0);
  const size = 10;

  // Poll every 3 seconds for new logs using React Query
  const { data: paginationData } = useQuery({
    queryKey: ['networkLogs', page],
    queryFn: async () => {
      try {
        return await transactionService.getPaginated(page, size);
      } catch (e) {
        return null;
      }
    },
    placeholderData: (previousData) => previousData,
    refetchInterval: 3000,
  });

  const displayLogs = paginationData?.content || (page === 0 ? initialLogs : []);
  const totalPages = paginationData?.totalPages || 1;

  return (
    <>
      <div className="bg-surface-container-lowest rounded-xl shadow-2xl border border-outline-variant overflow-hidden font-mono">
        <div className="p-4 border-b border-outline-variant bg-surface-container-low flex justify-between items-center">
          <h3 className="font-medium text-on-surface-variant text-sm">STREAM: /live/transactions</h3>
          <span className="flex items-center gap-2 text-xs font-bold text-success tracking-widest">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-success"></span>
            </span>
            POLLING
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-surface-container-low border-b border-outline-variant text-outline uppercase text-xs tracking-wider">
                <th className="px-6 py-4">TXN ID</th>
                <th className="px-6 py-4">MTI</th>
                <th className="px-6 py-4">Lojista (CNPJ · MCC)</th>
                <th className="px-6 py-4">Terminal</th>
                <th className="px-6 py-4">Issuer</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {displayLogs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-8 text-center text-on-surface-variant italic">
                    Listening for incoming connections...
                  </td>
                </tr>
              ) : (
                displayLogs.map((log: NetworkLog) => (
                  <tr 
                    key={log.id} 
                    onClick={() => setSelectedLog(log)}
                    className={`cursor-pointer transition-colors ${
                      log.status === 'ERROR' || log.status === 'DENIED' 
                        ? 'bg-error-container hover:bg-error-container border-l-4 border-l-error' 
                        : 'hover:bg-surface-container border-l-4 border-l-transparent'
                    }`}
                  >
                    <td className="px-6 py-4 font-medium text-on-surface">TXN-{log.id}</td>
                    <td className="px-6 py-4 font-mono text-xs">{log.mti}</td>
                    <td className="px-6 py-4 font-mono text-xs text-on-surface">
                      {log.merchantId ? log.merchantId : <span className="text-outline">não informado</span>}
                      {log.mcc && <span className="text-on-surface-variant"> · {log.mcc}</span>}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-on-surface-variant">{log.terminalId ?? '—'}</td>
                    <td className="px-6 py-4 text-on-surface-variant">{log.issuerId}</td>
                    <td className="px-6 py-4 font-medium text-on-surface">
                      {new Intl.NumberFormat('en-US', { minimumFractionDigits: 2 }).format(log.amount)}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold ${
                        log.responseCode === '00' ? 'text-success bg-success-container border border-success/40' :
                        'text-error bg-error-container border border-error/40'
                      }`}>
                        {log.responseCode === '00' ? 'APPROVED' : `DENIED (${log.responseCode})`}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right text-on-surface-variant text-xs">
                      {(() => {
                        const date = new Date(log.processedAt);
                        if (isNaN(date.getTime())) return log.processedAt || '---';
                        return date.toLocaleTimeString('pt-BR', { 
                          hour12: false, 
                          hour: '2-digit', 
                          minute: '2-digit', 
                          second: '2-digit'
                        });
                      })()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination Footer */}
        <div className="p-4 border-t border-outline-variant bg-surface-container-low flex items-center justify-between">
          <div className="text-xs text-on-surface-variant font-mono">
            PÁGINA <span className="text-on-surface">{page + 1}</span> DE <span className="text-on-surface">{totalPages}</span>
            <span className="ml-4 text-outline">| TOTAL: {paginationData?.totalElements || 0}</span>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => setPage(p => Math.max(0, p - 1))}
              disabled={page === 0}
              className="p-1.5 rounded bg-surface-container text-on-surface-variant disabled:opacity-20 hover:text-on-surface transition-colors border border-outline-variant disabled:cursor-not-allowed"
              title="Anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              className="p-1.5 rounded bg-surface-container text-on-surface-variant disabled:opacity-20 hover:text-on-surface transition-colors border border-outline-variant disabled:cursor-not-allowed"
              title="Próxima"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <Iso8583Drawer 
        isOpen={!!selectedLog} 
        onClose={() => setSelectedLog(null)} 
        log={selectedLog} 
      />
    </>
  );
}
