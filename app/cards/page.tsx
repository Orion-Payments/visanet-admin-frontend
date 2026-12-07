import { Card } from '@/types';
import UnifiedCardManager from './components/UnifiedCardManager';
import AdminCardModal from './components/AdminCardModal';
import CardGeneratorModal from './components/CardGeneratorModal';
import { Terminal } from 'lucide-react';
import { cardService } from '@/services/cardService';
import { getFriendlyErrorMessage } from '@/lib/error-handler';

export default async function CardsPage() {
  let initialCards: Card[] = [];
  let error = null;

  try {
    const data = await cardService.getAll();
    const cardsArray = Array.isArray(data) ? data : ((data as any)?.content || []);
    
    if (Array.isArray(cardsArray)) {
      initialCards = cardsArray.map((item: any, index: number) => ({
        id: item.id || item.cardNumberMasked || String(index),
        cardNumber: item.cardNumberMasked,
        pan: item.cardNumberMasked || item.pan || '',
        cardholderName: "SIMULATOR",
        expirationDate: "12/99",
        status: item.active ? 'ACTIVE' : 'BLOCKED',
        balance: item.balance !== undefined ? item.balance : (item.availableLimit || 0),
        profile: item.forceResponseCode === '00' ? 'APPROVER' : (item.forceResponseCode ? 'DECLINER' : 'STANDARD'),
        forceResponseCode: item.forceResponseCode,
        simulationDelay: item.simulationDelay || 0,
        productType: item.productType || item.cardType || 'STANDARD'
      })).reverse() as Card[];
    }
  } catch (e: any) {
    error = getFriendlyErrorMessage(e);
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {/* Premium Header Section */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b border-outline-variant pb-8">
        <div>
          <h1 className="text-3xl font-black text-on-surface flex items-center gap-3 tracking-tight">
            <div className="p-2 bg-primary rounded-xl shadow-sm">
              <Terminal className="w-6 h-6 text-white" />
            </div>
            Card Engine <span className="text-primary">Center</span>
          </h1>
          <p className="text-on-surface-variant font-medium text-sm mt-2 max-w-md">
            Console de comando central para gerenciamento de PANs, saldos e injeção de comportamento anômalo no motor ISO 8583.
          </p>
        </div>
        
        <div className="flex items-center gap-3 bg-surface-container-lowest p-2 rounded-2xl border border-outline-variant shadow-xl">
          <AdminCardModal />
          <div className="h-8 w-px bg-surface-container mx-1"></div>
          <CardGeneratorModal />
        </div>
      </div>

      {error && (
        <div className="bg-error-container border border-error/40 text-error rounded-2xl p-6 font-mono text-sm flex items-center gap-4 shadow-2xl">
          <div className="p-3 bg-error-container rounded-xl">
            <Terminal className="w-6 h-6 text-error" />
          </div>
          <div>
            <p className="font-black text-xs uppercase tracking-widest mb-1">System Fault Detected</p>
            <p className="text-on-surface-variant leading-relaxed">A conexão com o motor de cartões foi interrompida. ({error})</p>
          </div>
        </div>
      )}

      {/* Unified Management Interface */}
      <UnifiedCardManager initialCards={initialCards} />
    </div>
  );
}
