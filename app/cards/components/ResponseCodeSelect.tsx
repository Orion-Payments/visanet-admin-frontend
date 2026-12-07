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
        className={`w-full flex items-center justify-between bg-surface-container-low border rounded-xl px-5 py-3.5 text-sm outline-none transition-all duration-200 shadow-inner ${
          isOpen ? 'border-primary/40 ring-4 ring-primary/40' : 'border-outline-variant hover:border-outline-variant'
        }`}
      >
        <div className="flex items-center gap-3">
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin text-primary" />
          ) : selectedCode?.code === '00' ? (
            <CheckCircle2 className="w-5 h-5 text-success" />
          ) : (
            <ShieldAlert className={`w-5 h-5 ${selectedCode ? 'text-warning' : 'text-outline'}`} />
          )}
          <span className={`font-bold ${selectedCode?.code === '00' ? 'text-success' : selectedCode ? 'text-on-surface' : 'text-on-surface-variant'}`}>
            {isLoading ? 'Carregando códigos...' : selectedCode ? `${selectedCode.code} - ${selectedCode.descriptionPt}` : 'Selecione o Response Code'}
          </span>
        </div>
        <ChevronDown className={`w-4 h-4 text-on-surface-variant transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute z-[100] w-full mt-2 bg-surface-container-lowest backdrop-blur-xl border border-outline-variant rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200">
          <div className="p-4 border-b border-outline-variant flex items-center gap-3 bg-surface-container">
            <Search className="w-4 h-4 text-on-surface-variant" />
            <input
              type="text"
              autoFocus
              placeholder="Filtrar por código ou descrição..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent border-none text-on-surface text-sm outline-none placeholder:text-outline focus:ring-0 p-0"
            />
          </div>
          
          <div className="max-h-72 overflow-y-auto custom-scrollbar bg-surface-container-lowest">
            {filteredCodes.length === 0 ? (
              <div className="p-8 text-center text-xs text-on-surface-variant uppercase tracking-widest font-bold">Nenhum resultado</div>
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
                  className={`w-full flex items-center gap-4 px-5 py-4 text-sm text-left transition-all border-b border-outline-variant last:border-none ${
                    value === rc.code ? 'bg-primary-container' : 'hover:bg-surface-container'
                  }`}
                >
                  <span className={`w-8 font-black text-xs px-1.5 py-0.5 rounded text-center ${
                    rc.code === '00' ? 'bg-success-container text-success' : 'bg-surface-container text-on-surface-variant'
                  }`}>
                    {rc.code}
                  </span>
                  <span className={`flex-1 truncate ${value === rc.code ? 'text-primary font-bold' : 'text-on-surface-variant'}`}>
                    {rc.descriptionPt}
                  </span>
                  {value === rc.code && <div className="w-2 h-2 rounded-full bg-primary shadow-sm" />}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
