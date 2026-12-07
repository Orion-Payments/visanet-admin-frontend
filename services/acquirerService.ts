import { apiClient } from '@/lib/axios-client';

export const acquirerService = {
  getAll: async () => {
    return apiClient.get('/acquirers');
  },
  create: async (payload: any) => {
    return apiClient.post('/acquirers', payload);
  },
  update: async (id: string, payload: any) => {
    return apiClient.put(`/acquirers/${id}`, payload);
  },
  delete: async (id: string) => {
    return apiClient.delete(`/acquirers/${id}`);
  }
};
