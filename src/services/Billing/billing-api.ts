import { api } from 'api/api'; import { BillingRecord, CreateBillingRequest, SearchBillingRequest, SearchBillingResponse } from './billing-type';
export const searchBillings=async(data:SearchBillingRequest,page:number,size:number):Promise<SearchBillingResponse>=>{const r=await api.post('/v1/billings/search',data,{params:{page,size}});return r.data;};
export const getBilling=async(id:string):Promise<BillingRecord>=>{const r=await api.get('/v1/billings',{params:{id}});return r.data.data;};
export const createBilling=async(data:CreateBillingRequest):Promise<{billingNo:string}>=>{const r=await api.post('/v1/billings',data);return r.data.data;};
export const issueBilling=async(id:string):Promise<BillingRecord>=>{const r=await api.post(`/v1/billings/${id}/issue`);return r.data.data;};
export const cancelBilling=async(id:string,reason:string):Promise<BillingRecord>=>{const r=await api.patch(`/v1/billings/${id}/cancel`,{reason});return r.data.data;};
