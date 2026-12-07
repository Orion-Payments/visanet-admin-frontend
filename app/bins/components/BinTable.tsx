'use client';

import { Bin } from '@/types';
import { Network, CreditCard } from 'lucide-react';

export default function BinTable({ initialBins }: { initialBins: Bin[] }) {
  const bins = initialBins;

  return (
    <div className="bg-surface-container-lowest rounded-xl shadow-2xl border border-outline-variant overflow-hidden font-mono text-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-surface-container-low border-b border-outline-variant text-on-surface-variant uppercase tracking-wider text-xs">
              <th className="px-6 py-4">BIN Prefix</th>
              <th className="px-6 py-4">Issuer ID</th>
              <th className="px-6 py-4">Card Type</th>
              <th className="px-6 py-4">Routing Target</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {bins.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-on-surface-variant">
                  Nenhum BIN configurado.
                </td>
              </tr>
            ) : (
              bins.map((bin) => (
                <tr key={bin.id} className="hover:bg-surface-container transition-colors">
                  <td className="px-6 py-4 font-bold text-on-surface">{bin.binNumber}</td>
                  <td className="px-6 py-4 text-on-surface-variant">{bin.issuerId}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-bold bg-surface-container text-on-surface border border-outline-variant">
                      <CreditCard className="w-3 h-3" />
                      {bin.cardType}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded text-xs font-bold bg-secondary-container text-secondary border border-secondary/40">
                      <Network className="w-3 h-3" />
                      {bin.routeTarget || 'DEFAULT'}
                    </span>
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
