import { api } from 'api/api';
import { TransportProvider } from './transport-config-api';

export type TransportQuoteSourceType = 'MANUAL' | 'PO';
export type TransportQuoteRequestStatus =
  | 'QUOTING'
  | 'COMPLETED'
  | 'PARTIAL'
  | 'FAILED'
  | 'EXPIRED'
  | 'CANCELLED';

export interface TransportQuoteRequestPayload {
  sourceType: TransportQuoteSourceType;
  purchaseOrderNo?: string;
  deliveryId?: number;
  pickupAddress?: unknown;
  dropoffAddress?: unknown;
  deliveryPackage?: unknown;
  requestedPickupAt?: string;
}

export interface TransportQuote {
  id: number;
  quoteRequestId?: number | null;
  transportConfigurationId?: number | null;
  deliveryId?: number | null;
  provider: TransportProvider;
  providerQuoteId?: string | null;
  status: string;
  quoteStatus?: string | null;
  vehicleType?: string | null;
  quotedAmount?: number | null;
  currency?: string | null;
  estimatedPickupAt?: string | null;
  estimatedDeliveryAt?: string | null;
  expiresAt?: string | null;
  errorCode?: string | null;
  errorMessage?: string | null;
}

export interface TransportQuoteRequest {
  id: number;
  requestNo: string;
  sourceType: TransportQuoteSourceType;
  purchaseOrderNo?: string | null;
  deliveryId?: number | null;
  status: TransportQuoteRequestStatus;
  selectedQuoteId?: number | null;
  expiresAt?: string | null;
  quotes: TransportQuote[];
}

const base = '/v1/transport/quote-requests';

export async function createTransportQuoteRequest(payload: TransportQuoteRequestPayload) {
  const response = await api.post(base, payload);
  return response.data.data as TransportQuoteRequest;
}

export async function getTransportQuoteRequest(id: number) {
  const response = await api.get(`${base}/${id}`);
  return response.data.data as TransportQuoteRequest;
}

export async function selectTransportQuote(requestId: number, quoteId: number) {
  const response = await api.post(`${base}/${requestId}/select`, { quoteId });
  return response.data.data as TransportQuoteRequest;
}

export async function createTransportQuoteBooking(
  requestId: number,
  quoteId: number,
  idempotencyKey: string,
  requestPayload?: string
) {
  const response = await api.post(`${base}/${requestId}/bookings`, {
    quoteId,
    idempotencyKey,
    requestPayload
  });
  return response.data.data;
}
