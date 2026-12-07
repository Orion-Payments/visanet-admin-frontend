'use client';

import { X, Terminal, FileJson, ArrowRight } from 'lucide-react';
import { NetworkLog } from '@/types';
import { CopyButton } from '@/components/CopyButton';

interface Iso8583DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  log: NetworkLog | null;
}

export default function Iso8583Drawer({ isOpen, onClose, log }: Iso8583DrawerProps) {
  if (!isOpen || !log) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-40 transition-opacity"
        onClick={onClose}
      />
      
      {/* Drawer */}
      <div className={`fixed inset-y-0 right-0 w-full max-w-lg bg-slate-900 border-l border-slate-800 z-50 transform transition-transform duration-300 ease-in-out shadow-2xl flex flex-col font-mono`}>
        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-950">
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Terminal className="w-5 h-5 text-blue-500" />
            ISO 8583 Decoder
          </h2>
          <button 
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-300 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Header Info */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 text-xs">
              <span className="text-slate-500 uppercase">Transaction ID</span>
              <span className="text-slate-300 bg-slate-800 px-2 py-1 rounded">TXN-{log.id}</span>
            </div>
            <CopyButton value={String(log.id)} label="Copy ID" />
          </div>

          <div className="flex items-center gap-4 text-xs">
            <span className="text-slate-500 uppercase">Issuer</span>
            <span className="text-slate-300 bg-slate-800 px-2 py-1 rounded">{log.issuerId}</span>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <span className="text-slate-500 uppercase">Response Code</span>
            <span className={`px-2 py-1 rounded font-bold ${
              log.responseCode === '00' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
            }`}>
              {log.responseCode} {log.responseCode === '00' ? '(Approved)' : '(Denied)'}
            </span>
          </div>

          {/* Raw Message */}
          <div className="space-y-2">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="text-sm font-bold text-slate-400 flex items-center gap-2">
                <FileJson className="w-4 h-4" />
                Raw Message (Hex/String)
              </h3>
              {log.iso8583Raw && <CopyButton value={log.iso8583Raw} label="Copy Payload" />}
            </div>
            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 overflow-x-auto">
              <code className="text-emerald-400 text-xs break-all">
                {log.iso8583Raw || 'No raw data available.'}
              </code>
            </div>
          </div>

          {/* Decoded Fields */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-400 flex items-center gap-2 border-b border-slate-800 pb-2">
              <Terminal className="w-4 h-4" />
              Decoded Data Elements
            </h3>
            <div className="bg-slate-950 rounded-lg border border-slate-800 overflow-hidden text-sm">
              {log.iso8583Decoded ? (
                Object.entries(log.iso8583Decoded).map(([key, value], idx) => (
                  <div key={idx} className="flex border-b border-slate-800 last:border-0 hover:bg-slate-800/30">
                    <div className="w-1/2 p-3 text-slate-500 border-r border-slate-800">
                      {key}
                    </div>
                    <div className="w-1/2 p-3 text-slate-300 font-medium flex items-center gap-2">
                      <ArrowRight className="w-3 h-3 text-slate-600" />
                      {value}
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-4 text-slate-500 text-xs italic">
                  No decoded elements available for this transaction.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
