import { api } from 'api/api';

export type TransportProvider = 'DELIVEREE' | 'LALAMOVE';
export type TransportVehicleType =
  | 'MOTORCYCLE'
  | 'SEDAN'
  | 'PICKUP'
  | 'VAN'
  | 'SUV'
  | 'MINI_TRUCK'
  | 'TRUCK';
export interface TransportVehicleUnit {
  value?: string | null;
  unit?: string | null;
}
export interface TransportVehicle {
  provider: TransportProvider;
  mappingId: string;
  name: string;
  normalizedType?: TransportVehicleType | null;
  length?: TransportVehicleUnit | null;
  height?: TransportVehicleUnit | null;
  width?: TransportVehicleUnit | null;
  load?: TransportVehicleUnit | null;
}
export interface TransportConfiguration {
  id: number;
  provider: TransportProvider;
  accountCode: string;
  enabled: boolean;
  baseUrl: string;
  market?: string | null;
  settingsJson?: string | null;
  apiKeyConfigured: boolean;
  apiSecretConfigured: boolean;
  webhookSecretConfigured: boolean;
  lastTestedAt?: string | null;
  lastTestStatus?: string | null;
  lastTestError?: string | null;
  updatedBy?: string | null;
  updatedDate?: string | null;
}
export interface TransportConfigurationRequest {
  provider: TransportProvider;
  accountCode: string;
  enabled: boolean;
  baseUrl: string;
  market: string;
  settingsJson?: string;
  apiKey?: string;
  apiSecret?: string;
  webhookSecret?: string;
  clearApiKey?: boolean;
  clearApiSecret?: boolean;
  clearWebhookSecret?: boolean;
}
const base = '/v1/transport/configurations';
export async function listTransportConfigurations() {
  const response = await api.get(base); return response.data.data as TransportConfiguration[];
}
export async function createTransportConfiguration(request: TransportConfigurationRequest) {
  const response = await api.post(base, request); return response.data.data as TransportConfiguration;
}
export async function updateTransportConfiguration(id: number, request: TransportConfigurationRequest) {
  const response = await api.patch(`${base}/${id}`, request); return response.data.data as TransportConfiguration;
}
export async function testTransportConfiguration(id: number) {
  const response = await api.post(`${base}/${id}/test`); return response.data.data as TransportConfiguration;
}
export async function getTransportVehicles(id: number) {
  const response = await api.get(`${base}/${id}/vehicle`);
  return response.data.data as TransportVehicle[];
}
