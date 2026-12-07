import { apiClient } from '@/lib/axios-client';

export const binService = {
  getAll: async () => {
    return apiClient.get('/bins');
  },
  getSelectOptions: async () => {
    return apiClient.get('/bins/select-options');
  },
  create: async (payload: any) => {
    return apiClient.post('/bins', payload);
  },
  update: async (id: string, payload: any) => {
    return apiClient.put(`/bins/${id}`, payload);
  },
  delete: async (id: string) => {
    return apiClient.delete(`/bins/${id}`);
  }
};
