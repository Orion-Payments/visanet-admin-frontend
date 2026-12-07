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
    <div className="fixed inset-0 bg-scrim/40 backdrop-blur-sm z-[100] flex items-start justify-center pt-24 p-4" onClick={() => setIsOpen(false)}>
      <div className="bg-surface-container-lowest border border-outline-variant w-full max-w-xl rounded-xl shadow-2xl overflow-hidden font-mono" onClick={e => e.stopPropagation()}>
        <div className="flex items-center px-4 py-3 border-b border-outline-variant">
          <Search className="w-5 h-5 text-on-surface-variant mr-3" />
          <input 
            type="text" 
            autoFocus
            placeholder="Search cards, BINs, or TXN IDs..."
            className="flex-1 bg-transparent border-none outline-none text-on-surface placeholder:text-outline"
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
          <span className="text-xs text-on-surface-variant bg-surface-container px-1.5 py-0.5 rounded ml-3">ESC</span>
        </div>
        <div className="p-2 text-xs text-on-surface-variant">
          <div className="px-3 py-2 hover:bg-surface-container rounded cursor-pointer flex justify-between" onClick={() => { setIsOpen(false); router.push('/cards'); }}>
            <span>Go to Smart Cards</span>
            <span className="text-outline">Inventory</span>
          </div>
          <div className="px-3 py-2 hover:bg-surface-container rounded cursor-pointer flex justify-between" onClick={() => { setIsOpen(false); router.push('/network-log'); }}>
            <span>Go to Live Feed</span>
            <span className="text-outline">Monitoring</span>
          </div>
          <div className="px-3 py-2 hover:bg-surface-container rounded cursor-pointer flex justify-between" onClick={() => { setIsOpen(false); router.push('/chaos-lab'); }}>
            <span>Go to Chaos Lab</span>
            <span className="text-outline">Testing</span>
          </div>
        </div>
      </div>
    </div>
  );
}
