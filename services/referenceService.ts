import { apiClient } from '@/lib/axios-client';

export interface ResponseCodeDTO {
  code: string;
  descriptionPt: string;
  isError: boolean;
}

export const referenceService = {
  getResponseCodes: async (): Promise<ResponseCodeDTO[]> => {
    return apiClient.get('/reference/response-codes');
  }
};
