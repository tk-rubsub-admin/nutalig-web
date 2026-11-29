import { api } from 'api/api';
import { Pagination } from 'services/general-type';
import { PurchaseOrderReceipt } from './purchase-order-type';

export interface GoodReceiptListResponse {
  data: {
    records: PurchaseOrderReceipt[];
    pagination: Pagination;
  };
}

export interface SearchGoodReceiptRequest {
  receiptNo?: string;
  purchaseOrderNo?: string;
  status?: 'CONFIRMED' | 'CANCELLED' | '';
  receivedDateStart?: string;
  receivedDateEnd?: string;
}

export async function searchGoodReceipts(
  filters: SearchGoodReceiptRequest = {}, page = 1, size = 10
): Promise<GoodReceiptListResponse> {
  const response = await api.get('/v1/good-receipts', {
    params: { ...filters, page, size }
  });
  return response.data;
}

export async function getGoodReceipt(receiptNo: string): Promise<PurchaseOrderReceipt> {
  const response = await api.get(`/v1/good-receipts/${encodeURIComponent(receiptNo)}`);
  return response.data.data;
}

export async function cancelGoodReceipt(receiptNo: string): Promise<PurchaseOrderReceipt> {
  const response = await api.patch(
    `/v1/good-receipts/${encodeURIComponent(receiptNo)}/cancel`
  );
  return response.data.data;
}
