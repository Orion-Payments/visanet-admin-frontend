export interface Card {
  id: string;
  cardNumber: string;
  pan?: string;
  cardholderName: string;
  expirationDate: string;
  status: 'ACTIVE' | 'BLOCKED' | 'EXPIRED';
  balance: number;
  profile?: 'APPROVER' | 'DECLINER' | 'TIMEOUT' | 'STANDARD';
  forceResponseCode?: string;
  simulationDelay?: number;
  productType?: string;
}

export interface Bin {
  id: string;
  binNumber: string;
  issuerId: string;
  cardType: 'CREDIT' | 'DEBIT' | 'PREPAID';
  routeTarget?: string; // e.g. KAFKA, TCP, HTTP
}

export interface Issuer {
  id: string;
  issuerId: string;
  name: string;
  handlerType: string;
  endpointConfig?: Record<string, any>;
  isOnline: boolean;
  country?: string;
  contactEmail?: string;
}

export interface NetworkLog {
  id: string;
  issuerId: string;
  amount: number;
  mti: string;
  responseCode: string;
  status?: string;
  processedAt: string;
  // Quem vendeu e como (DE 42, 41, 18, 22) e o estado da autorização (SIM-01)
  stan?: string;
  panMasked?: string;
  terminalId?: string;
  merchantId?: string;
  mcc?: string;
  posEntryMode?: string;
  authCode?: string;
  captureArn?: string;
  iso8583Raw?: string;
  iso8583Decoded?: Record<string, string>;
}
