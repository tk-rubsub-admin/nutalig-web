/* eslint-disable prettier/prettier */
import { Customer, CustomerDropOff } from 'services/Customer/customer-type';
import { DocumentStatusProfile } from 'services/document-status-type';
import { Pagination } from 'services/general-type';
import { ProductDto } from 'services/Product/product-type';
import { Staff, StaffKPI } from 'services/Staff/staff-type';
import { Supplier } from 'services/Supplier/supplier-type';
import { SystemConfig } from 'services/Config/config-type';

export interface CustomerSnapshot {
    customerName: string;
    taxId: string;
    branchCode: string;
    branchName: string;
    address: string;
    contactName: string;
    contactNumber: string;
}

export type ExportFormat = 'PDF' | 'PNG' | 'JPG';
export interface CreateSaleOrderRequest {
    urgentOrder: boolean;
    customerId: string;
    customerName: string;
    contactNumber: string;
    creditTerm: string;
    dropOffId: string;
    dropOffName: string;
    supplierId: string;
    areaType: string;
    provinceId: string;
    amphureId: string;
    orderMakerId: string;
    deliveryDate: string;
    sendingTime: string;
    notes: string;
    itemList: CreateSaleOrderLineRequest[];
};

export interface CreateSaleOrderLineRequest {
    item: ProductDto | null;
    itemName: string | null;
    itemSku: string | null;
    qty: number | null;
    remark: string,
    isClaimed: boolean
}

export type CreateSalesOrderStatus = 'DRAFT' | 'CREATED';

export interface CreateSalesOrderDetailRequest {
    supplierId: string;
    name: string;
    type?: string | null;
    capacity?: string | null;
    size?: string | null;
    spec?: string | null;
    unitPrice: number;
    quantity: number;
    imageUrl?: string | null;
    rfqDetailId?: number | null;
    rfqTierId?: number | null;
    rfqTierSplitId?: number | null;
    quotationDetailId?: number | null;
    shippingMethod?: string | null;
    lineType?: 'PRODUCT' | 'SAMPLE_COST' | 'SCREENING_COST' | 'ADDITIONAL_COST' | 'MOLE_COST' | null;
}

export interface CreateSalesOrderRequestV1 {
    rfqId?: string;
    status: CreateSalesOrderStatus;
    docDate?: string;
    expireDate?: string;
    deliveryDate?: string;
    customerId: string;
    customerAddressId?: string;
    customerContactId?: string;
    customerBranchCode?: string;
    customerSnapshot?: CustomerSnapshot;
    salesId: string;
    coSaleId?: string;
    coSaleCommission?: number;
    discount?: number;
    freight?: number;
    isVat: boolean;
    quotationNo: string;
    customerPurchaseOrderNo?: string;
    shippingType?: string | null | undefined;
    shipping: string;
    requestCoa?: boolean;
    requestPo?: boolean;
    remark?: string;
    items: CreateSalesOrderDetailRequest[];
}

export interface SearchSalesOrderRequestV1 {
    salesOrderNo?: string;
    docDateStart?: string;
    docDateEnd?: string;
    customerId?: string;
    salesId?: string;
    status?: string;
    statuses?: string[];
    urgentRequestStatus?: string | null;
    procurementStatus?: string[] | null;
    shippingType?: string;
    keyword?: string;
    sortBy?: string;
    sortDirection?: string;
}

export interface SalesOrderV1 {
    salesOrderNo: string;
    rfqId: string | null;
    quotationNo: string | null;
  customerPurchaseOrderNo?: string | null;
    customerPurchaseOrderNo?: string | null;
    docDate: string | null;
    expireDate: string | null;
    deliveryDate: string | null;
    status: string;
    statusProfile?: DocumentStatusProfile;
    procurementStatus: string | null;
    paymentStatus?: string | null;
    currency: string;
    customer: Customer | null;
    customerSnapshot?: CustomerSnapshot;
    saleAccount: Staff | null;
    coSaleId: string | null;
    subTotal: number;
    discount: number;
    freight: number;
    vat: number;
    grandTotal: number;
    amount: number;
    customerContact: import('services/Customer/customer-type').Contact | null;
    paidTotal?: number;
    outstandingTotal?: number;
    commission: number;
    coSaleCommission: number;
    requestCoa: boolean;
    requestPo: boolean;
    paymentScheduleDate: string | null;
    paymentTerm?: SystemConfig | null;
    paymentPlanType?: 'TERM' | 'CUSTOM';
    urgentRequest: boolean;
    urgentRequestReason: string | null;
    urgentRequestStatus: string | null;
    urgentRequestedBy: string | null;
    urgentRequestedDate: string | null;
    urgentApprovedBy: string | null;
    urgentApprovedDate: string | null;
    urgentRejectedBy: string | null;
    urgentRejectedDate: string | null;
    urgentRejectReason: string | null;
    shippingType: string | null;
    vatRate: number;
    remark: string | null;
    cancelReason?: string | null;
    revNo: number;
    shipping: string;
    attachments: SalesOrderAttachment[];
    items: SalesOrderDetailV1[];
}

export interface SalesOrderAttachment {
    id: number;
    salesOrderNo: string;
    fileName: string | null;
    originalFileName: string | null;
    fileUrl: string | null;
    contentType: string | null;
    fileSize: number | null;
    remark: string | null;
    sortOrder: number | null;
}

export interface SalesOrderDetailV1 {
    id: number;
    lineNo: number;
    supplier: Supplier | null;
    name: string;
    type: string | null;
    capacity: string | null;
    size: string | null;
    spec: string | null;
    unitPrice: number;
    quantity: number;
    amount: number;
    imageUrl: string | null;
    rfqId?: string | null;
    rfqDetailId?: number | null;
    rfqTierId?: number | null;
    rfqTierSplitId?: number | null;
    resolvedShippingMethod?: string | null;
    quotationDetailId?: number | null;
    shippingMethod?: 'LAND' | 'SEA' | null;
    supplierCurrency?: string | null;
    supplierUnitPrice?: number | null;
    exchangeRate?: number | null;
    supplierShippingCost?: number | null;
    supplierTotalUnitCost?: number | null;
    supplierQuoteTierId?: number | null;
    lineType?: 'PRODUCT' | 'SAMPLE_COST' | 'SCREENING_COST' | 'ADDITIONAL_COST' | 'MOLE_COST' | null;
}

export interface UpdateSalesOrderDetailRequestV1 {
    id?: number;
    supplierId: string;
    name: string;
    type?: string | null;
    capacity?: string | null;
    size?: string | null;
    spec?: string | null;
    unitPrice: number;
    quantity: number;
    imageUrl?: string | null;
    rfqDetailId?: number | null;
    rfqTierId?: number | null;
    rfqTierSplitId?: number | null;
    quotationDetailId?: number | null;
    shippingMethod?: 'LAND' | 'SEA' | null;
    supplierCurrency?: string | null;
    supplierUnitPrice?: number | null;
    exchangeRate?: number | null;
    supplierShippingCost?: number | null;
    supplierTotalUnitCost?: number | null;
    supplierQuoteTierId?: number | null;
    lineType?: 'PRODUCT' | 'SAMPLE_COST' | 'SCREENING_COST' | 'ADDITIONAL_COST' | 'MOLE_COST' | null;
}

export interface UpdateSalesOrderRequestV1 {
    docDate?: string | null;
    expireDate?: string | null;
    deliveryDate?: string | null;
    coSaleId?: string | null;
    quotationNo?: string | null;
    customerPurchaseOrderNo?: string | null;
    subTotal?: number;
    commission?: number;
    coSaleCommission?: number | null;
    discount?: number;
    freight?: number;
    isVat?: boolean;
    shippingType?: string | null;
    shipping?: string | null;
    customerSnapshot?: CustomerSnapshot;
    requestCoa?: boolean | null;
    requestPo?: boolean | null;
    requestPoReason?: string | null;
    paymentTerm?: string | null;
    remark?: string | null;
    items?: UpdateSalesOrderDetailRequestV1[];
}

export interface UrgentApprovalRequest {
    reason: string | null;
    paymentScheduleDate: string | null;
}

export interface RejectUrgentSalesOrderRequest {
    reason: string;
}

export interface SearchSalesOrderResponseV1 {
    status: string;
    data: {
        records: SalesOrderV1[];
        pagination: Pagination;
    };
}

export interface GetSalesOrderResponseV1 {
    status: string;
    data: SalesOrderV1;
}

export interface SearchSaleOrderRequest {
    createdDate: string | null;
    deliveryDate: string | null;
    startDeliveryDate: string | null;
    endDeliveryDate: string | null;
    poStatusIn: string[] | null;
    poStatusEqual: string | null;
    billingStatusIn: string[] | null;
    billingStatusEqual: string | null;
    saleOrderLineStatusEqual: string | null;
    saleOrderLineStatusIn: string[] | [] | null;
    customerNameContain: string | null;
    customerIdEqual: string | null;
    supplierIdEqual: string | null;
    poMakerIdEqual: string | null;
    areaTypeEqual: string | null;
    orderNoEqual: number | null;
}

export interface SearchOrderResponse extends Response {
    data: {
        saleOrders: SaleOrder[];
        pagination: Pagination;
    };
}

export interface GetSaleOrderResponse {
    data: SaleOrder;
}

export interface SaleOrder {
    urgentOrder: boolean;
    isAllowToMakeOrder: boolean;
    id: string;
    orderNo: string;
    poStatus: string;
    billingStatus: string;
    paymentStatus: string;
    customer: Customer;
    poMaker: Staff;
    deliveryDate: string;
    sendingTime: string;
    freight: number;
    additionalItem: string;
    remark: string;
    receiptNo: string;
    receiptDate: string;
    invoiceNo: string;
    invoiceHeader: string;
    createdDate: string;
    createdBy: string;
    updatedDate: string;
    updatedBy: string;
    packagePic: string;
    totalPackage: OrderPackage;
    packedStaffs: StaffKPI[];
    saleOrderLines: SaleOrderLine[]
    packagePics: SaleOrderPicture[];
    dropOff: CustomerDropOff;
    generatedLink: string;
    nextId: string;
    previousId: string;
    invoiceDate: string;
    dueDate: string;
    poAmount: number;
    invoiceAmount: number;
    subtotal: number;
    discount: number;
    grandTotal: number;
    withholdingTax: number;
    whtAmount: number;
    orderStatus: string;
    projectName: string;
}

export interface SaleOrderLine {
    isManual: any;
    itemImageUrl: string | undefined;
    no: number;
    id: string;
    orderId: string;
    itemSku: string;
    itemName: string;
    qty: number;
    haveQty: number;
    orderQty: number;
    oldQty: number[];
    amount: number;
    status: string;
    statusDetail: string;
    salesPrice: number;
    isFirstCheck: boolean;
    isSecondCheck: boolean;
    purchaseFrom: string;
    remark: string;
    isClaimed: boolean;
    supplier: Supplier;
    createdDate: string;
    createdBy: string;
    updatedDate: string;
    updatedBy: string;
}

export interface SaleOrderLineSupplier {
    supplier: Supplier;
    orderQty: number;
}

export interface SaleOrderPicture {
    picId: string;
    picUrl: string;
}

export interface POLineSupplier {
    rowId: string;
    poLineId: string | undefined;
    supplierId: string;
    supplierName: string;
    orderQty: number | null;
    salePrice: number;
    productSku: string | undefined;
    productName: string | undefined;
    remark: string | undefined;
}

export interface OrderPackage {
    bigBox: number | undefined;
    smallBox: number | undefined;
    softBox: number | undefined;
    phalanBox: number | undefined;
    bigFoamBox: number | undefined;
    smallFoamBox: number | undefined;
    wrap: number | undefined;
    oasis: number | undefined;
    bag: number | undefined;
    other: number | undefined;
    packedStaff: Staff[] | [];
}

export interface UpdatePOLineRequest {
    status: string | null;
    detail: string | null;
    haveQty: number | null;
    salePrice: number | null;
    qty: number | null;
}

export interface AssignPORequest {
    poIds: string[];
    staffId: string;
}

export interface UpdateSaleOrderLineSupplierRequest {
    suppliers: SaleOrderLineSupplierRequest[];
}

export interface SaleOrderLineSupplierRequest {
    supplierId: string;
    supplierName: string;
    productSku: string | undefined;
    productName: string | undefined;
    remark: string | undefined;
    orderQty: number;
    salePrice: number;
}

export interface UpdateSaleOrderLineSupplierRequestV2 {
    suppliers: SaleOrderLineSupplierRequestV2[];
}
export interface SaleOrderLineSupplierRequestV2 {
    supplierId: string;
    supplierName: string;
    productSku: string | undefined;
    productName: string | undefined;
    orderQty: number;
    salePrice: number;
    poLineId: string;
    isShared: boolean;
}

export interface SaleOrderMessage {
    supplierId: string;
    supplierLineGroupName: string;
    message: string;
}

export interface UpdateSaleOrderBilling {
    dueDate: string;
    poLines: SaleOrderLine[]
    discount: number;
    withholdingTax: number;
}

export interface UpdateSaleOrderRequest {
    poStatus: string | null;
    billingStatus: string | null;
    sendingTime: string | null;
    freight: number | null;
    additionalItem: string | null;
    remark: string | null;
    invoiceHeader: string | null;
}
export interface CreateSaleOrderLineRequestV2 {
    lines: CreateSaleOrderLineRequest[];
}
export interface CreateSaleOrderLineResponse {
    data: {
        id: string;
    },
    message: string;
    status: string;
}

export const poStatus = ['AWAITING_PAYMENT', 'ORDER_CONFIRMED', 'PROCESSING', 'COMPLETED', 'SHIPPED', 'DELIVERED', 'CANCELLED']
export const poLineStatus = ['OUT_OF_STOCK', 'NEW', 'INCOMPLETE', 'PROCESSING', 'COMPLETE', 'PACKED', 'CANCEL']
export const billingStatus = ['ยังไม่ได้เปิดบิล', 'เปิดบิลแล้ว'];
export const paymentStatus = ['UNPAID', 'PARTIALLY_PAID', 'PAID', 'OVERPAID']
