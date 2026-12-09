import { Customer } from 'services/Customer/customer-type';
import { Pagination } from 'services/general-type';
export interface BillingInvoice { invoiceNo:string; invoiceDocDate:string|null; invoiceDueDate:string|null; installmentNo:number|null; installmentCount:number|null; subtotal:number; discount:number; amount:number; vat:number; grandTotal:number; paidTotal:number; outstandingTotal:number; }
export interface BillingRecord { billingNo:string; customerId:string|null; customer:Customer|null; docDate:string|null; dueDate:string|null; status:string; currency:string|null; invoices:BillingInvoice[]; subtotal:number; discount:number; amount:number; vat:number; grandTotal:number; paidTotal:number; outstandingTotal:number; remark:string|null; }
export interface SearchBillingRequest { billingNo?:string; customerId?:string; status?:string|null; docDateStart?:string; docDateEnd?:string; dueDateStart?:string; dueDateEnd?:string; keyword?:string; }
export interface CreateBillingRequest { customerId:string; billingProfileId?:number; docDate:string; dueDate?:string; invoiceNos:string[]; discount?:number; remark?:string; }
export interface SearchBillingResponse { status:string; data:{records:BillingRecord[]; pagination:Pagination}; }
