import { apiClient } from '@/lib/axios-client';

export interface GlobalConfigDTO {
  globalLatencyMs: number;
  offlineMode: boolean;
  errorProbability: number;
  defaultResponseCode: string;
}

export const configService = {
  getConfig: async (): Promise<GlobalConfigDTO> => {
    return apiClient.get('/chaos/global');
  },
  updateConfig: async (payload: Partial<GlobalConfigDTO>): Promise<GlobalConfigDTO> => {
    return apiClient.patch('/chaos/global', payload);
  }
};
