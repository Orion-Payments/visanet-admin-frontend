'use client';

import { Bin } from '@/types';
import { Network, CreditCard } from 'lucide-react';

export default function BinTable({ initialBins }: { initialBins: Bin[] }) {
  const bins = initialBins;

  return (
    <div className="bg-slate-900 rounded-xl shadow-2xl border border-slate-800 overflow-hidden font-mono text-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-950/50 border-b border-slate-800 text-slate-500 uppercase tracking-wider text-xs">
              <th className="px-6 py-4">BIN Prefix</th>
              <th className="px-6 py-4">Issuer ID</th>
              <th className="px-6 py-4">Card Type</th>
              <th className="px-6 py-4">Routing Target</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {bins.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-slate-500">
                  Nenhum BIN configurado.
                </td>
              </tr>
            ) : (
              bins.map((bin) => (
                <tr key={bin.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4 font-bold text-slate-200">{bin.binNumber}</td>
                  <td className="px-6 py-4 text-slate-400">{bin.issuerId}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-bold bg-slate-800 text-slate-300 border border-slate-700">
                      <CreditCard className="w-3 h-3" />
                      {bin.cardType}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded text-xs font-bold bg-purple-500/10 text-purple-400 border border-purple-500/20">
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
