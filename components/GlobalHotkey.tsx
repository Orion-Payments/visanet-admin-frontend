'use client';

import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { useRouter } from 'next/navigation';

export function GlobalHotkey() {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[100] flex items-start justify-center pt-24 p-4" onClick={() => setIsOpen(false)}>
      <div className="bg-slate-900 border border-slate-700 w-full max-w-xl rounded-xl shadow-2xl overflow-hidden font-mono" onClick={e => e.stopPropagation()}>
        <div className="flex items-center px-4 py-3 border-b border-slate-800">
          <Search className="w-5 h-5 text-slate-500 mr-3" />
          <input 
            type="text" 
            autoFocus
            placeholder="Search cards, BINs, or TXN IDs..."
            className="flex-1 bg-transparent border-none outline-none text-slate-200 placeholder:text-slate-600"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                // Mock search logic
                const term = e.currentTarget.value.toLowerCase();
                setIsOpen(false);
                if (term.includes('txn') || term.includes('iso')) {
                  router.push('/network-log');
                } else {
                  router.push('/cards');
                }
              }
            }}
          />
          <span className="text-xs text-slate-500 bg-slate-800 px-1.5 py-0.5 rounded ml-3">ESC</span>
        </div>
        <div className="p-2 text-xs text-slate-500">
          <div className="px-3 py-2 hover:bg-slate-800 rounded cursor-pointer flex justify-between" onClick={() => { setIsOpen(false); router.push('/cards'); }}>
            <span>Go to Smart Cards</span>
            <span className="text-slate-600">Inventory</span>
          </div>
          <div className="px-3 py-2 hover:bg-slate-800 rounded cursor-pointer flex justify-between" onClick={() => { setIsOpen(false); router.push('/network-log'); }}>
            <span>Go to Live Feed</span>
            <span className="text-slate-600">Monitoring</span>
          </div>
          <div className="px-3 py-2 hover:bg-slate-800 rounded cursor-pointer flex justify-between" onClick={() => { setIsOpen(false); router.push('/chaos-lab'); }}>
            <span>Go to Chaos Lab</span>
            <span className="text-slate-600">Testing</span>
          </div>
        </div>
      </div>
    </div>
  );
}
