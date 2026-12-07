'use client';

import { useState, useRef, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, ChevronDown, CheckCircle2, ShieldAlert, Loader2 } from 'lucide-react';
import { referenceService } from '@/services/referenceService';

interface ResponseCodeSelectProps {
  value: string;
  onChange: (value: string) => void;
}

export function ResponseCodeSelect({ value, onChange }: ResponseCodeSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);

  const { data: responseCodes = [], isLoading } = useQuery({
    queryKey: ['response-codes'],
    queryFn: () => referenceService.getResponseCodes(),
    staleTime: 1000 * 60 * 60, // 1 hour
  });

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Guarantee responseCodes is an array before filtering
  const safeCodes = Array.isArray(responseCodes) ? responseCodes : [];

  const filteredCodes = safeCodes.filter(rc => 
    rc.code.includes(search) || 
    (rc.descriptionPt && rc.descriptionPt.toLowerCase().includes(search.toLowerCase()))
  );

  const selectedCode = safeCodes.find(rc => rc.code === value);

  return (
    <div className="relative w-full font-mono" ref={wrapperRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between bg-slate-950/50 border rounded-xl px-5 py-3.5 text-sm outline-none transition-all duration-200 shadow-inner ${
          isOpen ? 'border-blue-500/50 ring-4 ring-blue-500/10' : 'border-slate-800 hover:border-slate-700'
        }`}
      >
        <div className="flex items-center gap-3">
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
          ) : selectedCode?.code === '00' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
          ) : (
            <ShieldAlert className={`w-5 h-5 ${selectedCode ? 'text-amber-500' : 'text-slate-600'}`} />
          )}
          <span className={`font-bold ${selectedCode?.code === '00' ? 'text-emerald-400' : selectedCode ? 'text-slate-200' : 'text-slate-500'}`}>
            {isLoading ? 'Carregando códigos...' : selectedCode ? `${selectedCode.code} - ${selectedCode.descriptionPt}` : 'Selecione o Response Code'}
          </span>
        </div>
        <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute z-[100] w-full mt-2 bg-slate-900/90 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200">
          <div className="p-4 border-b border-white/5 flex items-center gap-3 bg-white/5">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              autoFocus
              placeholder="Filtrar por código ou descrição..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent border-none text-slate-100 text-sm outline-none placeholder:text-slate-600 focus:ring-0 p-0"
            />
          </div>
          
          <div className="max-h-72 overflow-y-auto custom-scrollbar bg-slate-900/40">
            {filteredCodes.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 uppercase tracking-widest font-bold">Nenhum resultado</div>
            ) : (
              filteredCodes.map((rc) => (
                <button
                  key={rc.code}
                  type="button"
                  onClick={() => {
                    onChange(rc.code);
                    setIsOpen(false);
                    setSearch('');
                  }}
                  className={`w-full flex items-center gap-4 px-5 py-4 text-sm text-left transition-all border-b border-white/5 last:border-none ${
                    value === rc.code ? 'bg-blue-600/20' : 'hover:bg-white/5'
                  }`}
                >
                  <span className={`w-8 font-black text-xs px-1.5 py-0.5 rounded text-center ${
                    rc.code === '00' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {rc.code}
                  </span>
                  <span className={`flex-1 truncate ${value === rc.code ? 'text-white font-bold' : 'text-slate-400'}`}>
                    {rc.descriptionPt}
                  </span>
                  {value === rc.code && <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]" />}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
