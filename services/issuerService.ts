import { apiClient } from '@/lib/axios-client';

export const issuerService = {
  getAll: async () => {
    return apiClient.get('/issuers');
  },
  create: async (payload: any) => {
    return apiClient.post('/issuers', payload);
  },
  update: async (id: string, payload: any) => {
    return apiClient.put(`/issuers/${id}`, payload);
  },
  toggleStatus: async (issuerId: string) => {
    return apiClient.patch(`/issuers/${issuerId}/toggle-status`);
  },
  delete: async (id: string) => {
    return apiClient.delete(`/issuers/${id}`);
  }
};
