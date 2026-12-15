import { api } from 'api/api';
import { DownloadDocumentResponse, Pagination } from 'services/general-type';

export type QcInspectionStatus = 'DRAFT' | 'SUBMITTED' | 'CONFIRMED' | 'CANCELLED';
export type QcResultStatus = 'PENDING' | 'PASS' | 'PARTIAL_PASS' | 'NG' | 'HOLD' | 'LOSS';

export interface QcInspectionItem {
  id: number;
  goodReceiptDetailId?: number | null;
  deliveryDetailId?: number | null;
  productName?: string | null;
  componentName?: string | null;
  lotNo?: string | null;
  inspectedQuantity: number;
  passQuantity?: number;
  ngQuantity?: number;
  holdQuantity?: number;
  lostQuantity?: number;
  qcResult: QcResultStatus;
  issues?: QcIssueCase[];
}

export interface QcIssueCase {
  id: number;
  issueType?: string | null;
  cause?: string | null;
  claimRequired?: boolean | null;
  claimQuantity?: number | null;
  damageAmount?: number | null;
  resolution?: string | null;
  claimStatus?: string | null;
  remark?: string | null;
}

export interface QcInspectionRecord {
  id: number;
  inspectionNo: string;
  purchaseOrderNo: string;
  deliveryId: number;
  deliveryNo: string;
  receiptNo?: string | null;
  inspectionDate: string;
  inspectionType: 'INITIAL' | 'REINSPECTION';
  status: QcInspectionStatus;
  resultStatus?: QcResultStatus | null;
  createdByDisplayName?: string | null;
  items: QcInspectionItem[];
}

export interface SearchQcInspectionRequest {
  inspectionNo: string;
  receiptNo: string;
  status: QcInspectionStatus | '';
  inspectionDateStart: string;
  inspectionDateEnd: string;
}

export interface SearchQcInspectionResponse {
  data: {
    records: QcInspectionRecord[];
    pagination: Pagination;
  };
}

export async function searchQcInspections(
  filters: SearchQcInspectionRequest,
  page = 1,
  size = 10
): Promise<SearchQcInspectionResponse> {
  const response = await api.get('/v1/qc-inspections', {
    params: { ...filters, page, size }
  });
  return response.data;
}

export async function getQcInspection(inspectionId: number): Promise<QcInspectionRecord> {
  const response = await api.get(`/v1/qc-inspections/${inspectionId}`);
  return response.data.data;
}

export async function getQcDoc(inspectionId: number): Promise<DownloadDocumentResponse> {
  const response = await api.get(`/v1/qc-inspections/${inspectionId}/document`, {
    params: { format: 'PDF', lang: 'TH' }
  });
  return response.data;
}
