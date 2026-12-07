import { apiClient } from '@/lib/axios-client';

export const transactionService = {
  getReadableLogs: async (): Promise<any> => {
    return apiClient.get('/transactions/readable');
  },
  getPaginated: async (page = 0, size = 10): Promise<any> => {
    return apiClient.get('/transactions', {
      params: {
        page,
        size,
        sort: 'processedAt,desc'
      }
    });
  }
};
