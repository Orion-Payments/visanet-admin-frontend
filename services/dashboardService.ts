import { apiClient } from '@/lib/axios-client';

export interface DashboardStats {
  currentPeriodCount: number;
  percentageChange: number;
}

export interface ErrorStat {
  responseCode: string;
  issuerId: string;
  errorCount: number;
}

export interface ApprovalRateStats {
  approvalRate: number;
  approvedCount: number;
  totalCount: number;
}

export const dashboardService = {
  getTotalStats: async (): Promise<DashboardStats> => {
    try {
      const data: any = await apiClient.get('/dashboard/stats/total');
      console.log('Dashboard Total Stats Received:', data);
      
      // Se data for nulo ou não tiver o campo esperado, tenta extrair de data.data (caso o axios mude o comportamento)
      const result = data?.currentPeriodCount !== undefined ? data : data?.data;
      
      return result || { currentPeriodCount: 0, percentageChange: 0 };
    } catch (error) {
      console.error('Erro ao buscar estatísticas totais:', error);
      return { currentPeriodCount: 0, percentageChange: 0 };
    }
  },

  getApprovalRate: async (): Promise<ApprovalRateStats> => {
    try {
      const data: any = await apiClient.get('/dashboard/stats/approval-rate');
      console.log('Approval Rate Stats Received:', data);
      
      const result = data?.approvalRate !== undefined ? data : data?.data;
      
      return result || { approvalRate: 0, approvedCount: 0, totalCount: 0 };
    } catch (error) {
      console.error('Erro ao buscar taxa de aprovação:', error);
      return { approvalRate: 0, approvedCount: 0, totalCount: 0 };
    }
  },

  getRecentErrors: async (): Promise<ErrorStat[]> => {
    try {
      const data: any = await apiClient.get('/dashboard/stats/errors');
      console.log('Recent Errors Stats Received:', data);
      
      // Se vier um array, usa direto. Se vier um objeto com campo data, usa o campo.
      const result = Array.isArray(data) ? data : (Array.isArray(data?.data) ? data.data : []);
      
      return result;
    } catch (error) {
      console.error('Erro ao buscar estatísticas de erros:', error);
      return [];
    }
  }
};
