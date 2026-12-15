import { api } from 'api/api';
import {
  CreatePurchaseOrderRequest,
  CreatePurchaseOrderResponse,
  PurchaseOrderCbmPreview,
  PurchaseOrderCbmPreviewRequest,
  PurchaseOrderAttachmentDocumentType,
  PurchaseOrderPayment,
  PurchaseOrderPaymentRequest,
  PurchaseOrderPaymentSchedule,
  PurchaseOrderPaymentInstruction,
  PurchaseOrderPaymentInstructionRequest,
  PurchaseOrderRecord,
  PurchaseOrderProductionCalendarRecord,
  PurchaseOrderTimeline,
  PurchaseOrderProof,
  PurchaseOrderMilestoneCode,
  CompletePurchaseOrderProductionRequest,
  UpdatePurchaseOrderMilestoneRequest,
  SubmitPurchaseOrderProofRequest,
  SearchPurchaseOrderRequest,
  SearchPurchaseOrderResponse,
  SearchPendingSupplierPaymentRequest,
  SearchPendingSupplierPaymentResponse,
  ExchangeRateResponse,
  UpdatePurchaseOrderRequest,
  UpdatePurchaseOrderDeliveryRequest,
  PurchaseOrderDeliveryAttachment,
  PurchaseOrderDeliveryAttachmentSection,
  PurchaseOrderReceipt,
  CreatePurchaseOrderReceiptRequest,
  CartonLabelScan
} from './purchase-order-type';
import { DownloadDocumentResponse } from 'services/general-type';

function buildPurchaseOrderProofFormData(
  data: SubmitPurchaseOrderProofRequest,
  attachments: File[]
): FormData {
  const formData = new FormData();
  formData.append('proofType', data.proofType);
  formData.append('title', data.title);
  if (data.procurementNote) formData.append('procurementNote', data.procurementNote);
  if (data.dueDate) formData.append('dueDate', data.dueDate);
  attachments.forEach((file) => formData.append('attachments', file));
  return formData;
}

function buildPurchaseOrderPaymentFormData(
  data: PurchaseOrderPaymentRequest,
  attachments: File[]
): FormData {
  const formData = new FormData();
  if (data.scheduleId !== undefined && data.scheduleId !== null) {
    formData.append('scheduleId', String(data.scheduleId));
  }
  if (data.instructionId !== undefined && data.instructionId !== null) {
    formData.append('instructionId', String(data.instructionId));
  }
  formData.append('paymentType', data.paymentType);
  if (data.installmentNo !== undefined && data.installmentNo !== null) {
    formData.append('installmentNo', String(data.installmentNo));
  }
  formData.append('paymentDate', data.paymentDate);
  formData.append('amount', String(data.amount));
  if (data.amountThb !== undefined && data.amountThb !== null) {
    formData.append('amountThb', String(data.amountThb));
  }
  if (data.exchangeRate !== undefined && data.exchangeRate !== null) {
    formData.append('exchangeRate', String(data.exchangeRate));
  }
  formData.append('paymentMethod', data.paymentMethod);
  if (data.transferReference) formData.append('transferReference', data.transferReference);
  if (data.chequeBank) formData.append('chequeBank', data.chequeBank);
  if (data.chequeNo) formData.append('chequeNo', data.chequeNo);
  if (data.chequeDate) formData.append('chequeDate', data.chequeDate);
  if (data.chequeBranch) formData.append('chequeBranch', data.chequeBranch);
  if (data.remark) formData.append('remark', data.remark);
  if (data.requestKey) formData.append('requestKey', data.requestKey);
  attachments.forEach((file) => formData.append('attachments', file));
  return formData;
}

export const getPurchaseOrderCbmPreview = async (
  data: PurchaseOrderCbmPreviewRequest
): Promise<PurchaseOrderCbmPreview> => {
  const response = await api
    .post('/v1/purchase-orders/cbm-preview', data)
    .then((result) => result.data);
  return response.data;
};

export const createPurchaseOrder = async (
  data: CreatePurchaseOrderRequest,
  attachments: File[]
): Promise<CreatePurchaseOrderResponse> => {
  const formData = new FormData();
  formData.append('salesOrderNo', data.salesOrderNo);
  formData.append('supplierId', data.supplierId);
  formData.append('supplierShippingId', String(data.supplierShippingId));
  formData.append('supplierShippingRouteId', String(data.supplierShippingRouteId));
  data.salesOrderDetailIds?.forEach((id, index) => {
    formData.append(`salesOrderDetailIds[${index}]`, String(id));
  });
  if (data.docDate) {
    formData.append('docDate', data.docDate);
  }
  if (data.productionLeadTimeDay !== undefined && data.productionLeadTimeDay !== null) {
    formData.append('productionLeadTimeDay', String(data.productionLeadTimeDay));
  }
  if (data.shippingLeadTimeDay !== undefined && data.shippingLeadTimeDay !== null) {
    formData.append('shippingLeadTimeDay', String(data.shippingLeadTimeDay));
  }
  if (data.paymentTerm) {
    formData.append('paymentTerm', data.paymentTerm);
  }
  if (data.shippingMethodSnapshot) {
    formData.append('shippingMethodSnapshot', data.shippingMethodSnapshot);
  }
  if (data.containerSizeSnapshot) {
    formData.append('containerSizeSnapshot', data.containerSizeSnapshot);
  }
  if (data.supplierContactSnapshot !== undefined && data.supplierContactSnapshot !== null) {
    formData.append('supplierContactSnapshot', data.supplierContactSnapshot);
  }
  if (data.supplierContactNoSnapshot !== undefined && data.supplierContactNoSnapshot !== null) {
    formData.append('supplierContactNoSnapshot', data.supplierContactNoSnapshot);
  }
  if (data.supplierAddressSnapshot !== undefined && data.supplierAddressSnapshot !== null) {
    formData.append('supplierAddressSnapshot', data.supplierAddressSnapshot);
  }
  if (data.remark) {
    formData.append('remark', data.remark);
  }
  (data.items || []).forEach((item, index) => {
    if (item.salesOrderDetailId !== undefined && item.salesOrderDetailId !== null) {
      formData.append(`items[${index}].salesOrderDetailId`, String(item.salesOrderDetailId));
    }
    if (item.name !== undefined && item.name !== null) {
      formData.append(`items[${index}].name`, item.name);
    }
    if (item.spec !== undefined && item.spec !== null) {
      formData.append(`items[${index}].spec`, item.spec);
    }
    if (item.quantity !== undefined && item.quantity !== null) {
      formData.append(`items[${index}].quantity`, String(item.quantity));
    }
    if (item.supplierCurrency) {
      formData.append(`items[${index}].supplierCurrency`, item.supplierCurrency);
    }
    if (item.supplierUnitPrice !== undefined && item.supplierUnitPrice !== null) {
      formData.append(`items[${index}].supplierUnitPrice`, String(item.supplierUnitPrice));
    }
    if (item.supplierShippingCost !== undefined && item.supplierShippingCost !== null) {
      formData.append(`items[${index}].supplierShippingCost`, String(item.supplierShippingCost));
    }
  });
  attachments.forEach((file) => {
    formData.append('attachments', file);
  });

  const response = await api
    .post('/v1/purchase-orders', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    .then((result) => result.data);
  return response.data;
};

export const getPurchaseOrder = async (id: string): Promise<PurchaseOrderRecord> => {
  const response = await api
    .get('/v1/purchase-orders', {
      params: { id }
    })
    .then((result) => result.data);

  return response.data;
};

export const getPurchaseOrderProductionCalendar = async (
  start?: string,
  end?: string
): Promise<PurchaseOrderProductionCalendarRecord[]> => {
  const response = await api
    .get('/v1/purchase-orders/production-calendar', {
      params: { start, end }
    })
    .then((result) => result.data);
  return response.data;
};

export const getPurchaseOrderProductionTimeline = async (
  id: string
): Promise<PurchaseOrderTimeline> => {
  const response = await api
    .get(`/v1/purchase-orders/${id}/production-timeline`)
    .then((result) => result.data);
  return response.data;
};

export const notifySalesProductionStarted = async (purchaseOrderNo: string): Promise<void> => {
  await api.post(`/v1/purchase-orders/${purchaseOrderNo}/notify-sales-production-started`);
};

export const completePurchaseOrderMilestone = async (
  id: string,
  milestoneCode: PurchaseOrderMilestoneCode,
  data: UpdatePurchaseOrderMilestoneRequest = {}
): Promise<PurchaseOrderRecord> => {
  const response = await api
    .patch(`/v1/purchase-orders/${id}/milestones/${milestoneCode}/complete`, data)
    .then((result) => result.data);
  return response.data;
};

export const completePurchaseOrderProduction = async (
  purchaseOrderNo: string,
  data: CompletePurchaseOrderProductionRequest
): Promise<PurchaseOrderRecord> => {
  const response = await api
    .patch(`/v1/purchase-orders/${purchaseOrderNo}/production-complete`, data)
    .then((result) => result.data);
  return response.data;
};

export const reservePurchaseOrderDelivery = async (
  purchaseOrderNo: string
): Promise<PurchaseOrderRecord> => {
  const response = await api
    .post(`/v1/purchase-orders/${purchaseOrderNo}/deliveries/draft`)
    .then((result) => result.data);
  return response.data;
};

export const markPurchaseOrderDeliveryInTransit = async (
  purchaseOrderNo: string,
  deliveryId: number,
  trackingNumber: string,
  inTransitDate: string
): Promise<PurchaseOrderRecord> => {
  const response = await api
    .patch(`/v1/purchase-orders/${purchaseOrderNo}/deliveries/${deliveryId}/in-transit`, {
      trackingNumber,
      inTransitDate
    })
    .then((result) => result.data);
  return response.data;
};

export const uploadPurchaseOrderDeliveryAttachments = async (
  purchaseOrderNo: string,
  deliveryId: number,
  files: File[],
  deliverySection: PurchaseOrderDeliveryAttachmentSection
): Promise<PurchaseOrderDeliveryAttachment[]> => {
  let attachments: PurchaseOrderDeliveryAttachment[] = [];
  for (const file of files) {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api
      .post(
        `/v1/purchase-orders/${purchaseOrderNo}/deliveries/${deliveryId}/attachments`,
        formData,
        {
          params: { deliverySection },
          headers: { 'Content-Type': 'multipart/form-data' }
        }
      )
      .then((result) => result.data);
    attachments = response.data;
  }
  return attachments;
};

export const deletePurchaseOrderDeliveryAttachment = async (
  purchaseOrderNo: string,
  deliveryId: number,
  attachmentId: number
): Promise<PurchaseOrderDeliveryAttachment[]> => {
  const response = await api
    .delete(
      `/v1/purchase-orders/${purchaseOrderNo}/deliveries/${deliveryId}/attachments/${attachmentId}`
    )
    .then((result) => result.data);
  return response.data;
};

export const getPurchaseOrderDeliveryReceiveContext = async (
  purchaseOrderNo: string,
  deliveryId: number
): Promise<PurchaseOrderReceipt> => {
  const response = await api
    .get(`/v1/purchase-orders/${purchaseOrderNo}/deliveries/${deliveryId}/receive`)
    .then((result) => result.data);
  return response.data;
};

export const getPurchaseOrderDelivery = async (
  purchaseOrderNo: string,
  deliveryId: number
) => {
  const response = await api.get(
    `/v1/purchase-orders/${purchaseOrderNo}/deliveries/${deliveryId}`
  );
  return response.data.data;
};


export const createPurchaseOrderDeliveryReceipt = async (
  purchaseOrderNo: string,
  deliveryId: number,
  data: CreatePurchaseOrderReceiptRequest
): Promise<PurchaseOrderReceipt> => {
  const response = await api
    .post(`/v1/purchase-orders/${purchaseOrderNo}/deliveries/${deliveryId}/receipts`, data)
    .then((result) => result.data);
  return response.data;
};

export const getPurchaseOrderDeliveryReceipts = async (
  purchaseOrderNo: string,
  deliveryId: number
): Promise<PurchaseOrderReceipt[]> => {
  const response = await api
    .get(`/v1/purchase-orders/${purchaseOrderNo}/deliveries/${deliveryId}/receipts`)
    .then((result) => result.data);
  return response.data;
};

export const cancelPurchaseOrderReceipt = async (
  receiptNo: string
): Promise<PurchaseOrderReceipt> => {
  const response = await api
    .patch(`/v1/good-receipts/${receiptNo}/cancel`)
    .then((result) => result.data);
  return response.data;
};

export const getPurchaseOrderReceipt = async (receiptNo: string): Promise<PurchaseOrderReceipt> => {
  const response = await api
    .get(`/v1/good-receipts/${receiptNo}`)
    .then((result) => result.data);
  return response.data;
};

export const updatePurchaseOrderDelivery = async (
  purchaseOrderNo: string,
  deliveryId: number,
  data: UpdatePurchaseOrderDeliveryRequest
): Promise<PurchaseOrderRecord> => {
  const response = await api
    .patch(`/v1/purchase-orders/${purchaseOrderNo}/deliveries/${deliveryId}`, data)
    .then((result) => result.data);
  return response.data;
};

export const updatePurchaseOrderProductionExpectedEndDate = async (
  id: string,
  plannedDate: string
): Promise<PurchaseOrderRecord> => {
  const response = await api
    .patch(`/v1/purchase-orders/${id}/production-expected-end-date`, { plannedDate })
    .then((result) => result.data);
  return response.data;
};

export const skipPurchaseOrderMilestone = async (
  id: string,
  milestoneCode: PurchaseOrderMilestoneCode,
  reason: string
): Promise<PurchaseOrderTimeline> => {
  const response = await api
    .patch(`/v1/purchase-orders/${id}/milestones/${milestoneCode}/skip`, { note: reason })
    .then((result) => result.data);
  return response.data;
};

export const getPurchaseOrderProofs = async (
  purchaseOrderNo: string
): Promise<PurchaseOrderProof[]> => {
  const response = await api
    .get(`/v1/purchase-orders/${purchaseOrderNo}/proofs`)
    .then((result) => result.data);
  return response.data;
};

export const getPurchaseOrderProof = async (proofId: number): Promise<PurchaseOrderProof> => {
  const response = await api
    .get(`/v1/purchase-order-proofs/${proofId}`)
    .then((result) => result.data);
  return response.data;
};

export const resendPurchaseOrderProofNotification = async (
  proofId: number
): Promise<PurchaseOrderProof> => {
  const response = await api
    .post(`/v1/purchase-order-proofs/${proofId}/resend-notification`)
    .then((result) => result.data);
  return response.data;
};

export const submitPurchaseOrderProof = async (
  purchaseOrderNo: string,
  data: SubmitPurchaseOrderProofRequest,
  attachments: File[]
): Promise<PurchaseOrderProof> => {
  const response = await api
    .post(
      `/v1/purchase-orders/${purchaseOrderNo}/proofs`,
      buildPurchaseOrderProofFormData(data, attachments),
      { headers: { 'Content-Type': 'multipart/form-data' } }
    )
    .then((result) => result.data);
  return response.data;
};

export const resubmitPurchaseOrderProof = async (
  proofId: number,
  data: SubmitPurchaseOrderProofRequest,
  attachments: File[]
): Promise<PurchaseOrderProof> => {
  const response = await api
    .post(
      `/v1/purchase-order-proofs/${proofId}/revisions`,
      buildPurchaseOrderProofFormData(data, attachments),
      { headers: { 'Content-Type': 'multipart/form-data' } }
    )
    .then((result) => result.data);
  return response.data;
};

export const approvePurchaseOrderProof = async (
  proofId: number,
  comment?: string
): Promise<PurchaseOrderProof> => {
  const response = await api
    .post(`/v1/purchase-order-proofs/${proofId}/approve`, { comment: comment || null })
    .then((result) => result.data);
  return response.data;
};

export const requestPurchaseOrderProofChanges = async (
  proofId: number,
  reason: string
): Promise<PurchaseOrderProof> => {
  const response = await api
    .post(`/v1/purchase-order-proofs/${proofId}/request-changes`, { reason })
    .then((result) => result.data);
  return response.data;
};

export const cancelPurchaseOrderProof = async (proofId: number): Promise<PurchaseOrderProof> => {
  const response = await api
    .post(`/v1/purchase-order-proofs/${proofId}/cancel`)
    .then((result) => result.data);
  return response.data;
};

export const viewPurchaseOrder = async (id: string, original: boolean, copy: boolean) => {
  const response = await api
    .get('/v1/purchase-orders/document', {
      params: {
        id,
        format: 'PDF',
        isOriginal: original,
        isCopy: copy
      }
    })
    .then((result) => result);

  return response;
};

export const generatePurchaseOrderCartonLabel = async (
  purchaseOrderNo: string,
  detailId: number,
  packageId: number,
  componentId?: number | null
): Promise<DownloadDocumentResponse> => {
  const response = await api
    .get(
      `/v1/purchase-orders/${purchaseOrderNo}/details/${detailId}/packages/${packageId}/carton-label`,
      { params: { format: 'PDF', componentId: componentId || undefined } }
    )
    .then((result) => result.data);
  return response;
};

export const generatePurchaseOrderDeliveryCartonLabel = async (
  purchaseOrderNo: string,
  deliveryId: number,
  deliveryDetailId: number,
  componentId?: number | null
): Promise<DownloadDocumentResponse> => {
  const response = await api
    .get(
      `/v1/purchase-orders/${purchaseOrderNo}/deliveries/${deliveryId}/details/${deliveryDetailId}/carton-label`,
      { params: { format: 'PDF', componentId: componentId || undefined } }
    )
    .then((result) => result.data);
  return response;
};

export const scanPurchaseOrderCartonLabel = async (token: string): Promise<CartonLabelScan> => {
  const response = await api
    .get('/v1/purchase-orders/carton-label/scan', { params: { token } })
    .then((result) => result.data);
  return response.data;
};

export const scanPurchaseOrderDeliveryDetail = async (
  purchaseOrderNo: string,
  deliveryId: number,
  deliveryDetailId: number
): Promise<CartonLabelScan> => {
  const response = await api
    .get(`/v1/purchase-orders/${purchaseOrderNo}/deliveries/${deliveryId}/details/${deliveryDetailId}/warehouse-receive-context`)
    .then((result) => result.data);
  return response.data;
};

export const markPurchaseOrderDeliveryDetailReceived = async (
  purchaseOrderNo: string,
  deliveryId: number,
  deliveryDetailId: number,
  data: {
    token?: string;
    receivedCartonCount: number;
    piecesPerCarton: number;
  }
) => {
  const response = await api
    .post(
      `/v1/purchase-orders/${purchaseOrderNo}/deliveries/${deliveryId}/details/${deliveryDetailId}/warehouse-receive`,
      { ...data, token: data.token || undefined }
    )
    .then((result) => result.data);
  return response.data;
};

export const updatePurchaseOrder = async (
  id: string,
  data: UpdatePurchaseOrderRequest
): Promise<PurchaseOrderRecord> => {
  const response = await api.patch(`/v1/purchase-orders/${id}`, data).then((result) => result.data);
  return response.data;
};

export const checkPurchaseOrderLateStart = async (purchaseOrderNo: string): Promise<boolean> => {
  const response = await api
    .get(`/v1/purchase-orders/${purchaseOrderNo}/late-start-check`)
    .then((result) => result.data);
  return response.data;
};

export const startPurchaseOrderRun = async (
  id: string,
  lateStartReason?: string | null,
  startRunOverrideReason?: string | null
): Promise<PurchaseOrderRecord> => {
  const response = await api
    .post(`/v1/purchase-orders/${id}/start-run`, {
      lateStartReason: lateStartReason || null,
      startRunOverrideReason: startRunOverrideReason || null
    })
    .then((result) => result.data);
  return response.data;
};

export const cancelPurchaseOrder = async (id: string): Promise<PurchaseOrderRecord> => {
  const response = await api
    .patch(`/v1/purchase-orders/${id}/cancel`)
    .then((result) => result.data);
  return response.data;
};

export const closePurchaseOrder = async (id: string): Promise<PurchaseOrderRecord> => {
  const response = await api.patch(`/v1/purchase-orders/${id}/close`).then((result) => result.data);
  return response.data;
};

export const uploadPurchaseOrderAttachments = async (
  id: string,
  files: File[],
  documentType: PurchaseOrderAttachmentDocumentType
): Promise<PurchaseOrderRecord> => {
  const formData = new FormData();
  formData.append('documentType', documentType);
  files.forEach((file) => {
    formData.append('attachments', file);
  });

  const response = await api
    .post(`/v1/purchase-orders/${id}/attachments`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    .then((result) => result.data);

  return response.data;
};

export const deletePurchaseOrderAttachment = async (
  id: string,
  attachmentId: number
): Promise<PurchaseOrderRecord> => {
  const response = await api
    .delete(`/v1/purchase-orders/${id}/attachments/${attachmentId}`)
    .then((result) => result.data);

  return response.data;
};

export const createPurchaseOrderPayment = async (
  id: string,
  data: PurchaseOrderPaymentRequest,
  attachments: File[]
): Promise<PurchaseOrderPayment> => {
  const response = await api
    .post(
      `/v1/purchase-orders/${id}/payments`,
      buildPurchaseOrderPaymentFormData(data, attachments),
      {
        headers: { 'Content-Type': 'multipart/form-data' }
      }
    )
    .then((result) => result.data);
  return response.data;
};

export const getPurchaseOrderPayments = async (id: string): Promise<PurchaseOrderPayment[]> => {
  const response = await api
    .get(`/v1/purchase-orders/${id}/payments`)
    .then((result) => result.data);
  return response.data;
};

export const getPurchaseOrderPaymentSchedules = async (
  id: string
): Promise<PurchaseOrderPaymentSchedule[]> => {
  const response = await api
    .get(`/v1/purchase-orders/${id}/payment-schedules`)
    .then((result) => result.data);
  return response.data;
};

export const getPurchaseOrderPaymentInstructions = async (
  id: string
): Promise<PurchaseOrderPaymentInstruction[]> => {
  const response = await api
    .get(`/v1/purchase-orders/${id}/payment-instructions`)
    .then((result) => result.data);
  return response.data;
};

export const createPurchaseOrderPaymentInstruction = async (
  id: string,
  data: PurchaseOrderPaymentInstructionRequest
): Promise<PurchaseOrderPaymentInstruction> => {
  const response = await api
    .post(`/v1/purchase-orders/${id}/payment-instructions`, data)
    .then((result) => result.data);
  return response.data;
};

export const createPurchaseOrderPaymentInstructionDraft = async (
  id: string, data: PurchaseOrderPaymentInstructionRequest
): Promise<PurchaseOrderPaymentInstruction> => {
  const response = await api.post(`/v1/purchase-orders/${id}/payment-instructions/drafts`, data).then((r) => r.data);
  return response.data;
};

export const submitPurchaseOrderPaymentInstructionDraft = async (
  id: string, instructionId: number, data: PurchaseOrderPaymentInstructionRequest
): Promise<PurchaseOrderPaymentInstruction> => {
  const response = await api.post(`/v1/purchase-orders/${id}/payment-instructions/${instructionId}/submit`, data).then((r) => r.data);
  return response.data;
};

export const updatePurchaseOrderPaymentInstruction = async (
  id: string,
  instructionId: number,
  data: PurchaseOrderPaymentInstructionRequest
): Promise<PurchaseOrderPaymentInstruction> => {
  const response = await api
    .patch(`/v1/purchase-orders/${id}/payment-instructions/${instructionId}`, data)
    .then((result) => result.data);
  return response.data;
};

export const cancelPurchaseOrderPaymentInstruction = async (
  id: string,
  instructionId: number
): Promise<PurchaseOrderPaymentInstruction> => {
  const response = await api
    .post(`/v1/purchase-orders/${id}/payment-instructions/${instructionId}/cancel`)
    .then((result) => result.data);
  return response.data;
};

export const confirmPurchaseOrderPaymentInstructionPaid = async (
  id: string,
  instructionId: number
): Promise<PurchaseOrderPaymentInstruction> => {
  const response = await api
    .post(`/v1/purchase-orders/${id}/payment-instructions/${instructionId}/confirm-paid`)
    .then((result) => result.data);
  return response.data;
};

export const updatePurchaseOrderPayment = async (
  id: string,
  paymentId: number,
  data: PurchaseOrderPaymentRequest,
  attachments: File[]
): Promise<PurchaseOrderPayment> => {
  const response = await api
    .patch(
      `/v1/purchase-orders/${id}/payments/${paymentId}`,
      buildPurchaseOrderPaymentFormData(data, attachments),
      { headers: { 'Content-Type': 'multipart/form-data' } }
    )
    .then((result) => result.data);
  return response.data;
};

export const approvePurchaseOrderPayment = async (
  id: string,
  paymentId: number
): Promise<PurchaseOrderPayment> => {
  const response = await api
    .post(`/v1/purchase-orders/${id}/payments/${paymentId}/approve`)
    .then((result) => result.data);
  return response.data;
};

export const rejectPurchaseOrderPayment = async (
  id: string,
  paymentId: number,
  reason: string
): Promise<PurchaseOrderPayment> => {
  const response = await api
    .post(`/v1/purchase-orders/${id}/payments/${paymentId}/reject`, { reason })
    .then((result) => result.data);
  return response.data;
};

export const voidPurchaseOrderPayment = async (
  id: string,
  paymentId: number,
  reason: string
): Promise<PurchaseOrderPayment> => {
  const response = await api
    .post(`/v1/purchase-orders/${id}/payments/${paymentId}/void`, { reason })
    .then((result) => result.data);
  return response.data;
};

export const searchPurchaseOrders = async (
  data: SearchPurchaseOrderRequest,
  page: number,
  size: number
): Promise<SearchPurchaseOrderResponse> => {
  const response = await api
    .post('/v1/purchase-orders/search', data, {
      params: {
        page,
        size
      }
    })
    .then((result) => result.data);

  return response;
};

export const searchPendingSupplierPayments = async (
  data: SearchPendingSupplierPaymentRequest,
  page: number,
  size: number
): Promise<SearchPendingSupplierPaymentResponse> => {
  const response = await api
    .post('/v1/purchase-orders/pending-payments/search', data, { params: { page, size } })
    .then((result) => result.data);
  return response;
};

export const getExchangeRate = async (
  baseCurrency: string,
  quoteCurrency: string
): Promise<ExchangeRateResponse> => {
  const response = await api
    .get(`/v1/exchange-rates/${baseCurrency}/${quoteCurrency}`)
    .then((result) => result.data);
  return response.data;
};

export const notifySuperAdminsOfPaymentSchedule = async (
  purchaseOrderNo: string,
  scheduleId: number
): Promise<string> => {
  const response = await api
    .post(
      `/v1/purchase-orders/${purchaseOrderNo}/payment-schedules/${scheduleId}/notify-super-admins`
    )
    .then((result) => result.data);
  return response.data;
};

export const notifyAccountingAdminsOfPaymentSchedule = async (
  purchaseOrderNo: string,
  scheduleId: number
): Promise<string> => {
  const response = await api
    .post(
      `/v1/purchase-orders/${purchaseOrderNo}/payment-schedules/${scheduleId}/notify-accounting-admins`
    )
    .then((result) => result.data);
  return response.data;
};

export const notifyAccountingAdminsForSavePayment = async (
  purchaseOrderNo: string,
  scheduleId: number
): Promise<string> => {
  const response = await api
    .post(
      `/v1/purchase-orders/${purchaseOrderNo}/payment-schedules/${scheduleId}/notify-save-payment`
    )
    .then((result) => result.data);
  return response.data;
};
