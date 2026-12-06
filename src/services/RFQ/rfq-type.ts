import { Pagination } from 'services/general-type';
import { SystemConfig } from 'services/Config/config-type';
import { Supplier } from 'services/Supplier/supplier-type';
import { DocumentStatusProfile } from 'services/document-status-type';

export const RequestInfoTo = {
  ALL: 'ALL',
  OWNER: 'OWNER',
  PROCUREMENT: 'PROCUREMENT'
} as const;

export const NoteTo = {
  SALES: 'SALES',
  PROCUREMENT: 'PROCUREMENT'
} as const;

export type RequestInfoTo = (typeof RequestInfoTo)[keyof typeof RequestInfoTo];

export interface RFQProductFamily {
  code: string;
  nameTh?: string | null;
  nameEn?: string | null;
  materialList?: RFQProductMaterial[] | null;
  subtype1List?: RFQProductSubtype1[] | null;
}

export interface RFQProductSubtype1 {
  code: string;
  productFamilyCode?: string | null;
  nameTh?: string | null;
  nameEn?: string | null;
  subtype2Required?: boolean | null;
  subtype2List?: RFQProductSubtype2[] | null;
}

export interface RFQProductSubtype2 {
  code: string;
  productSubtype1Code?: string | null;
  nameTh?: string | null;
  nameEn?: string | null;
}

export interface RFQProductMaterial {
  code: string;
  productFamilyCode?: string | null;
  nameTh?: string | null;
  nameEn?: string | null;
}

export interface RFQAddress {
  id: string;
  addressType: string;
  isDefault: boolean;
  label: string;
  fullAddress: string;
  addressLine1: string;
  addressLine2: string;
  subdistrict: string;
  district: string;
  province: string;
  postcode: string;
  country: string;
}

export interface RFQContact {
  id: string;
  contactName: string;
  contactNumber: string;
  remark: string | null;
  isDefault: boolean;
}

export interface RFQCustomer {
  id: string;
  customerName: string;
  status: string;
  customerType: SystemConfig | null;
  customerCreditTerm: SystemConfig | null;
  taxId: string;
  companyName: string;
  branchNumber: string;
  branchName: string;
  email: string;
  salesAccount: string;
  salesAccounts: string[];
  coSalesAccount: string;
  createdBy: string;
  updatedBy: string;
  addresses: RFQAddress[];
  contacts: RFQContact[];
}

export interface RFQEmployee {
  salesId?: string;
  employeeId?: string;
  type?: SystemConfig | null;
  position?: SystemConfig | null;
  name?: string;
  nickname?: string;
  nickName?: string | null;
  firstNameTh?: string | null;
  lastNameTh?: string | null;
  mobileNo?: string | null;
  phoneNumber?: string | null;
  bankAccountNo?: string | null;
  bankName?: string | null;
  bankAccountName?: string | null;
  status?: string | null;
  isDefault?: boolean | null;
  additional?: string | null;
  team?: SystemConfig | null;
}

export interface RFQPicture {
  id: number;
  pictureUrl: string;
  fileUrl?: string | null;
  fileName?: string | null;
  originalFileName?: string | null;
  fileType?: string | null;
  mimeType?: string | null;
  sort: number;
  updatedDate: string;
  updatedBy: string;
}

export interface RFQFileResource {
  id: number;
  pictureUrl?: string | null;
  fileUrl?: string | null;
  fileName?: string | null;
  originalFileName?: string | null;
  fileType?: string | null;
  mimeType?: string | null;
  sort?: number | null;
  updatedDate?: string | null;
  updatedBy?: string | null;
}

export interface RFQServiceLevelAgreement {
  slaCode: string;
  slaName: string;
  targetDays: number;
  dayType: string;
  dayLeft?: number | null;
  status: string;
  effectiveFrom: string;
  effectiveTo: string;
  createdDate: string;
  createdBy: string;
  updatedDate: string;
  updatedBy: string;
}

export interface RFQStatusTimeline {
  rfqId: string;
  status: string;
  statusDatetime: string;
}

export interface RFQReference {
  id: string;
  requestedDate?: string | null;
  status?: string | null;
  rfqType?: SystemConfig | null;
  productFamily?: RFQProductFamily | string | null;
  productSubtype1?: RFQProductSubtype1 | null;
  productSubType2?: RFQProductSubtype2 | null;
  material?: RFQProductMaterial | string | null;
}

export interface RFQQuotationSummary {
  quotationNo: string;
  rfqId?: string | null;
  createdDate?: string | null;
  updatedDate?: string | null;
  status?: string | null;
  statusProfile?: DocumentStatusProfile | null;
  revNo?: number | null;
  grandTotal?: number | null;
  docDate?: string | null;
  isLatest?: boolean | null;
}

export interface RFQDetailTierSplit {
  id: number;
  supplierQuoteTierId?: number | null;
  supplier?: Supplier | null;
  quantity: number;
  productPrice: number;
  sellPrice: number;
  commission?: number | null;
  currency?: string | null;
  shippingMethod?: string | null;
  shippingCost?: number | null;
  totalPrice?: number | null;
  containerSize?: string | null;
  landFreightQty: number;
  landFreightCost: number;
  seaFreightQty: number;
  seaFreightCost: number;
  isFcl?: boolean | null;
  isShareFCL?: boolean | null;
}
export interface RFQDetailTier {
  id: number;
  quantity: number;
  productPrice: number;
  targetPrice?: number | null;
  commission?: number | null;
  currency?: string | null;
  shippingMethod?: string | null;
  shippingCost?: number | null;
  totalPrice?: number | null;
  exchangeRate?: number | null;
  containerSize?: string | null;
  landFreightCost: number;
  seaFreightCost: number;
  isFcl?: boolean | null;
  isShareFCL?: boolean | null;
  landTotalPrice: number;
  seaTotalPrice: number;
  supplierQuoteTierId?: number | null;
  sortOrder: number;
  createdDate: string;
  updatedDate: string;
}

export interface RFQDetailOption {
  id: number;
  optionName: string;
  lineType?: 'PRODUCT' | 'SAMPLE_COST' | 'SCREENING_COST' | 'ADDITIONAL_COST' | 'MOLE_COST' | null;
  sampleRefundPolicy?: 'NONE' | 'PARTIAL' | 'FULL' | null;
  sampleRefundPercent?: number | null;
  sampleRefundMinOrderQty?: number | null;
  sampleRefundNote?: string | null;
  sampleRefundConditionText?: string | null;
  plan?: string | null;
  spec: string;
  sortOrder: number;
  remark: string | null;
  internalRemark?: string | null;
  commission?: number | null;
  recommend?: string | null;
  packageDimension?: string | null;
  packageWeight?: string | null;
  packageCapacity?: string | null;
  packageBoxWidth?: string;
  packageBoxLength?: string;
  packageBoxHeight?: string;
  packagePiecesPerBox?: string;
  packageWeightPerBoxKg?: string;
  supplier?: Supplier | null;
  tiers: RFQDetailTier[];
  tierSplits?: RFQDetailTierSplit[];
  createdDate: string;
  updatedDate: string;
  createdBy: string;
  updatedBy: string;
}

export interface RFQDetailHistory {
  id: number;
  rfqId: string;
  detailSetNo: number;
  sourceDetailId?: number | null;
  optionName?: string | null;
  plan?: string | null;
  spec: string;
  sortOrder?: number | null;
  remark?: string | null;
  internalRemark?: string | null;
  recommend?: string | null;
  commission?: number | null;
  packageDimension?: string | null;
  packageWeight?: string | null;
  packageCapacity?: string | null;
  supplierId?: string | null;
  snapshot?: RFQDetailHistorySnapshot | null;
  snapshotJson?: string | null;
  archivedBy?: string | null;
  archivedAt?: string | null;
  createdDate?: string | null;
  updatedDate?: string | null;
}

export interface RFQDetailHistorySnapshotTier {
  sourceTierId?: number | null;
  supplierId?: string | null;
  quantity?: number | null;
  productPrice?: number | null;
  commission?: number | null;
  currency?: string | null;
  containerSize?: string | null;
  landFreightCost?: number | null;
  seaFreightCost?: number | null;
  isFcl?: boolean | null;
  isShareFCL?: boolean | null;
  landTotalPrice?: number | null;
  seaTotalPrice?: number | null;
  supplierQuoteTierId?: number | null;
  sortOrder?: number | null;
}

export interface RFQDetailHistorySnapshotTierSplit {
  sourceTierSplitId?: number | null;
  supplierId?: string | null;
  quantity?: number | null;
  productPrice?: number | null;
  sellPrice?: number | null;
  commission?: number | null;
  currency?: string | null;
  containerSize?: string | null;
  landFreightCost?: number | null;
  landFreightQty?: number | null;
  seaFreightQty?: number | null;
  seaFreightCost?: number | null;
  isFcl?: boolean | null;
  isShareFCL?: boolean | null;
}

export interface RFQDetailHistorySnapshot {
  detailSetNo?: number | null;
  archivedBy?: string | null;
  archivedAt?: string | null;
  sourceDetailId?: number | null;
  optionName?: string | null;
  plan?: string | null;
  spec?: string | null;
  sortOrder?: number | null;
  remark?: string | null;
  internalRemark?: string | null;
  recommend?: string | null;
  commission?: number | null;
  packageDimension?: string | null;
  packageWeight?: string | null;
  packageCapacity?: string | null;
  supplierId?: string | null;
  tiers?: RFQDetailHistorySnapshotTier[];
  tierSplits?: RFQDetailHistorySnapshotTierSplit[];
}

export interface RFQDetailHistoryListResponse {
  status: string;
  data?: RFQDetailHistory[];
}

export interface RFQAdditionalCost {
  id: number;
  costType: SystemConfig | null;
  description: string;
  unit: string | null;
  value: string | null;
  sortOrder: number;
  createdDate: string;
  updatedDate: string;
}

export interface RFQRecord {
  id: string;
  referenceRfqId?: string | null;
  referenceRfq?: RFQReference | null;
  quotationNo?: string | null;
  quotations?: RFQQuotationSummary[] | null;
  saleOrderId?: string | null;
  shippingMethod?: 'ALL' | 'LAND' | 'SEA' | null;
  requestInformation?: string | null;
  requestTo?: RequestInfoTo | null;
  note?: string | null;
  closeReason?: SystemConfig | null;
  closeRemark?: string | null;
  procurementRemark?: string | null;
  procurementRemarks?: RFQProcurementRemark[];
  confirmedDetailId?: number | null;
  confirmedTierId?: number | null;
  confirmedTierSplitId?: number | null;
  confirmedSupplierQuoteId?: string | null;
  confirmedShippingMethod?: string | null;
  confirmedPrice?: number | null;
  confirmedDate?: string | null;
  requestedDate: string;
  status: string;
  serviceLevelAgreement?: RFQServiceLevelAgreement | null;
  slaDate?: string | null;
  contactName: string;
  contactPhone: string;
  contactChannel?: string | null;
  sales: RFQEmployee | null;
  procurement?: RFQEmployee | null;
  customer: RFQCustomer | null;
  rfqType: SystemConfig | null;
  orderType: SystemConfig | null;
  pictures: RFQPicture[];
  files?: RFQFileResource[];
  attachments?: RFQFileResource[];
  rfqStatusTimeline?: RFQStatusTimeline[];
  details: RFQDetailOption[];
  additionalCosts: RFQAdditionalCost[];
  productFamily: RFQProductFamily | string | null;
  productUsage?: string;
  productSubtype1?: RFQProductSubtype1 | null;
  systemMechanic?: string;
  productSubType2?: RFQProductSubtype2 | null;
  material: RFQProductMaterial | string | null;
  capacity: string;
  requestedMoqs?: RFQRequestedMoq[] | null;
  requestSample?: boolean | null;
  requestSampleProduction?: boolean | null;
  urgentApproval?: RFQUrgentApproval | null;
  customerTransferApproval?: RFQUrgentApproval | null;
  description: string;
  project?: string | null;
  createdBy: string;
  updatedBy: string;
  createdDate: string;
  updatedDate: string;
  finalSupplier?: Supplier | null;
  finalSupplierQuoteId?: string | null;
  finalLandFreightCost?: number | null;
  finalSeaFreightCost?: number | null;
  finalRemark?: string | null;
  finalPriceDate?: string | null;
}

export interface RFQUrgentApproval {
  id: number;
  requestNo: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
  requestedBy?: string | null;
  requestedDate?: string | null;
  requestReason?: string | null;
  approvedDate?: string | null;
  rejectedDate?: string | null;
  rejectReason?: string | null;
  payload?: Record<string, any> | null;
}

export interface RFQProcurementRemark {
  remark: string;
  createdBy?: string | null;
  createdDate?: string | null;
}

export interface RFQRequestedMoq {
  moq: number;
  targetPrice?: number | null;
}

export interface SearchRFQResponse {
  data: {
    pagination: Pagination;
    records: RFQRecord[];
  };
}

export interface GetRFQResponse {
  data: RFQRecord;
}

export interface CreateRFQRequest {
  customerId?: string;
  referenceRfqId?: string;
  contactName: string;
  contactPhone: string;
  contactChannel?: string;
  salesId: string;
  procurementId?: string;
  rfqTypeCode: string;
  orderTypeCode: string;
  shippingMethod: 'ALL' | 'LAND' | 'SEA';
  productFamily: string;
  productUsage: string;
  systemMechanic: string;
  material: string;
  capacity: string;
  requestedMoqs?: RFQRequestedMoq[];
  requestSample?: boolean;
  requestSampleProduction?: boolean;
  urgentRequest?: boolean;
  urgentRequestReason?: string;
  description: string;
  project?: string;
  note?: string;
  pictures: File[];
}

export interface CreateRFQResponse {
  status: string;
  data?: {
    id?: string;
  };
}

export interface UpdateRFQRequest {
  contactName: string;
  contactPhone: string;
  contactChannel?: string;
  salesId: string;
  procurementId?: string;
  referenceRfqId?: string | null;
  rfqTypeCode?: string;
  shippingMethod?: 'ALL' | 'LAND' | 'SEA';
  orderTypeCode: string;
  productFamily: string;
  productUsage: string;
  systemMechanic: string;
  material: string;
  capacity: string;
  requestedMoqs?: RFQRequestedMoq[];
  requestSample?: boolean;
  requestSampleProduction?: boolean;
  description: string;
  project?: string;
  requestInformation?: string;
  note?: string;
  procurementRemark?: string | null;
}

export interface UpdateRFQProcurementRemarkRequest {
  procurementRemark?: string | null;
}

export interface RequestRFQInformationRequest {
  rfqId: string;
  requestInformation: string;
  requestTo: RequestInfoTo;
}

export interface AddRFQNoteRequest {
  note: string;
  noteTo: NoteTo | null;
}

export interface RejectUrgentRFQRequest {
  reason: string;
}

export interface RequestSpecialPriceRFQRequest {
  note?: string;
  tiers: {
    tierId: number;
    targetPrice: number;
    shippingMethod: 'LAND' | 'SEA';
  }[];
}

export interface RequestUrgentRFQApproveRequest {
  urgentRequestMessage: string;
}

export interface RequestRFQCustomerTransferRequest { targetCustomerId: string; reason: string; }

export interface GetCustomerQuotedResponse {
  status: string;
  data?: string;
}

export interface LinkRFQSalesOrderRequest {
  saleOrderId: string;
  detailId?: number;
  tierId?: number;
  tierSplitId?: number;
  shippingMethod?: string;
  price?: number | null;
  selections?: LinkRFQSalesOrderSelectionRequest[];
}

export interface LinkRFQSalesOrderSelectionRequest {
  detailId: number;
  tierId?: number;
  tierSplitId?: number;
  shippingMethod: string;
  price?: number | null;
}

export interface CreateRFQDetailTierRequest {
  quantity: number;
  productPrice: number;
  commission?: number | null;
  currency?: string | null;
  shippingMethod?: string | null;
  containerSize?: string | null;
  exchangeRate?: number | null;
  landFreightCost: number;
  seaFreightCost: number;
  isFcl?: boolean | null;
  isShareFCL?: boolean | null;
  landTotalPrice: number;
  seaTotalPrice: number;
  supplierQuoteTierId?: number | null;
  sortOrder: number;
}

export interface CreateRFQDetailTierSplitRequest {
  supplierQuoteTierId?: number | null;
  quantity: number;
  productPrice: number;
  sellPrice: number;
  commission?: number | null;
  currency?: string | null;
  shippingMethod?: string | null;
  containerSize?: string | null;
  landFreightCost?: number | null;
  landFreightQty?: number | null;
  seaFreightQty?: number | null;
  seaFreightCost?: number | null;
  isFcl?: boolean | null;
  isShareFCL?: boolean | null;
}

export interface CreateRFQDetailRequest {
  optionName: string;
  lineType?: 'PRODUCT' | 'SAMPLE_COST' | 'SCREENING_COST' | 'ADDITIONAL_COST' | 'MOLE_COST' | null;
  sampleRefundPolicy?: 'NONE' | 'PARTIAL' | 'FULL' | null;
  sampleRefundPercent?: number | null;
  sampleRefundMinOrderQty?: number | null;
  sampleRefundNote?: string | null;
  sampleRefundConditionText?: string | null;
  plan?: string | null;
  spec: string;
  sortOrder: number;
  remark: string | null;
  internalRemark?: string | null;
  commission?: number | null;
  recommend?: string | null;
  supplierId?: string;
  tiers: CreateRFQDetailTierRequest[];
  tierSplits?: CreateRFQDetailTierSplitRequest[];
}

export interface UpdateRFQDetailRequest {
  optionName?: string | null;
  plan?: string | null;
  spec: string;
  sortOrder?: number | null;
  remark?: string | null;
  internalRemark?: string | null;
  recommend?: string | null;
  commission?: number | null;
  packageDimension?: string | null;
  packageWeight?: string | null;
  packageCapacity?: string | null;
  supplierId?: string | null;
  tiers: CreateRFQDetailTierRequest[];
}

export interface UpdateRFQDetailTierRequest {
  quantity: number;
  productPrice: number;
  commission?: number | null;
  currency?: string | null;
  containerSize?: string | null;
  landFreightCost?: number | null;
  seaFreightCost?: number | null;
  isFcl?: boolean | null;
  isShareFCL?: boolean | null;
  landTotalPrice?: number | null;
  seaTotalPrice?: number | null;
  supplierQuoteTierId?: number | null;
  sortOrder?: number | null;
  supplierId?: string | null;
}

export interface UpdateRFQDetailTierSplitRequest {
  supplierQuoteTierId?: number | null;
  quantity: number;
  productPrice: number;
  sellPrice: number;
  commission?: number | null;
  currency?: string | null;
  shippingMethod: string;
  containerSize?: string | null;
  shippingCost?: number | null;
  isFcl?: boolean | null;
  isShareFCL?: boolean | null;
  supplierId?: string | null;
}

export interface CreateRFQAdditionalCostRequest {
  costTypeCode: string;
  description: string;
  unit: string;
  value: string;
  sortOrder: number;
  supplierId?: string;
}

export interface SyncRFQAdditionalCostRequest {
  id?: number;
  description: string;
  unit: string;
  value: string;
  sortOrder: number;
}

export interface UpdateRFQResponse {
  status: string;
  data?: RFQRecord;
}

export interface UpdateRFQPicturesResponse {
  status: string;
}

export interface RFQInquiryMessage {
  id: string;
  rfqId: string;
  supplierId?: string | null;
  versionNo: number;
  status: string;
  thaiMessage: string;
  chineseMessage: string;
  sourceSnapshot?: string | null;
  createdBy?: string | null;
  updatedBy?: string | null;
  createdDate?: string | null;
  updatedDate?: string | null;
}

export interface GenerateRFQInquiryResponse {
  status: string;
  data?: RFQInquiryMessage;
}

export interface GenerateRFQInquiryTextResponse {
  status: string;
  data?: string;
}

export interface GenerateRFQInquiryRequest {
  supplierId: string;
}

export interface UpdateRFQInquiryRequest {
  thaiMessage: string;
  chineseMessage: string;
}

export interface RFQSupplierQuoteTier {
  id?: number;
  quantity: number;
  productPrice: number;
  shippingCost: number | null;
  productPriceCurrency?: string | null;
  shippingCostCurrency?: string | null;
  currency: string | null;
  sortOrder: number;
  createdDate?: string | null;
  updatedDate?: string | null;
}

export interface RFQSupplierQuoteDetail {
  id?: number;
  rfqDetailId?: number | null;
  lineType?: 'PRODUCT' | 'SAMPLE_COST' | 'SCREENING_COST' | 'ADDITIONAL_COST' | 'MOLE_COST' | null;
  sampleRefundPolicy?: 'NONE' | 'PARTIAL' | 'FULL' | null;
  sampleRefundPercent?: number | null;
  sampleRefundMinOrderQty?: number | null;
  sampleRefundNote?: string | null;
  sampleRefundConditionText?: string | null;
  optionName: string;
  plan?: string | null;
  spec: string;
  sortOrder: number;
  remark: string | null;
  packageName?: string | null;
  packageDimension?: string | null;
  packageWeight?: string | null;
  packageCapacity?: string | null;
  packages?: RFQSupplierQuotePackage[];
  tiers: RFQSupplierQuoteTier[];
  createdDate?: string | null;
  updatedDate?: string | null;
}

export interface RFQSupplierQuotePackage {
  id?: number;
  packageName?: string | null;
  packageDimension?: string | null;
  packageWeight?: string | null;
  packageCapacity?: string | null;
  sortOrder: number;
  createdDate?: string | null;
  updatedDate?: string | null;
}

export interface RFQSupplierQuoteAdditionalCost {
  id?: number;
  description: string;
  unit: string | null;
  value: string | null;
  sortOrder: number;
  createdDate?: string | null;
  updatedDate?: string | null;
}

export interface RFQSupplierQuoteLeadTimeConfig {
  code: string;
  type?: string | null;
  nameTh?: string | null;
  nameEn?: string | null;
}

export interface RFQSupplierQuoteLeadTime {
  id?: number;
  leadTimeCode: string;
  leadTimeConfig?: RFQSupplierQuoteLeadTimeConfig | null;
  leadTimeDayMin: number;
  leadTimeDayMax: number;
  remark?: string | null;
  sortOrder: number;
  createdDate?: string | null;
  updatedDate?: string | null;
}

export interface UpsertRFQSupplierQuoteTierRequest {
  quantity: number;
  productPrice: number;
  shippingCost?: number | null;
  commission?: number | null;
  landTotalPrice?: number | null;
  seaTotalPrice?: number | null;
  sortOrder: number;
  productPriceCurrency?: string | null;
  shippingCostCurrency?: string | null;
  currency: string;
}

export interface UpsertRFQSupplierQuoteDetailRequest {
  rfqDetailId?: number | null;
  supplierId?: string | null;
  optionName: string;
  plan?: string | null;
  spec: string;
  sortOrder: number;
  remark: string | null;
  packageName?: string | null;
  packageDimension?: string | null;
  packageWeight?: string | null;
  packageCapacity?: string | null;
  packages?: UpsertRFQSupplierQuotePackageRequest[];
  tiers: UpsertRFQSupplierQuoteTierRequest[];
  lineType?: 'PRODUCT' | 'SAMPLE_COST' | 'SCREENING_COST' | 'ADDITIONAL_COST' | 'MOLE_COST' | null;
  sampleRefundPolicy?: 'NONE' | 'PARTIAL' | 'FULL' | null;
  sampleRefundPercent?: number | null;
  sampleRefundMinOrderQty?: number | null;
  sampleRefundNote?: string | null;
}

export interface UpsertRFQSupplierQuotePackageRequest {
  packageName?: string | null;
  packageDimension?: string | null;
  packageWeight?: string | null;
  packageCapacity?: string | null;
  sortOrder: number;
}

export interface UpsertRFQSupplierQuoteAdditionalCostRequest {
  description: string;
  unit: string | null;
  value: string | null;
  sortOrder: number;
  lineType?: 'SAMPLE_COST' | 'SCREENING_COST' | 'ADDITIONAL_COST' | 'MOLE_COST';
  sampleRefundPolicy?: 'NONE' | 'PARTIAL' | 'FULL' | null;
  sampleRefundPercent?: number | null;
  sampleRefundMinOrderQty?: number | null;
  sampleRefundNote?: string | null;
}

export interface UpsertRFQSupplierQuoteLeadTimeRequest {
  leadTimeCode: string;
  leadTimeDayMin: number;
  leadTimeDayMax: number;
  remark?: string | null;
  sortOrder: number;
}

export interface RFQSupplierQuote {
  id: string;
  rfqId: string;
  supplier: Supplier;
  inquiryId?: string | null;
  revisionNo?: number | null;
  status: string;
  remark?: string | null;
  sampleRefund?: string | null;
  details: RFQSupplierQuoteDetail[];
  additionalCosts: RFQSupplierQuoteAdditionalCost[];
  packages?: RFQSupplierQuotePackage[];
  leadTimes?: RFQSupplierQuoteLeadTime[];
  createdBy?: string | null;
  updatedBy?: string | null;
  createdDate?: string | null;
  updatedDate?: string | null;
}

export interface UpsertRFQSupplierQuoteRequest {
  supplierId: string;
  inquiryId?: string | null;
  status?: string;
  remark?: string | null;
  recommend?: string | null;
  sampleRefund?: string | null;
  details: UpsertRFQSupplierQuoteDetailRequest[];
  additionalCosts: UpsertRFQSupplierQuoteAdditionalCostRequest[];
  packages?: UpsertRFQSupplierQuotePackageRequest[];
  leadTimes?: UpsertRFQSupplierQuoteLeadTimeRequest[];
}

export interface ExtractRFQSupplierQuoteRequest {
  supplierId: string;
  inquiryId?: string | null;
  defaultCurrency?: string | null;
  supplierMessage: string;
}

export interface RFQSupplierQuoteListResponse {
  status: string;
  data?: RFQSupplierQuote[];
}

export interface RFQSupplierQuoteResponse {
  status: string;
  data?: RFQSupplierQuote;
}
