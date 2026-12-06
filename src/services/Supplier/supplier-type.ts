import { Pagination } from 'services/general-type';
import { SystemConfig } from 'services/Config/config-type';

export interface SearchSupplierRequest {
  idEqual?: string;
  nameContain?: string;
  supplierCodeEqual?: string;
  supplierEmailContain?: string;
  statusEqual?: string;
  countryCodeEqual?: string;
  contactNameContain?: string;
  contactNumberContain?: string;
  typeIn?: string[];
  typeEqual?: string;
  rankEqual?: string;
  mainProductContain?: string;
  productTypeEqual?: string;
  creditTermEqual?: string;
  bankEqual?: string;
}

export interface CreateSupplierContactRequest {
  contactName: string;
  contactNumber: string;
  wechat?: string | null;
  isDefault?: boolean;
}

export interface CreateSupplierRequest {
  supplierName: string;
  supplierCode?: string | null;
  supplierEmail?: string | null;
  fullAddress?: string | null;
  fullAddressEn?: string | null;
  countryCode?: string | null;
  province?: string | null;
  city?: string | null;
  district?: string | null;
  town?: string | null;
  street?: string | null;
  detailAddress?: string | null;
  postalCode?: string | null;
  additional?: string | null;
  contacts: CreateSupplierContactRequest[];
}

export interface CreateSupplierResponse {
  status?: string;
  data: {
    id: string;
  };
}

export interface SupplierContact {
  id: string;
  contactName: string;
  contactNumber: string;
  wechat: string | null;
  isDefault: boolean;
}

export interface SupplierCapabilityMaterial {
  productMaterialCode: string;
  productMaterial?: {
    code: string;
    productFamilyCode: string;
    nameTh: string | null;
    nameEn: string | null;
  } | null;
}

export interface SupplierCapability {
  productFamilyCode: string;
  productFamily?: {
    code: string;
    nameTh: string | null;
    nameEn: string | null;
  } | null;
  productSubtype1Code?: string | null;
  productSubtype1?: {
    code: string;
    productFamilyCode: string;
    nameTh: string | null;
    nameEn: string | null;
  } | null;
  coversAllMaterials: boolean;
  materials: SupplierCapabilityMaterial[];
}

export interface SupplierAttachment {
  id: number;
  supplierId: string;
  fileName: string;
  originalFileName: string | null;
  fileUrl: string;
  contentType: string | null;
  fileSize: number | null;
  sortOrder: number | null;
}

export interface SupplierShippingDestination {
  id: number;
  supplierShippingId: number;
  destinationCode: string | null;
  destinationName: string;
  countryCode: string | null;
  province: string | null;
  district: string | null;
  subdistrict: string | null;
  postalCode: string | null;
  fullAddress: string | null;
  additionalCost: number | null;
  sortOrder: number | null;
}

export interface SupplierShipping {
  id: number;
  shippingMethod: 'LAND' | 'SEA' | 'AIR';
  shippingMode?: 'STANDARD' | 'FCL' | null;
  shippingName: string | null;
  originCountryCode: string | null;
  originProvince: string | null;
  currency: string | null;
  baseCost: number | null;
  leadTimeDayMin: number | null;
  leadTimeDayMax: number | null;
  remark: string | null;
  carCode: string | null;
  destinations: SupplierShippingDestination[];
  routes?: SupplierShippingRoute[];
}

export interface SupplierShippingRoute {
  id: number;
  supplierShippingId: number;
  supplierShippingName: string | null;
  shippingMethod: 'LAND' | 'SEA' | 'AIR' | null;
  shippingMode: 'STANDARD' | 'FCL' | null;
  carCode: string | null;
  shippingRouteId: number;
  routeCode: string | null;
  originLocationId: number;
  originLocationName: string | null;
  originLocationAddress: string | null;
  destinationLocationId: number;
  destinationLocationName: string | null;
  destinationLocationAddress: string | null;
  currency: string | null;
  baseCost: number | null;
  leadTimeDayMin: number | null;
  leadTimeDayMax: number | null;
  effectiveFrom: string | null;
  effectiveTo: string | null;
  remark: string | null;
  active: boolean;
}

export interface ShippingLocation {
  id: number;
  code: string | null;
  name: string;
  locationType: SystemConfig | null;
  countryCode: string | null;
  province: string | null;
  district: string | null;
  address: string | null;
  active: boolean;
}

export interface ShippingRoute {
  id: number;
  routeCode: string | null;
  originLocationId: number;
  originLocationName: string | null;
  destinationLocationId: number;
  destinationLocationName: string | null;
  active: boolean;
}

export interface LeadTimeConfig {
  code: string;
  type?: string | null;
  nameTh?: string | null;
  nameEn?: string | null;
}

export interface Supplier {
  id: string;
  supplierId?: string;
  supplierName: string;
  supplierCode: string;
  supplierShortName?: string;
  supplierEmail: string;
  status: string;
  fullAddress: string;
  fullAddressEn: string | null;
  countryCode: string;
  province: string;
  city: string;
  district: string;
  town: string;
  street: string;
  detailAddress: string;
  postalCode: string | null;
  additional: string | null;
  contacts: SupplierContact[];
  capabilities?: SupplierCapability[];
  attachments?: SupplierAttachment[];
  contactName?: string;
  contactNumber?: string;
  phoneContactName?: string;
  lineContactName?: string | null;
  lineId?: string | null;
}

export interface SearchSupplierResponse {
  status?: string;
  data: {
    suppliers: Supplier[];
    pagination: Pagination;
  };
}

export interface GetSupplierResponse {
  status?: string;
  data: Supplier;
}
