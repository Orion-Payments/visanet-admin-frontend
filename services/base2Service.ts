import { apiClient } from '@/lib/axios-client';

/** Batch Base II da Visa simulada (visanet-admin-backend, /api/v1/base2). Valores em centavos. */

export interface Base2Totals {
  count: number;
  grossCents: number;
  interchangeCents: number;
  netCents: number;
}

export interface Base2JobRun {
  id: number;
  job: string;
  trigger: string | null;
  status: string;
  exitCode: string;
  summary: string;
  startTime: string | null;
  endTime: string | null;
  durationMs: number | null;
  readCount: number;
  writeCount: number;
}

export interface Base2Overview {
  enabled: boolean;
  outboxDir: string;
  inboxDir: string;
  intakeCron: string;
  deliveryCron: string;
  nextIntake: string | null;
  nextDelivery: string | null;
  scheduled: Base2Totals;
  nextSettlementDate: string | null;
  dueNow: Base2Totals;
  deliveredToday: Base2Totals;
  clearingFilesByStatus: Record<string, number>;
  lastClearingReceivedAt: string | null;
  lastSettlementDeliveredAt: string | null;
  lastIntake: Base2JobRun | null;
  lastDelivery: Base2JobRun | null;
  failedRunsLast24h: number;
  /** Vendas apresentadas sem autorização aberta casável (SIM-01: a compensação captura a autorização). */
  presentedWithoutAuthorization: number;
  /** AMMF: lojistas cadastrados na Visa e vendas apresentadas de lojista sem cadastro. */
  registeredMerchants: number;
  salesFromUnregisteredMerchants: number;
}

export interface AmmfMerchant {
  acquirerBin: string;
  merchantId: string;
  visaAmmfId: string;
  taxId: string;
  legalName: string | null;
  city: string | null;
  state: string | null;
  mcc: string | null;
  registeredAt: string;
  updatedAt: string;
}

export interface AmmfRejection {
  id: number;
  fileName: string;
  merchantId: string | null;
  taxId: string | null;
  legalName: string | null;
  reasons: string;
  createdAt: string;
}

export interface Base2CalendarDay {
  settlementDate: string;
  status: 'SCHEDULED' | 'DELIVERED';
  count: number;
  grossCents: number;
  interchangeCents: number;
  netCents: number;
}

export interface Base2ClearingFile {
  id: number;
  fileName: string;
  receivedAt: string;
  acquirerBin: string | null;
  processingDate: string | null;
  salesCount: number;
  totalCents: number;
  duplicates: number;
  status: 'ACCEPTED' | 'REJECTED' | 'IGNORED';
  message: string | null;
}

export interface Base2SettlementFile {
  id: number;
  fileName: string;
  acquirerBin: string;
  settlementDate: string;
  fileDate: string;
  salesCount: number;
  grossCents: number;
  interchangeCents: number;
  netCents: number;
  deliveredAt: string;
}

export interface Base2Settlement {
  id: number;
  arn: string;
  account: string;
  authorizationCode: string;
  purchaseDate: string;
  product: string;
  installments: number;
  mcc: string;
  visaProductId: string | null;
  grossCents: number;
  interchangeRule: string;
  interchangeRate: number;
  interchangeCents: number;
  settlementDate: string;
  status: 'SCHEDULED' | 'DELIVERED';
  clearingFile: string;
  settlementFile: string | null;
  /** A apresentação capturou a autorização 0100 (dual message). */
  authorizationCaptured: boolean;
  merchantTaxId: string | null;
  merchantName: string | null;
  merchantCity: string | null;
  merchantRegistered: boolean | null;
}

export interface Base2MerchantSummary {
  merchantTaxId: string | null;
  merchantName: string | null;
  merchantCity: string | null;
  sales: number;
  scheduledGrossCents: number;
  deliveredGrossCents: number;
  interchangeCents: number;
  withoutAuthorization: number;
  registered: boolean | null;
}

export const base2Service = {
  overview: (): Promise<Base2Overview> => apiClient.get('/base2/overview'),
  calendar: (): Promise<Base2CalendarDay[]> => apiClient.get('/base2/calendar'),
  clearingFiles: (limit = 20): Promise<Base2ClearingFile[]> => apiClient.get('/base2/clearing-files', { params: { limit } }),
  settlementFiles: (limit = 20): Promise<Base2SettlementFile[]> =>
    apiClient.get('/base2/settlement-files', { params: { limit } }),
  ammfMerchants: (): Promise<AmmfMerchant[]> => apiClient.get('/base2/ammf/merchants'),
  ammfRejections: (limit = 30): Promise<AmmfRejection[]> => apiClient.get('/base2/ammf/rejections', { params: { limit } }),
  merchantSummary: (): Promise<Base2MerchantSummary[]> => apiClient.get('/base2/merchants/summary'),
  settlements: (params: { status?: string; settlementDate?: string; merchant?: string; limit?: number }): Promise<Base2Settlement[]> =>
    apiClient.get('/base2/settlements', { params }),
  runs: (onlyWithActivity: boolean, limit = 30): Promise<Base2JobRun[]> =>
    apiClient.get('/base2/runs', { params: { limit, onlyWithActivity } }),
  run: (job: 'intake' | 'delivery'): Promise<{ executionId: number; status: string; summary: string }> =>
    apiClient.post(`/base2/jobs/${job}/run`, {}),
};
