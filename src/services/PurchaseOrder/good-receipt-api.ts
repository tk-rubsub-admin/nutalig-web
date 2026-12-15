import { api } from 'api/api';
import { Pagination } from 'services/general-type';
import { PurchaseOrderReceipt } from './purchase-order-type';

export interface QcWaitingItem {
  scheduledQcDate: string;
  receiptNo: string;
  purchaseOrderNo: string;
  deliveryId: number;
  deliveryNo: string;
  productName?: string | null;
  componentName?: string | null;
  lotNo?: string | null;
  receivedQuantity: number;
  allocatedQuantity: number;
  availableQuantity: number;
  qcStatus: 'WAITING_QC' | 'IN_PROGRESS';
  details: Array<{
    goodReceiptDetailId: number;
    deliveryDetailId: number;
    productName?: string | null;
    componentName?: string | null;
    lotNo?: string | null;
    receivedQuantity: number;
    allocatedQuantity: number;
    availableQuantity: number;
  }>;
}

export interface CreateQcInspectionRequest {
  receiptNo: string;
  inspectionDate: string;
  items: Array<{
    goodReceiptDetailId: number;
    inspectedQuantity: number;
    passQuantity: number;
    ngQuantity: number;
    holdQuantity: number;
    lostQuantity: number;
  }>;
}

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

export async function scheduleGoodReceiptQcDate(
  receiptNo: string,
  scheduledQcDate: string | null
): Promise<PurchaseOrderReceipt> {
  const response = await api.patch(
    `/v1/good-receipts/${encodeURIComponent(receiptNo)}/scheduled-qc-date`,
    { scheduledQcDate }
  );
  return response.data.data;
}

export async function getQcWaitingItems(): Promise<QcWaitingItem[]> {
  const response = await api.get('/v1/good-receipts/qc-waiting-items');
  return response.data.data || [];
}

export async function createQcInspection(
  purchaseOrderNo: string,
  deliveryId: number,
  payload: CreateQcInspectionRequest
) {
  const response = await api.post(
    `/v1/purchase-orders/${encodeURIComponent(purchaseOrderNo)}/deliveries/${deliveryId}/qc-inspections`,
    payload
  );
  return response.data.data;
}
