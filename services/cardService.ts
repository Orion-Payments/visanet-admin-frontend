import { apiClient } from '@/lib/axios-client';

export interface SmartCardPayload {
  binPrefix: string;
  issuerId: string;
  profile: string;
}

export const cardService = {
  create: async (payload: any) => {
    return apiClient.post('/cards/register', payload);
  },
  generateSmartCard: async (payload: SmartCardPayload) => {
    return apiClient.post('/cards/generate-smart', payload);
  },
  
  forceError: async (cardNumberMasked: string, forceResponseCode?: string, simulationDelay?: number) => {
    return apiClient.post(`/chaos/card/${cardNumberMasked}`, null, {
      params: {
        forceResponseCode,
        simulationDelay
      }
    });
  },

  getAll: async () => {
    return apiClient.get('/cards');
  },
  
  update: async (id: string, payload: any) => {
    return apiClient.put(`/cards/${id}`, payload);
  },
  
  delete: async (id: string) => {
    return apiClient.delete(`/cards/${id}`);
  },
  
  reloadBalance: async (cardNumberMasked: string, amount: number) => {
    return apiClient.patch(`/cards/${cardNumberMasked}/balance`, { newBalance: amount });
  },

  getBalance: async (cardNumberMasked: string) => {
    return apiClient.get(`/cards/${cardNumberMasked}/balance`);
  }
};
