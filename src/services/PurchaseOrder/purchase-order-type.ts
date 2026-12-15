import { Supplier, SupplierShipping } from 'services/Supplier/supplier-type';
import { Customer } from 'services/Customer/customer-type';
import { SystemConfig } from 'services/Config/config-type';
import { DocumentStatusProfile } from 'services/document-status-type';
import { Pagination } from 'services/general-type';

export interface CartonLabelScan {
  purchaseOrderNo: string;
  deliveryId?: number | null;
  deliveryDetailId?: number | null;
  purchaseOrderDetailId?: number | null;
  purchaseOrderDetailPackageId?: number | null;
  componentId?: number | null;
  productName?: string | null;
  spec?: string | null;
  componentCode?: string | null;
  componentName?: string | null;
  componentSpecification?: string | null;
  packageDimension?: string | null;
  packageWeight?: string | null;
  packageCapacity?: string | null;
  deliveryDetail?: PurchaseOrderDeliveryDetail | null;
}

export interface PurchaseOrderDeliveryDetail {
  id?: number;
  scrapBoxId?: number | null;
  purchaseOrderDetailId: number;
  purchaseOrderDetailComponentId: number | null;
  productName?: string | null;
  componentName?: string | null;
  quantity: number;
  cartonCount?: number | null;
  piecesPerCarton?: number | null;
  receivedCartonCount?: number | null;
  receivedPiecesPerCarton?: number | null;
  receivedQuantity?: number | null;
  warehouseReceivedAt?: string | null;
  warehouseReceivedBy?: string | null;
  warehouseReceivedByName?: string | null;
  receiveStatus?: 'PENDING' | 'RECEIVED_AT_WAREHOUSE' | null;
  netWeightKg?: number | null;
  grossWeightKg?: number | null;
  lengthCm?: number | null;
  widthCm?: number | null;
  heightCm?: number | null;
  cbmM3?: number | null;
  sortOrder?: number | null;
}

export interface MarkPurchaseOrderDeliveryDetailReceivedRequest {
  token: string;
  receivedCartonCount: number;
  piecesPerCarton: number;
}

export interface CreatePurchaseOrderRequest {
  salesOrderNo: string;
  supplierId: string;
  supplierShippingId: number;
  supplierShippingRouteId?: number | null;
  salesOrderDetailIds?: number[];
  docDate?: string;
  productionLeadTimeDay?: number | null;
  shippingLeadTimeDay?: number | null;
  paymentTerm?: string | null;
  shippingMethodSnapshot?: string | null;
  containerSizeSnapshot?: string | null;
  supplierContactSnapshot?: string | null;
  supplierContactNoSnapshot?: string | null;
  supplierAddressSnapshot?: string | null;
  remark?: string;
  items?: CreatePurchaseOrderItemRequest[];
}

export interface CreatePurchaseOrderItemRequest {
  salesOrderDetailId?: number | null;
  name?: string | null;
  spec?: string | null;
  quantity?: number | null;
  supplierCurrency?: string | null;
  supplierUnitPrice?: number | null;
  supplierShippingCost?: number | null;
  components?: PurchaseOrderDetailComponentRequest[];
  lineType?: 'PRODUCT' | 'SAMPLE_COST' | 'SCREENING_COST' | 'ADDITIONAL_COST' | 'MOLE_COST' | null;
}

export interface PurchaseOrderDetailComponentRequest {
  sourceQuoteDetailPackageId?: number | null;
  componentCode?: string | null;
  componentName?: string | null;
  specification?: string | null;
  quantityPerItem?: number | null;
  unit?: string | null;
  remark?: string | null;
  sortOrder?: number | null;
}

export interface CreatePurchaseOrderResponse {
  purchaseOrderNo: string;
}

export interface PurchaseOrderCbmPreviewRequest {
  salesOrderNo: string;
  items: Array<{ salesOrderDetailId: number; quantity: number }>;
}

export interface PurchaseOrderPackageSnapshot {
  id?: number | null;
  sourcePackageId?: number | null;
  packageName?: string | null;
  packageDimension?: string | null;
  packageWeight?: string | null;
  packageCapacity?: string | null;
  widthCm?: number | null;
  lengthCm?: number | null;
  heightCm?: number | null;
  capacityQty?: number | null;
  cartonCount?: number | null;
  cbmPerCarton?: number | null;
  totalCbm?: number | null;
  selectedForCalculation?: boolean | null;
  sortOrder?: number | null;
}

export interface PurchaseOrderCbmPreview {
  totalCbm: number;
  unavailableItemCount: number;
  items: Array<{
    salesOrderDetailId: number;
    supplierQuoteTierId?: number | null;
    quantity: number;
    totalCbm?: number | null;
    available: boolean;
    reason?: string | null;
    packages: PurchaseOrderPackageSnapshot[];
  }>;
}

export interface UpdatePurchaseOrderItemRequest {
  id?: number | null;
  salesOrderDetailId?: number | null;
  name?: string | null;
  type?: string | null;
  capacity?: string | null;
  size?: string | null;
  spec?: string | null;
  quantity?: number | null;
  supplierCurrency?: string | null;
  supplierUnitPrice?: number | null;
  exchangeRate?: number | null;
  supplierShippingCost?: number | null;
  supplierTotalUnitCost?: number | null;
  imageUrl?: string | null;
  rfqDetailId?: number | null;
  rfqTierId?: number | null;
  quotationDetailId?: number | null;
  shippingMethod?: string | null;
  supplierQuoteTierId?: number | null;
  components?: PurchaseOrderDetailComponentRequest[];
  lineType?: 'PRODUCT' | 'SAMPLE_COST' | 'SCREENING_COST' | 'ADDITIONAL_COST' | 'MOLE_COST' | null;
}

export interface UpdatePurchaseOrderRequest {
  docDate?: string | null;
  productionLeadTimeDay?: number | null;
  shippingLeadTimeDay?: number | null;
  paymentTerm?: string | null;
  remark?: string | null;
  items?: UpdatePurchaseOrderItemRequest[];
}

export interface SearchPurchaseOrderRequest {
  purchaseOrderNo?: string;
  salesOrderNo?: string;
  salesId?: string;
  supplierId?: string;
  docDateStart?: string;
  docDateEnd?: string;
  status?: string | null;
  statuses?: string[];
  shippingMethod?: string;
  keyword?: string;
}

export interface SearchPendingSupplierPaymentRequest {
  supplierId?: string;
  docDateStart?: string;
  docDateEnd?: string;
  keyword?: string;
  scheduleStatus?: PurchaseOrderPaymentScheduleStatus;
}

export interface PendingSupplierPaymentRecord {
  purchaseOrderNo: string;
  salesOrderNo: string;
  supplierId: string;
  supplierName: string;
  docDate: string | null;
  currency: string;
  scheduleId: number;
  installmentNo: number;
  paymentType: PurchaseOrderPaymentType;
  percentage: number;
  expectedAmount: number;
  paidAmount: number;
  pendingAmount: number;
  outstandingAmount: number;
  payableAmount: number;
  expectedAmountThb: number;
  paidAmountThb: number;
  pendingAmountThb: number;
  outstandingAmountThb: number;
  payableAmountThb: number;
  dueDate: string | null;
}

export interface SearchPendingSupplierPaymentResponse {
  status: string;
  data: {
    records: PendingSupplierPaymentRecord[];
    pagination: Pagination;
  };
}

export interface ExchangeRateResponse {
  date: string;
  base: string;
  quote: string;
  rate: number;
}

export interface PurchaseOrderItem {
  id: number;
  salesOrderDetailId: number | null;
  lineNo: number | null;
  name: string;
  type: string | null;
  capacity: string | null;
  size: string | null;
  spec: string | null;
  quantity: number;
  supplierCurrency: string | null;
  supplierUnitPrice: number | null;
  exchangeRate: number | null;
  supplierShippingCost: number | null;
  supplierTotalUnitCost: number | null;
  amountSupplierCurrency: number | null;
  amountThb: number | null;
  imageUrl: string | null;
  rfqDetailId?: number | null;
  rfqTierId?: number | null;
  rfqTierSplitId?: number | null;
  quotationDetailId?: number | null;
  shippingMethod?: string | null;
  supplierQuoteTierId?: number | null;
  packages?: PurchaseOrderPackageSnapshot[];
  components?: PurchaseOrderDetailComponent[];
}

export interface PurchaseOrderDetailComponent extends PurchaseOrderDetailComponentRequest {
  id?: number | null;
  totalQuantity?: number | null;
}

export type PurchaseOrderAttachmentDocumentType =
  | 'FACTORY_CONTRACT'
  | 'FINAL_ARTWORK'
  | 'PAYMENT_SLIP'
  | 'OTHER';

export interface PurchaseOrderAttachment {
  id: number;
  purchaseOrderNo: string;
  documentType?: PurchaseOrderAttachmentDocumentType | null;
  fileName: string | null;
  originalFileName: string | null;
  fileUrl: string | null;
  contentType: string | null;
  fileSize: number | null;
  remark: string | null;
  lateStartReason: string | null;
  sortOrder: number | null;
}

export type PurchaseOrderPaymentType = 'DEPOSIT' | 'BALANCE' | 'INSTALLMENT' | 'OTHER';
export type PurchaseOrderPaymentMethod = 'TRANSFER' | 'CHEQUE' | 'CASH';
export type PurchaseOrderPaymentStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'VOIDED';
export type PurchaseOrderPaymentLifecycleStatus = 'UNPAID' | 'PARTIALLY_PAID' | 'PAID';
export type PurchaseOrderPaymentScheduleStatus =
  | 'UNPAID'
  | 'AWAITING_PAYMENT_SETUP'
  | 'AWAITING_PAYMENT'
  | 'PARTIALLY_PAID'
  | 'PAID';

export interface PurchaseOrderPaymentSchedule {
  id: number;
  installmentNo: number;
  paymentType: PurchaseOrderPaymentType;
  percentage: number;
  expectedAmount: number;
  expectedAmountThb: number;
  paidAmount: number;
  paidAmountThb: number;
  pendingAmount: number;
  pendingAmountThb: number;
  outstandingAmount: number;
  outstandingAmountThb: number;
  status: PurchaseOrderPaymentScheduleStatus;
  dueDate: string | null;
}

export type PurchaseOrderPaymentInstructionStatus =
  | 'DRAFT'
  | 'AWAITING_PAYMENT'
  | 'PARTIALLY_PAID'
  | 'PAID'
  | 'CANCELLED';

export interface PurchaseOrderPaymentInstruction {
  id: number;
  scheduleId: number;
  installmentNo: number;
  amount: number;
  amountThb: number | null;
  currency: string;
  exchangeRate: number | null;
  plannedPaymentDate: string;
  paidAmount: number;
  paidAmountThb: number;
  confirmedPaidDate?: string | null;
  status: PurchaseOrderPaymentInstructionStatus;
  remark: string | null;
  createdDate: string | null;
}

export interface PurchaseOrderPaymentInstructionRequest {
  scheduleId: number;
  amount?: number;
  amountThb?: number | null;
  exchangeRate?: number | null;
  plannedPaymentDate: string;
  remark?: string | null;
}

export interface PurchaseOrderPaymentRequest {
  scheduleId?: number | null;
  instructionId?: number | null;
  paymentType: PurchaseOrderPaymentType;
  installmentNo?: number | null;
  paymentDate: string;
  amount: number;
  amountThb?: number | null;
  exchangeRate?: number | null;
  paymentMethod: PurchaseOrderPaymentMethod;
  transferReference?: string | null;
  chequeBank?: string | null;
  chequeNo?: string | null;
  chequeDate?: string | null;
  chequeBranch?: string | null;
  remark?: string | null;
  requestKey?: string | null;
}

export interface PurchaseOrderPaymentAttachment {
  id: number;
  fileName: string | null;
  originalFileName: string | null;
  fileUrl: string | null;
  contentType: string | null;
  fileSize: number | null;
  sortOrder: number | null;
}

export interface PurchaseOrderPayment {
  id: number;
  scheduleId: number | null;
  instructionId?: number | null;
  paymentType: PurchaseOrderPaymentType;
  installmentNo: number | null;
  paymentDate: string;
  amount: number;
  currency: string;
  exchangeRate: number;
  amountThb: number;
  paymentMethod: PurchaseOrderPaymentMethod;
  transferReference: string | null;
  chequeBank: string | null;
  chequeNo: string | null;
  chequeDate: string | null;
  chequeBranch: string | null;
  remark: string | null;
  status: PurchaseOrderPaymentStatus;
  rejectionReason: string | null;
  approvedDate: string | null;
  rejectedDate: string | null;
  voidedDate: string | null;
  voidReason: string | null;
  createdDate: string | null;
  updatedDate: string | null;
  attachments: PurchaseOrderPaymentAttachment[];
}

export interface PurchaseOrderRecord {
  purchaseOrderNo: string;
  salesOrderNo: string | null;
  salesName?: string | null;
  procurementName?: string | null;
  deliveryDate: string | null;
  docDate: string | null;
  poMonth: string | null;
  productionLeadTimeDay: number | null;
  shippingLeadTimeDay: number | null;
  status: string;
  statusProfile?: DocumentStatusProfile;
  currency: string | null;
  exchangeRate: number | null;
  supplier: Supplier | null;
  supplierShipping: SupplierShipping | null;
  paymentTerm: SystemConfig | null;
  subTotal: number;
  subTotalThb: number;
  grandTotal: number;
  grandTotalThb: number;
  paymentStatus: PurchaseOrderPaymentLifecycleStatus;
  paidTotal: number;
  paidTotalThb: number;
  outstandingTotal: number;
  outstandingTotalThb: number;
  totalCbm?: number | null;
  remark: string | null;
  lateStartReason: string | null;
  productionStartedDate: string | null;
  startRunOverrideReason: string | null;
  productionExpectedEndDate: string | null;
  productionCompletedDate: string | null;
  revNo: number | null;
  supplierNameSnapshot: string | null;
  supplierAddressSnapshot: string | null;
  supplierContactSnapshot: string | null;
  supplierPhoneSnapshot: string | null;
  supplierContactNoSnapshot: string | null;
  shippingMethodSnapshot: string | null;
  carCodeSnapshot: string | null;
  containerSizeSnapshot: string | null;
  supplierShippingRouteIdSnapshot?: number | null;
  supplierShippingRouteCodeSnapshot?: string | null;
  supplierShippingRouteOriginSnapshot?: string | null;
  supplierShippingRouteDestinationSnapshot?: string | null;
  attachments: PurchaseOrderAttachment[];
  items: PurchaseOrderItem[];
  deliveries?: PurchaseOrderDeliveryRecord[];
}

export interface PurchaseOrderDeliveryScrapBox {
  id?: number;
  netWeightKg?: number | null;
  grossWeightKg?: number | null;
  lengthCm?: number | null;
  widthCm?: number | null;
  heightCm?: number | null;
  cbmM3?: number | null;
  sortOrder?: number | null;
}

export type PurchaseOrderDeliveryAttachmentSection = 'DELIVERY_HANDOVER' | 'GOODS_RECEIPT';

export interface PurchaseOrderDeliveryAttachment {
  id: number;
  deliveryId: number;
  fileName: string;
  fileUrl: string;
  deliverySection: PurchaseOrderDeliveryAttachmentSection;
  uploadedBy: string | null;
  uploadedAt: string;
}

export type DeliveryContainerStatus = 'NOT_ASSIGNED' | 'PARTIALLY_ASSIGNED' | 'ASSIGNED';

export interface PurchaseOrderDeliveryRecord {
  id: number;
  deliveryNo?: string;
  containerStatus?: DeliveryContainerStatus | null;
  containers?: Array<{ id: number; containerJobNo: string; containerNo?: string | null }>;
  purchaseOrderNo?: string;
  shippedAt?: string | null;
  expectedWarehouseDate?: string | null;
  receivedAt?: string | null;
  shippingMethod?: string | null;
  trackingNumber?: string | null;
  inTransitDate?: string | null;
  shippingLocationId?: number | null;
  shippingLocationName?: string | null;
  supplierShippingId?: number | null;
  supplierShippingName?: string | null;
  supplierShipping?: SupplierShipping | null;
  supplierShippingRouteId?: number | null;
  shippingRouteCode?: string | null;
  originLocationName?: string | null;
  destinationLocationName?: string | null;
  status:
    | 'DRAFT'
    | 'HANDED_OVER_TO_CARRIER'
    | 'IN_TRANSIT'
    | 'PARTIALLY_RECEIVED'
    | 'RECEIVED_AT_WAREHOUSE'
    | 'STORE_RECEIVE_CONFIRMED'
    | 'RECEIVED_WITH_ISSUE'
    | 'CANCELLED';
  remark?: string | null;
  createdBy?: string | null;
  updatedBy?: string | null;
  createdDate?: string | null;
  updatedDate?: string | null;
  scrapBoxes?: PurchaseOrderDeliveryScrapBox[];
  attachments?: PurchaseOrderDeliveryAttachment[];
  details: Array<{
    scrapBoxId?: number | null;
    id?: number;
    purchaseOrderDetailId: number;
    purchaseOrderDetailComponentId: number | null;
    productName?: string | null;
    componentName?: string | null;
    quantity: number;
    cartonCount?: number | null;
    piecesPerCarton?: number | null;
    receivedCartonCount?: number | null;
    receivedPiecesPerCarton?: number | null;
    receivedQuantity?: number | null;
    receiveStatus?: 'PENDING' | 'RECEIVED_AT_WAREHOUSE' | null;
    warehouseReceivedAt?: string | null;
    warehouseReceivedBy?: string | null;
    warehouseReceivedByName?: string | null;
    netWeightKg?: number | null;
    grossWeightKg?: number | null;
    lengthCm?: number | null;
    widthCm?: number | null;
    heightCm?: number | null;
    cbmM3?: number | null;
    sortOrder?: number | null;
  }>;
}

export type PurchaseOrderReceiptStatus = 'CONFIRMED' | 'CANCELLED';

export interface PurchaseOrderReceiptDetail {
  id?: number | null;
  deliveryDetailId: number;
  purchaseOrderDetailId?: number | null;
  purchaseOrderDetailComponentId?: number | null;
  productName?: string | null;
  componentName?: string | null;
  shippedQuantity: number;
  cartonCount?: number | null;
  piecesPerCarton?: number | null;
  receivedCartonCount?: number | null;
  receivedPiecesPerCarton?: number | null;
  receivedQuantity?: number | null;
  receivedQuantityToDate?: number | null;
  remainingQuantity?: number | null;
  lotNo?: string | null;
  expiryDate?: string | null;
  warehouseLocationId?: number | null;
  remark?: string | null;
  warehouseReceivedAt?: string | null;
  warehouseReceivedBy?: string | null;
  warehouseReceivedByName?: string | null;
}

export interface PurchaseOrderReceipt {
  receiptNo?: string | null;
  purchaseOrderNo: string;
  deliveryId: number;
  deliveryNo?: string | null;
  deliveryStatus?: PurchaseOrderDeliveryRecord['status'] | null;
  salesOrderNo?: string | null;
  salesName?: string | null;
  procurementName?: string | null;
  supplierName?: string | null;
  shippingMethod?: string | null;
  trackingNumber?: string | null;
  shippingRouteCode?: string | null;
  originLocationName?: string | null;
  destinationLocationName?: string | null;
  warehouseId?: number | null;
  scheduledDeliveryDate?: string | null;
  scheduledQcDate?: string | null;
  receivedDate?: string | null;
  receivedBy?: PurchaseOrderReceiptUser | null;
  status?: PurchaseOrderReceiptStatus | null;
  remark?: string | null;
  createdDate?: string | null;
  details: PurchaseOrderReceiptDetail[];
}

export interface PurchaseOrderReceiptUser {
  id?: string | null;
  username?: string | null;
  displayName?: string | null;
}

export interface CreatePurchaseOrderReceiptRequest {
  warehouseId?: number | null;
  receivedDate: string;
  scheduledQcDate?: string | null;
  remark?: string | null;
  details: Array<{
    deliveryDetailId: number;
    receivedQuantity: number;
    lotNo?: string | null;
    expiryDate?: string | null;
    warehouseLocationId?: number | null;
    remark?: string | null;
  }>;
}


export interface UpdatePurchaseOrderDeliveryRequest {
  expectedWarehouseDate: string;
  shippingMethod?: string;
  shippingLocationId?: number | null;
  supplierShippingRouteId?: number | null;
  details: Array<{
    id: number;
    quantity: number;
    cartonCount?: number | null;
    piecesPerCarton?: number | null;
    netWeightKg?: number | null;
    grossWeightKg?: number | null;
    lengthCm?: number | null;
    widthCm?: number | null;
    heightCm?: number | null;
    cbmM3?: number | null;
    sortOrder?: number | null;
  }>;
  scrapBoxes?: Array<{
    id: number;
    netWeightKg?: number | null;
    grossWeightKg?: number | null;
    lengthCm?: number | null;
    widthCm?: number | null;
    heightCm?: number | null;
    cbmM3?: number | null;
    sortOrder?: number | null;
  }>;
}

export interface PurchaseOrderProductionCalendarRecord {
  purchaseOrderNo: string;
  salesOrderNo: string | null;
  salesName: string | null;
  supplierName: string | null;
  customer: Customer | null;
  startDate: string | null;
  expectedFinishDate: string;
  actualFinishDate: string | null;
  status: string | null;
  overdue: boolean;
}

export interface PurchaseOrderTimelineEvent {
  type: string;
  label: string;
  date: string | null;
  completed: boolean;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'SKIPPED' | 'CHANGES_REQUESTED' | 'CANCELLED';
  plannedDate: string | null;
  actualAt: string | null;
  note: string | null;
  optional: boolean;
  overdue: boolean;
  canComplete: boolean;
  canSkip: boolean;
}

export type PurchaseOrderMilestoneCode =
  | 'PO_CREATED'
  | 'JOB_STARTED'
  | 'DIGITAL_PROOF'
  | 'ON_PRESS_COLOR_CHECK'
  | 'PRODUCTION_STARTED'
  | 'PRODUCTION_IN_PROGRESS'
  | 'PRODUCTION_COMPLETED'
  | 'ARRIVED_AT_CARRIER'
  | 'IN_TRANSIT'
  | 'WAREHOUSE_RECEIVED';

export interface UpdatePurchaseOrderMilestoneRequest {
  plannedDate?: string | null;
  note?: string | null;
}

export interface CompletePurchaseOrderProductionRequest {
  note?: string | null;
  delivery: {
    deliveryId?: number | null;
    shippedDate: string;
    expectedWarehouseDate: string;
    receivedDate?: string | null;
    supplierShippingId?: number | null;
    shippingMethod?: string;
    shippingLocationId?: number | null;
    supplierShippingRouteId?: number | null;
    scrapBoxes?: PurchaseOrderDeliveryScrapBox[];
    details: Array<{
      scrapBoxIndex?: number | null;
      purchaseOrderDetailId: number;
      purchaseOrderDetailComponentId?: number | null;
      quantity: number;
      cartonCount?: number | null;
      piecesPerCarton?: number | null;
      netWeightKg?: number | null;
      grossWeightKg?: number | null;
      lengthCm?: number | null;
      widthCm?: number | null;
      heightCm?: number | null;
      cbmM3?: number | null;
      sortOrder?: number | null;
    }>;
  };
}

export interface PurchaseOrderTimeline {
  purchaseOrderNo: string;
  purchaseOrderStatus: string | null;
  supplierName: string | null;
  customer: Customer | null;
  productionLeadTimeDay: number | null;
  productionStartedDate: string | null;
  productionExpectedEndDate: string | null;
  productionCompletedDate: string | null;
  overdue: boolean;
  events: PurchaseOrderTimelineEvent[];
  deliveries?: PurchaseOrderDeliveryTimeline[];
}

export interface PurchaseOrderDeliveryTimeline {
  id: number;
  deliveryNo: string | null;
  status: PurchaseOrderDeliveryRecord['status'];
  shippedAt?: string | null;
  inTransitDate?: string | null;
  expectedWarehouseDate?: string | null;
  receivedAt?: string | null;
}

export type PurchaseOrderProofStatus =
  | 'DRAFT'
  | 'PENDING_APPROVAL'
  | 'CHANGES_REQUESTED'
  | 'APPROVED'
  | 'CANCELLED';
export type PurchaseOrderProofMediaType = 'IMAGE' | 'VIDEO';

export interface PurchaseOrderProofAttachment {
  id: number;
  fileName: string;
  originalFileName: string | null;
  fileUrl: string;
  contentType: string | null;
  fileSize: number | null;
  mediaType: PurchaseOrderProofMediaType;
  thumbnailUrl: string | null;
  sortOrder: number | null;
}

export interface PurchaseOrderProofRevision {
  id: number;
  revisionNo: number;
  title: string;
  procurementNote: string | null;
  status: PurchaseOrderProofStatus;
  requestedByUserId: string;
  requestedByName: string;
  requestedAt: string;
  dueDate: string | null;
  actedByUserId: string | null;
  actedByName: string | null;
  actedAt: string | null;
  salesComment: string | null;
  changeReason: string | null;
  approvalRequestId: number | null;
  attachments: PurchaseOrderProofAttachment[];
}

export interface PurchaseOrderProof {
  id: number;
  purchaseOrderNo: string;
  salesOrderNo: string | null;
  customerName: string | null;
  proofType: SystemConfig;
  required: boolean;
  currentRevision: number;
  status: PurchaseOrderProofStatus;
  assignedSalesUserId: string;
  assignedSalesName: string;
  canApprove: boolean;
  canResubmit: boolean;
  canCancel: boolean;
  revisions: PurchaseOrderProofRevision[];
}

export interface SubmitPurchaseOrderProofRequest {
  proofType: string;
  title: string;
  procurementNote?: string | null;
  dueDate?: string | null;
}

export interface SearchPurchaseOrderResponse {
  status: string;
  data: {
    records: PurchaseOrderRecord[];
    pagination: Pagination;
  };
}

export interface SearchPurchaseOrderDeliveryRequest {
  deliveryNo?: string;
  containerStatus?: DeliveryContainerStatus | null;
  containerStatuses?: DeliveryContainerStatus[];
  purchaseOrderNo?: string;
  salesOrderNo?: string;
  supplierId?: string;
  supplierShippingId?: number;
  shippingLocationId?: number;
  supplierName?: string;
  keyword?: string;
  shippingMethod?: string;
  status?: PurchaseOrderDeliveryRecord['status'] | null;
  statuses?: PurchaseOrderDeliveryRecord['status'][];
  shippedDateStart?: string;
  shippedDateEnd?: string;
  expectedWarehouseDateStart?: string;
  expectedWarehouseDateEnd?: string;
}

export interface PurchaseOrderDeliverySearchRecord extends PurchaseOrderDeliveryRecord {
  salesOrderNo?: string | null;
  supplierId?: string | null;
  supplierName?: string | null;
  totalQuantity: number;
  totalCartons: number | null;
  totalCbm: number | null;
}

export interface PurchaseOrderDeliverySearchResponse {
  status: string;
  data: {
    records: PurchaseOrderDeliverySearchRecord[];
    pagination: Pagination;
  };
}
