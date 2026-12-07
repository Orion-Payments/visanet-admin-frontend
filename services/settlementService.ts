import { apiClient } from '@/lib/axios-client';

export interface TC50File {
  id: string;
  filename: string;
  generationDate: string;
  status: 'PENDING' | 'GENERATED' | 'SENT' | 'ERROR';
  transactionCount: number;
  totalAmount: number;
}

export const settlementService = {
  getHistory: async (): Promise<TC50File[]> => {
    // Simulação de histórico enquanto o backend não está 100%
    // Em produção: return apiClient.get('/settlements/history');
    return [
      { id: '1', filename: 'TC50_20260429_001.txt', generationDate: '2026-04-29T23:59:00Z', status: 'SENT', transactionCount: 1450, totalAmount: 450000.75 },
      { id: '2', filename: 'TC50_20260430_001.txt', generationDate: '2026-04-30T17:00:00Z', status: 'GENERATED', transactionCount: 890, totalAmount: 125400.20 },
    ];
  },

  generateDailyBatch: async () => {
    return apiClient.post('/settlements/generate', {});
  },

  sendToVisa: async (fileId: string) => {
    return apiClient.post(`/settlements/${fileId}/send`, {});
  }
};
