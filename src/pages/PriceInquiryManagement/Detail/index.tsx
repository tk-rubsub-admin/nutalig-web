/* eslint-disable prettier/prettier */
import { BRAND_COLORS, BRAND_UI } from 'theme/brandTokens';
import {
  AddComment,
  ArrowBackIos,
  ArrowDropDown,
  AssignmentTurnedIn,
  CommentOutlined,
  ContentCopy,
  DoneAll,
  DeleteOutline,
  EditOutlined,
  FilePresent,
  InfoOutlined,
  Menu as MenuIcon,
  OpenInNew,
  RepeatOne,
  Save
} from '@mui/icons-material';
import {
  Checkbox,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  Collapse,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  Tab,
  Tabs,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
  InputAdornment
} from '@mui/material';
import { useFormik } from 'formik';
import { ExpandLess, ExpandMore } from '@mui/icons-material';
import { useAuth } from 'auth/AuthContext';
import { ROLES } from 'auth/roles';
import ActivityHistoryTimeline from 'components/ActivityHistoryTimeline';
import AddNoteDialog from 'components/AddNoteDialog';
import CollapsibleWrapper from 'components/CollapsibleWrapper';
import ConfirmDialog from 'components/ConfirmDialog';
import FileUploader from 'components/FileUploader';
import ImageFileUploaderWrapper from 'components/ImageFileUploaderWrapper';
import { GridTextField, Wrapper } from 'components/Styled';
import LoadingDialog from 'components/LoadingDialog';
import PageTitle from 'components/PageTitle';
import RfqCloseReasonDialog from 'components/RfqCloseReasonDialog';
import ViewNoteDialog from 'components/ViewNoteDialog';
import dayjs from 'dayjs';
import { Page } from 'layout/LayoutRoute';
import {
  ChangeEvent,
  MouseEvent as ReactMouseEvent,
  ReactElement,
  SyntheticEvent,
  useMemo,
  useState,
  useEffect
} from 'react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { useQuery } from 'react-query';
import { useHistory, useLocation, useParams } from 'react-router-dom';
import * as Yup from 'yup';
import { ROUTE_PATHS } from 'routes';
import { getShippingMethodLabel } from 'utils/shipping';
import { getActivityHistory } from 'services/ActivityHistory/activity-history-api';
import { getSystemConfig } from 'services/Config/config-api';
import { GROUP_CODE, SystemConfig } from 'services/Config/config-type';
import { getProductFamilies } from 'services/Product/product-api';
import { ProductFamily, ProductSubtype1, ProductSubtype2 } from 'services/Product/product-type';
import {
  createRFQAdditionalCosts,
  syncRFQAdditionalCosts,
  addRFQAttachments,
  addRFQPictures,
  createRFQDetails,
  createRFQSupplierQuote,
  extractRFQSupplierQuote,
  deleteRFQAdditionalCost,
  deleteRFQDetail,
  deleteRFQPicture,
  deleteRFQSupplierQuote,
  acceptRFQ,
  approveUrgentRFQ,
  finalExtractRFQSupplierQuote,
  generateFinalRFQInquiry,
  generateRFQInquiry,
  getRFQ,
  getRFQSuggestSuppliers,
  getRFQSupplierQuotes,
  addRFQNote,
  getRFQDetailHistory,
  rejectUrgentRFQ,
  requestRFQInformation,
  sendRFQSupplierQuoteNotification,
  updateRFQInquiry,
  updateRFQProcurementRemark,
  updateRFQ,
  updateRFQDetail,
  updateRFQDetailTier,
  updateRFQDetailTierSplit,
  updateRFQSupplierQuote
} from 'services/RFQ/rfq-api';
import {
  getLeadTimeConfigs,
  searchSupplier,
  suggestSuppliersByProduct
} from 'services/Supplier/supplier-api';
import {
  RFQAdditionalCost,
  CreateRFQAdditionalCostRequest,
  SyncRFQAdditionalCostRequest,
  CreateRFQDetailRequest,
  ExtractRFQSupplierQuoteRequest,
  RFQDetailHistory,
  RFQDetailOption,
  RFQDetailTier,
  RFQDetailTierSplit,
  RFQEmployee,
  RFQFileResource,
  RFQInquiryMessage,
  RFQProductMaterial,
  RFQRecord,
  RFQSupplierQuote,
  RFQSupplierQuoteAdditionalCost,
  RFQSupplierQuoteDetail,
  RFQSupplierQuotePackage,
  RFQSupplierQuoteLeadTime,
  RequestInfoTo,
  UpdateRFQDetailRequest,
  UpdateRFQDetailTierRequest,
  UpdateRFQDetailTierSplitRequest,
  UpsertRFQSupplierQuotePackageRequest,
  UpsertRFQSupplierQuoteRequest
} from 'services/RFQ/rfq-type';
import {
  LeadTimeConfig,
  Supplier,
  SupplierCapability,
  SupplierCapabilityMaterial,
  SupplierContact
} from 'services/Supplier/supplier-type';
import { FinalPriceQuoteDialog } from 'dialogs/PriceInquiryManagement/Detail/FinalPriceQuoteDialog';
import { RequestInformationDialog } from 'dialogs/PriceInquiryManagement/Detail/RequestInformationDialog';
import { SupplierQuoteSection } from './SupplierQuoteSection';
import { SupplierQuoteDialog } from 'dialogs/PriceInquiryManagement/Detail/SupplierQuoteDialog';
import { GeneratedInquiryMessageDialog } from 'dialogs/PriceInquiryManagement/Detail/GeneratedInquiryMessageDialog';
import { GeneratedFinalInquiryDialog } from 'dialogs/PriceInquiryManagement/Detail/GeneratedFinalInquiryDialog';
import { AddSupplierDialog } from 'dialogs/PriceInquiryManagement/Detail/AddSupplierDialog';
import { ExtractSupplierQuoteDialog } from 'dialogs/PriceInquiryManagement/Detail/ExtractSupplierQuoteDialog';
import { NewSupplierDialog } from 'dialogs/PriceInquiryManagement/Detail/NewSupplierDialog';
import { PERMISSIONS } from 'auth/permissions';
import Can from 'auth/Can';
import config from 'config';
import { RequestedInformationDialog } from 'dialogs/RFQManagement/Detail/RequestedInformationDialog';

interface RFQDetailParam {
  id: string;
}

interface PriceInquiryDetailLocationState {
  returnToList?: {
    page: number;
    pageSize: number;
    filter: {
      id: string;
      customerId: string;
      salesId: string;
      procurementId: string;
      rfqTypeCode: string;
      status: string;
      orderTypeCode: string;
      productFamily: string;
      productSubtype1: string;
      productMaterial: string;
      keyword: string;
      requestedDateStart: string;
      requestedDateEnd: string;
    };
  };
}

interface RFQEditableFormValues {
  orderTypeCode: string;
  productFamily: string;
  productUsage: string;
  systemMechanic: string;
  material: string;
  capacity: string;
  description: string;
}

interface DraftDetailTierError {
  quantity?: string;
  productPrice?: string;
  sellPrice?: string;
  commission?: string;
  shippingCost?: string;
  currency?: string;
  containerSize?: string;
  landFreightQty?: string;
  seaFreightQty?: string;
  landFreightCost?: string;
  seaFreightCost?: string;
  landTotalPrice?: string;
  seaTotalPrice?: string;
}

interface DraftDetailValidationError {
  optionName?: string;
  spec?: string;
  tiers?: string;
  package?: string;
  tierErrors?: Record<number, DraftDetailTierError>;
}

interface DraftAdditionalCost {
  id: number;
  description: string;
  value: string;
  unit: string;
  lineType: 'SAMPLE_COST' | 'SCREENING_COST' | 'ADDITIONAL_COST' | 'MOLE_COST';
  sampleRefundPolicy: 'NONE' | 'PARTIAL' | 'FULL';
  sampleRefundPercent: string;
  sampleRefundMinOrderQty: string;
  sampleRefundNote: string;
  sampleRefundConditionText?: string | null;
}

interface DraftSupplierQuoteLeadTimeError {
  leadTimeCode?: string;
  leadTimeDayMin?: string;
  leadTimeDayMax?: string;
}

interface FinalPriceDraftTier {
  id: number;
  sourceSupplierQuoteTierId?: number | null;
  quantity: number;
  productPrice: string;
  sellPrice: string;
  commission: string;
  currency: string;
  containerSize: string;
  landFreightQty: string;
  seaFreightQty: string;
  landTotalPrice: string;
  seaTotalPrice: string;
  isFcl: boolean;
  isShareFCL: boolean;
  sortOrder: number;
}

interface FinalPriceDraftDetail {
  id: number;
  lineType?: 'PRODUCT' | 'SAMPLE_COST' | 'SCREENING_COST' | 'ADDITIONAL_COST' | 'MOLE_COST' | null;
  optionName: string;
  isSpecial?: boolean;
  plan?: string | null;
  spec: string;
  sortOrder: number;
  remark?: string | null;
  sampleRefundPolicy?: 'NONE' | 'PARTIAL' | 'FULL' | null;
  sampleRefundPercent?: number | null;
  sampleRefundMinOrderQty?: number | null;
  sampleRefundNote?: string | null;
  sampleRefundConditionText?: string | null;
  tiers: FinalPriceDraftTier[];
}

interface FinalPriceDraftPackage {
  id: number;
  packageName?: string | null;
  packageDimension?: string | null;
  packageWeight?: string | null;
  packageCapacity?: string | null;
  sortOrder: number;
}

interface FinalPriceDraft {
  details: FinalPriceDraftDetail[];
  packages: FinalPriceDraftPackage[];
  additionalCosts: DraftAdditionalCost[];
  internalRemark: string;
  recommend: string;
}

interface FinalPriceDraftErrors {
  details?: Record<number, DraftDetailTierError>;
}

interface DraftSupplierQuoteTier {
  id: number;
  quantity: number;
  productPrice: number;
  shippingCost: number;
  productPriceCurrency?: string | null;
  shippingCostCurrency?: string | null;
  currency?: string | null;
  sortOrder: number;
  createdDate: string;
  updatedDate: string;
}

interface DraftSupplierQuoteDetail {
  id: number;
  rfqDetailId?: number | null;
  lineType?: 'PRODUCT' | 'SAMPLE_COST' | 'SCREENING_COST' | 'ADDITIONAL_COST' | 'MOLE_COST' | null;
  supplier?: Supplier | null;
  optionName: string;
  plan?: string | null;
  spec: string;
  sortOrder: number;
  remark: string | null;
  sampleRefundPolicy?: 'NONE' | 'PARTIAL' | 'FULL' | null;
  sampleRefundPercent?: number | null;
  sampleRefundMinOrderQty?: number | null;
  sampleRefundNote?: string | null;
  sampleRefundConditionText?: string | null;
  packageName?: string;
  packageDimension?: string;
  packageWeight?: string;
  packageCapacity?: string;
  packages: DraftSupplierQuotePackage[];
  tiers: DraftSupplierQuoteTier[];
  createdDate: string;
  updatedDate: string;
  createdBy: string;
  updatedBy: string;
}

interface DraftSupplierQuotePackage {
  id: number;
  packageName?: string;
  packageDimension?: string;
  packageWidth?: string;
  packageLength?: string;
  packageHeight?: string;
  packageWeight?: string;
  packageCapacity?: string;
  sortOrder: number;
}

interface DraftSupplierQuoteLeadTime {
  id: number;
  leadTimeCode: string;
  leadTimeDayMin: string;
  leadTimeDayMax: string;
  remark: string;
  sortOrder: number;
}

interface SelectedSupplierQuoteDetailToDelete {
  id: number;
  optionName?: string | null;
}

interface DetailEditDraft {
  optionName: string;
  plan: string;
  spec: string;
  sortOrder: string;
  remark: string;
  internalRemark: string;
  recommend: string;
  commission: string;
  packageDimension: string;
  packageWeight: string;
  packageCapacity: string;
}

interface TierEditDraft {
  quantity: string;
  productPrice: string;
  sellPrice: string;
  commission: string;
  currency: string;
  shippingMethod: string;
  shippingCost: string;
  isFcl: boolean;
  totalPrice: string;
  supplierQuoteTierId: string;
  sortOrder: string;
}

interface SelectedDetailTierEditTarget {
  detail: RFQDetailOption;
  tier: RFQDetailTier;
}

interface SelectedDetailTierSplitEditTarget {
  detail: RFQDetailOption;
  tierSplit: RFQDetailTierSplit;
}

function TabPanel({
  value,
  currentTab,
  children
}: {
  value: string;
  currentTab: string;
  children: ReactElement;
}): ReactElement | null {
  if (value !== currentTab) {
    return null;
  }

  return (
    <Box role="tabpanel" sx={{ pt: 3 }}>
      {children}
    </Box>
  );
}

function getProductFamilyCode(productFamily: RFQRecord['productFamily']): string {
  if (!productFamily) {
    return '';
  }

  if (typeof productFamily === 'string') {
    return productFamily;
  }

  return productFamily.code || '';
}

function getProductFamilyLabel(productFamily: RFQRecord['productFamily']): string {
  if (!productFamily) {
    return '';
  }

  if (typeof productFamily === 'string') {
    return productFamily;
  }

  if (productFamily.nameTh && productFamily.nameEn) {
    return `${productFamily.nameTh} (${productFamily.nameEn})`;
  }

  return productFamily.nameTh || productFamily.nameEn || productFamily.code || '';
}

function formatContainerSizeLabel(containerSize?: string | null): string {
  return containerSize?.trim().toUpperCase() || '-';
}

function getTierShippingMethod(tier: Pick<FinalPriceDraftTier, 'isFcl' | 'isShareFCL' | 'containerSize'>): string {
  const containerSize = tier.containerSize?.trim().toUpperCase();
  if (tier.isShareFCL && containerSize) return `SEA_SHARE_FCL_${containerSize}`;
  if (tier.isFcl && containerSize) return `SEA_FCL_${containerSize}`;
  return 'SEA';
}

function getNamedCodeValueLabel<
  T extends { code?: string; nameTh?: string | null; nameEn?: string | null }
>(value?: T | string | null): string {
  if (!value) {
    return '';
  }

  if (typeof value === 'string') {
    return value;
  }

  if (value.nameTh && value.nameEn) {
    return `${value.nameTh} (${value.nameEn})`;
  }

  return value.nameTh || value.nameEn || value.code || '';
}

function getProductFamilyDisplayName(productFamily: ProductFamily): string {
  if (productFamily.nameTh && productFamily.nameEn) {
    return `${productFamily.nameTh} (${productFamily.nameEn})`;
  }

  return productFamily.nameTh || productFamily.nameEn || productFamily.code;
}

function getProductSubtype1DisplayName(productSubtype1: ProductSubtype1): string {
  if (productSubtype1.nameTh && productSubtype1.nameEn) {
    return `${productSubtype1.nameTh} (${productSubtype1.nameEn})`;
  }

  return productSubtype1.nameTh || productSubtype1.nameEn || productSubtype1.code;
}

function getProductSubtype2DisplayName(productSubtype2: ProductSubtype2): string {
  if (productSubtype2.nameTh && productSubtype2.nameEn) {
    return `${productSubtype2.nameTh} (${productSubtype2.nameEn})`;
  }

  return productSubtype2.nameTh || productSubtype2.nameEn || productSubtype2.code;
}

function getRFQProductSubtype1Value(rfq?: RFQRecord): string {
  if (rfq?.productSubtype1) {
    return rfq.productSubtype1.code || rfq.productUsage || '';
  }

  return rfq?.productUsage || '';
}

function getRFQProductSubtype2Value(rfq?: RFQRecord): string {
  if (rfq?.productSubType2) {
    return rfq.productSubType2.code || rfq.systemMechanic || '';
  }

  return rfq?.systemMechanic || '';
}

function getRFQMaterialValue(material?: RFQProductMaterial | string | null): string {
  if (!material) {
    return '';
  }

  if (typeof material === 'string') {
    return material;
  }

  return material.code || '';
}

function getEmployeeLabel(employee?: RFQEmployee | null): string {
  if (!employee) {
    return '';
  }

  const employeeId = employee.employeeId || employee.salesId || '';
  const nickname = employee.nickName || employee.nickname || '';
  const name = [employee.firstNameTh, employee.lastNameTh].filter(Boolean).join(' ');

  return [employeeId, nickname ? `- ${nickname}` : '', name ? `(${name})` : '']
    .filter(Boolean)
    .join(' ');
}

function AttachmentFileUploader({
  id,
  inputId,
  isDisabled,
  readOnly,
  isMultiple,
  onChange
}: {
  id: string;
  inputId: string;
  isDisabled: boolean;
  readOnly?: boolean;
  isMultiple: boolean;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  isError: boolean;
}): JSX.Element {
  return (
    <Stack direction="column" alignItems="center" spacing={1}>
      <Stack direction="row" alignItems="center">
        {!readOnly && (
          <Button
            id={`${id}__upload_button_${inputId}`}
            variant="contained"
            className="btn-baby-blue"
            component="label"
            startIcon={<FilePresent />}
            size="large"
            sx={{ mt: 1 }}
            disabled={isDisabled}>
            อัปโหลดไฟล์
            <input
              hidden
              type="file"
              multiple={isMultiple}
              id={`${id}_document_uploader_button_${inputId}`}
              name={inputId}
              onChange={onChange}
              disabled={isDisabled}
            />
          </Button>
        )}
      </Stack>
    </Stack>
  );
}

function getDefaultContact(supplier?: Supplier | null): SupplierContact | undefined {
  return supplier?.contacts?.find((contact) => contact.isDefault) || supplier?.contacts?.[0];
}

function getCapabilityFamilyLabel(capability?: SupplierCapability | null): string {
  const productFamily = capability?.productFamily;

  if (!productFamily) {
    return capability?.productFamilyCode || '-';
  }

  if (productFamily.nameTh && productFamily.nameEn) {
    return `${productFamily.nameTh} (${productFamily.nameEn})`;
  }

  return productFamily.nameTh || productFamily.nameEn || productFamily.code || '-';
}

function getCapabilityMaterialLabel(material?: SupplierCapabilityMaterial | null): string {
  const productMaterial = material?.productMaterial;

  if (!productMaterial) {
    return material?.productMaterialCode || '-';
  }

  if (productMaterial.nameTh && productMaterial.nameEn) {
    return `${productMaterial.nameTh} (${productMaterial.nameEn})`;
  }

  return productMaterial.nameTh || productMaterial.nameEn || productMaterial.code || '-';
}

function normalizeCompareValue(value?: string | null): string {
  return (value || '').trim().toLowerCase();
}

function isCapabilityMaterialMatched(
  material: SupplierCapabilityMaterial,
  rfqMaterial: RFQProductMaterial | string | null
): boolean {
  const normalizedRFQMaterialValues = (() => {
    if (!rfqMaterial) {
      return [];
    }

    if (typeof rfqMaterial === 'string') {
      return [normalizeCompareValue(rfqMaterial)].filter(Boolean);
    }

    return [rfqMaterial.code, rfqMaterial.nameTh, rfqMaterial.nameEn]
      .map((value) => normalizeCompareValue(value))
      .filter(Boolean);
  })();

  if (!normalizedRFQMaterialValues.length) {
    return true;
  }

  const productMaterial = material.productMaterial;
  const candidates = [
    material.productMaterialCode,
    productMaterial?.code,
    productMaterial?.nameTh,
    productMaterial?.nameEn
  ]
    .map((value) => normalizeCompareValue(value))
    .filter(Boolean);

  return normalizedRFQMaterialValues.some((value) => candidates.includes(value));
}

function getRFQFileUrl(file?: RFQFileResource | null): string {
  return file?.pictureUrl || file?.fileUrl || '';
}

function getRFQFileName(file?: RFQFileResource | null, fallbackIndex?: number): string {
  return (
    file?.originalFileName ||
    file?.fileName ||
    getRFQFileUrl(file).split('/').pop() ||
    (fallbackIndex !== undefined ? `file-${fallbackIndex + 1}` : 'file')
  );
}

function isImageFile(file?: RFQFileResource | null): boolean {
  const fileType = (file?.fileType || '').toUpperCase();
  const mimeType = (file?.mimeType || '').toLowerCase();
  const fileUrl = getRFQFileUrl(file).toLowerCase();
  console.log('File Type : ' + fileType);
  if (fileType === 'PICTURE' || fileType === 'IMAGE') {
    return true;
  }

  if (fileType === 'ATTACHMENT') {
    return false;
  }

  if (mimeType.startsWith('image/')) {
    return true;
  }

  return /\.(jpg|jpeg|png|gif|webp|bmp|svg|heic|heif)$/i.test(fileUrl);
}

function getRFQPictureResources(rfq?: RFQRecord): RFQFileResource[] {
  const files = Array.isArray(rfq?.files)
    ? rfq?.files || []
    : Array.isArray(rfq?.pictures)
      ? rfq?.pictures || []
      : [];

  return files.filter((file) => isImageFile(file));
}

function getRFQAttachmentResources(rfq?: RFQRecord): RFQFileResource[] {
  if (Array.isArray(rfq?.pictures) && rfq.pictures.length > 0) {
    return rfq.pictures.filter((file) => !isImageFile(file));
  }

  if (Array.isArray(rfq?.attachments) && rfq.attachments.length > 0) {
    return rfq.attachments;
  }

  return [];
}

function getSLADayTypeLabel(dayType?: string): string {
  switch (dayType) {
    case 'BUSINESS_DAY':
      return 'วันทำการ';
    case 'CALENDAR_DAY':
      return 'วันปฏิทิน';
    default:
      return dayType || 'วัน';
  }
}

function getSLADayLeft(requestedDate?: string | null, slaDate?: string | null): number | null {
  if (!requestedDate || !slaDate) {
    return null;
  }

  const requestDay = dayjs(requestedDate).startOf('day');
  const slaDay = dayjs(slaDate).startOf('day');
  const today = dayjs().startOf('day');
  const referenceDay = today.isBefore(requestDay) ? requestDay : today;

  return slaDay.diff(referenceDay, 'day');
}

function getSLAStatusPresentation(
  dayLeft: number | null,
  dayType?: string,
  rfqStatus?: string
): {
  label: string;
  caption: string;
  accentColor: string;
  backgroundColor: string;
} {
  const dayTypeLabel = getSLADayTypeLabel(dayType);
  const isSLAActiveStatus = ['NEW', 'IN_PROGRESS'].includes(rfqStatus || '');

  if (!isSLAActiveStatus) {
    return {
      label: '-',
      caption: 'SLA ไม่ถูกนำมาคิดในสถานะนี้',
      accentColor: '#475569',
      backgroundColor: BRAND_UI.sandTint
    };
  }

  if (dayLeft === null || dayLeft === undefined) {
    return {
      label: '-',
      caption: 'ยังไม่มีข้อมูล SLA',
      accentColor: '#475569',
      backgroundColor: BRAND_UI.sandTint
    };
  }

  if (dayLeft < 0) {
    const overdueDays = Math.abs(dayLeft);
    return {
      label: overdueDays.toString(),
      caption: `เกิน SLA ${overdueDays} ${dayTypeLabel}`,
      accentColor: '#c62828',
      backgroundColor: '#fff1f2'
    };
  }

  if (dayLeft === 0) {
    return {
      label: '0',
      caption: 'ครบกำหนดวันนี้',
      accentColor: '#ef6c00',
      backgroundColor: '#fff7ed'
    };
  }

  if (dayLeft === 1) {
    return {
      label: '1',
      caption: `เหลือ 1 ${dayTypeLabel}`,
      accentColor: '#ed6c02',
      backgroundColor: '#fff8e1'
    };
  }

  return {
    label: dayLeft.toString(),
    caption: `เหลือ ${dayLeft} ${dayTypeLabel}`,
    accentColor: '#2e7d32',
    backgroundColor: BRAND_UI.greenTint
  };
}

function getInitialValues(rfq?: RFQRecord): RFQEditableFormValues {
  return {
    orderTypeCode: rfq?.orderType?.code || '',
    productFamily: getProductFamilyCode(rfq?.productFamily),
    productUsage: getRFQProductSubtype1Value(rfq),
    systemMechanic: getRFQProductSubtype2Value(rfq),
    material: getRFQMaterialValue(rfq?.material),
    capacity: rfq?.capacity || '',
    description: rfq?.description || ''
  };
}

const quantityFormatter = new Intl.NumberFormat('th-TH');
const priceFormatter = new Intl.NumberFormat('th-TH', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 4
});

const actionButtonSx = {
  minHeight: 40,
  px: 2.25,
  borderRadius: 6,
  textTransform: 'none',
  fontWeight: 700,
  boxShadow: 'none',
  '&:hover': {
    boxShadow: 'none'
  }
};

const outlinedActionButtonSx = {
  ...actionButtonSx,
  borderWidth: 1.5,
  '&:hover': {
    borderWidth: 1.5,
    boxShadow: 'none'
  }
};

const blueActionButtonSx = {
  ...actionButtonSx,
  backgroundColor: BRAND_COLORS.green,
  color: BRAND_COLORS.ivory,
  '&:hover': {
    backgroundColor: BRAND_COLORS.green,
    boxShadow: 'none'
  }
};

const outlinedBlueActionButtonSx = {
  ...outlinedActionButtonSx,
  borderColor: BRAND_COLORS.green,
  color: BRAND_COLORS.green,
  '&:hover': {
    borderColor: BRAND_COLORS.green,
    backgroundColor: BRAND_UI.greenTint,
    boxShadow: 'none'
  }
};

function formatQuantity(value?: number | null): string {
  if (value === null || value === undefined) {
    return '-';
  }

  return `${quantityFormatter.format(value)} ชิ้น`;
}

function formatPrice(value?: number | null, currency?: string | null): string {
  if (value === null || value === undefined) {
    return '-';
  }

  const normalizedCurrency = currency?.trim().toUpperCase();
  if (normalizedCurrency === 'CNY') {
    return `¥${priceFormatter.format(value)}`;
  }
  if (normalizedCurrency === 'USD') {
    return `$${priceFormatter.format(value)}`;
  }
  if (normalizedCurrency === 'THB') {
    return `${priceFormatter.format(value)} บาท`;
  }

  return `${priceFormatter.format(value)} บาท`;
}

function formatPercent(value?: number | null): string {
  if (value === null || value === undefined) {
    return '-';
  }

  return `${priceFormatter.format(value)}%`;
}

function getShippingMethodPrefix(shippingMethod?: string | null): string {
  const normalized = shippingMethod?.trim().toUpperCase();
  return normalized ? normalized.split('_')[0] : 'OTHER';
}

function formatTargetPrice(value?: number | null): string {
  if (value === null || value === undefined) {
    return '';
  }

  return priceFormatter.format(value);
}

function parsePriceInput(value?: string | null): number | null {
  const normalizedValue = String(value ?? '')
    .replace(/,/g, '')
    .trim();
  if (!normalizedValue) {
    return null;
  }

  const parsedValue = Number(normalizedValue);
  return Number.isNaN(parsedValue) ? null : parsedValue;
}

function normalizeCommissionInput(value?: string | null): string {
  const trimmedValue = value?.trim();
  return trimmedValue ? trimmedValue : '100';
}

function createDetailEditDraft(detail: RFQDetailOption): DetailEditDraft {
  return {
    optionName: detail.optionName || '',
    plan: detail.plan || '',
    spec: detail.spec || '',
    sortOrder: detail.sortOrder?.toString() || '',
    remark: detail.remark || '',
    sampleRefundPolicy: detail.sampleRefundPolicy || null,
    sampleRefundPercent: detail.sampleRefundPercent ?? null,
    sampleRefundMinOrderQty: detail.sampleRefundMinOrderQty ?? null,
    sampleRefundNote: detail.sampleRefundNote || null,
    sampleRefundConditionText: detail.sampleRefundConditionText || null,
    internalRemark: detail.internalRemark || '',
    recommend: detail.recommend || '',
    commission: detail.commission?.toString() || '',
    packageDimension: detail.packageDimension || '',
    packageWeight: detail.packageWeight || '',
    packageCapacity: detail.packageCapacity || ''
  };
}

function createTierEditDraft(tier: RFQDetailTier): TierEditDraft {
  const shippingMethod = tier.shippingMethod ||
    (Number(tier.seaTotalPrice || 0) > 0 && Number(tier.landTotalPrice || 0) <= 0 ? 'SEA' : 'LAND');
  const seaShipping = shippingMethod.startsWith('SEA');
  return {
    quantity:
      tier.quantity !== null && tier.quantity !== undefined
        ? quantityFormatter.format(tier.quantity)
        : '',
    productPrice: tier.productPrice?.toString() || '',
    sellPrice: '',
    commission: tier.commission?.toString() || '',
    currency: tier.currency || 'THB',
    shippingMethod,
    shippingCost: (tier.shippingCost ?? (seaShipping ? tier.seaFreightCost : tier.landFreightCost))?.toString() || '',
    isFcl: Boolean(tier.isFcl),
    totalPrice: (tier.totalPrice ?? (seaShipping ? tier.seaTotalPrice : tier.landTotalPrice))?.toString() || '',
    supplierQuoteTierId: tier.supplierQuoteTierId?.toString() || '',
    sortOrder: tier.sortOrder?.toString() || ''
  };
}

function createTierSplitEditDraft(tierSplit: RFQDetailTierSplit): TierEditDraft {
  return {
    quantity:
      tierSplit.quantity !== null && tierSplit.quantity !== undefined
        ? quantityFormatter.format(tierSplit.quantity)
        : '',
    productPrice: tierSplit.productPrice?.toString() || '',
    sellPrice: tierSplit.sellPrice?.toString() || '',
    commission: tierSplit.commission?.toString() || '',
    currency: tierSplit.currency || 'THB',
    shippingMethod: tierSplit.shippingMethod || 'LAND',
    shippingCost: tierSplit.shippingCost?.toString() || '',
    isFcl: Boolean(tierSplit.isFcl),
    totalPrice: tierSplit.totalPrice?.toString() || '',
    supplierQuoteTierId: '',
    sortOrder: ''
  };
}

function createFinalPriceDraftFromQuote(
  quote: RFQSupplierQuote,
  additionalCosts: RFQAdditionalCost[] = []
): FinalPriceDraft {
  return {
    details: quote.details.map((detail, detailIndex) => ({
      id: detail.id || -(Date.now() + detailIndex + 1),
      lineType: detail.lineType || 'PRODUCT',
      optionName: detail.optionName || `Option ${detailIndex + 1}`,
      isSpecial: false,
      plan: detail.plan || '',
      spec: detail.spec || '',
      sortOrder: detail.sortOrder || detailIndex + 1,
      remark: detail.remark || null,
      sampleRefundPolicy: detail.sampleRefundPolicy || null,
      sampleRefundPercent: detail.sampleRefundPercent ?? null,
      sampleRefundMinOrderQty: detail.sampleRefundMinOrderQty ?? null,
      sampleRefundNote: detail.sampleRefundNote || null,
      sampleRefundConditionText: detail.sampleRefundConditionText || null,
      tiers: detail.tiers.map((tier, tierIndex) => ({
        id: tier.id || -(Date.now() + detailIndex * 100 + tierIndex + 1),
        sourceSupplierQuoteTierId: tier.id || null,
        quantity: tier.quantity,
        productPrice: detail.lineType === 'ADDITIONAL_COST' ? tier.productPrice?.toString() || '' : '',
        sellPrice: '',
        commission: normalizeCommissionInput(tier.commission?.toString()),
        currency: detail.lineType === 'ADDITIONAL_COST' ? tier.currency || 'THB' : 'THB',
        landFreightQty: '',
        seaFreightQty: '',
        landTotalPrice: detail.lineType === 'ADDITIONAL_COST' ? tier.productPrice?.toString() || '' : '',
        seaTotalPrice: '',
        isFcl: Boolean(tier.isFcl),
        isShareFCL: Boolean(tier.isShareFCL),
        sortOrder: tier.sortOrder || tierIndex + 1
      }))
    })),
    packages: mapSupplierQuotePackages(quote.packages, quote.details),
    additionalCosts: additionalCosts
      .slice()
      .sort((left, right) => left.sortOrder - right.sortOrder)
      .map((additionalCost) => ({
        id: additionalCost.id,
        description: additionalCost.description || '',
        value: additionalCost.value || '',
        unit: additionalCost.unit || '',
        lineType: 'ADDITIONAL_COST',
        sampleRefundPolicy: 'NONE',
        sampleRefundPercent: '0',
        sampleRefundMinOrderQty: '',
        sampleRefundNote: ''
      })),
    internalRemark: '',
    recommend: ''
  };
}

function formatAdditionalCostValue(value?: string | null, unit?: string | null): string {
  if (value === null || value === undefined) {
    return unit || '-';
  }

  return unit ? `${value} ${unit}` : '-';
}

function getSortedDetailOptions(details?: RFQDetailOption[]): RFQDetailOption[] {
  return [...(details || [])].sort((left, right) => left.sortOrder - right.sortOrder);
}

function getSortedAdditionalCosts(additionalCosts?: RFQAdditionalCost[]): RFQAdditionalCost[] {
  return [...(additionalCosts || [])].sort((left, right) => left.sortOrder - right.sortOrder);
}

function getSupplierDisplayName(supplier?: Supplier | null): string {
  if (!supplier) {
    return '-';
  }

  return (
    supplier.supplierName || supplier.supplierCode || supplier.supplierId || supplier.id || '-'
  );
}

function formatSupplierQuoteAdditionalCost(additionalCost: RFQSupplierQuoteAdditionalCost): string {
  return [additionalCost.description, additionalCost.value, additionalCost.unit]
    .filter(Boolean)
    .join(' ');
}

function formatSupplierQuoteLeadTime(leadTime: RFQSupplierQuoteLeadTime): string {
  const codeLabel =
    leadTime.leadTimeConfig?.nameTh ||
    leadTime.leadTimeConfig?.nameEn ||
    leadTime.leadTimeCode ||
    '';

  const dayLabel =
    leadTime.leadTimeDayMin === leadTime.leadTimeDayMax
      ? `${leadTime.leadTimeDayMin} วัน`
      : `${leadTime.leadTimeDayMin}-${leadTime.leadTimeDayMax} วัน`;

  return [codeLabel, dayLabel, leadTime.remark].filter(Boolean).join(' | ');
}

function createDraftAdditionalCost(): DraftAdditionalCost {
  return {
    id: -Date.now(),
    description: '',
    value: '',
    unit: '',
    lineType: 'ADDITIONAL_COST',
    sampleRefundPolicy: 'NONE',
    sampleRefundPercent: '0',
    sampleRefundMinOrderQty: '',
    sampleRefundNote: ''
  };
}

function createDraftLeadTime(sortOrder: number): DraftSupplierQuoteLeadTime {
  return {
    id: -(Date.now() + sortOrder),
    leadTimeCode: '',
    leadTimeDayMin: '',
    leadTimeDayMax: '',
    remark: '',
    sortOrder
  };
}

function createDraftPackage(sortOrder: number): DraftSupplierQuotePackage {
  return {
    id: -(Date.now() + sortOrder),
    packageName: '',
    packageDimension: '',
    packageWidth: '',
    packageLength: '',
    packageHeight: '',
    packageWeight: '',
    packageCapacity: '',
    sortOrder
  };
}

function mapSupplierQuotePackages(
  packages?: RFQSupplierQuotePackage[] | null,
  details?: RFQSupplierQuoteDetail[] | null
): DraftSupplierQuotePackage[] {
  if (packages?.length) {
    return packages
      .slice()
      .sort((left, right) => (left.sortOrder || 0) - (right.sortOrder || 0))
      .map((item, index) => ({
        id: item.id || -(Date.now() + index + 1),
        packageName: item.packageName || '',
        packageDimension: item.packageDimension || '',
        ...parsePackageDimension(item.packageDimension),
        packageWeight: item.packageWeight || '',
        packageCapacity: item.packageCapacity || '',
        sortOrder: item.sortOrder || index + 1
      }));
  }

  const legacyPackages = (details || []).flatMap((detail, detailIndex) => {
    if (detail.packages?.length) {
      return detail.packages.map((item, packageIndex) => ({
        id: item.id || -(Date.now() + detailIndex + packageIndex + 1),
        packageName: item.packageName || '',
        packageDimension: item.packageDimension || '',
        ...parsePackageDimension(item.packageDimension),
        packageWeight: item.packageWeight || '',
        packageCapacity: item.packageCapacity || '',
        sortOrder: item.sortOrder || packageIndex + 1
      }));
    }

    if (
      !detail.packageName &&
      !detail.packageDimension &&
      !detail.packageWeight &&
      !detail.packageCapacity
    ) {
      return [];
    }

    return [
      {
        id: -(Date.now() + detailIndex + 1),
        packageName: detail.packageName || '',
        packageDimension: detail.packageDimension || '',
        ...parsePackageDimension(detail.packageDimension),
        packageWeight: detail.packageWeight || '',
        packageCapacity: detail.packageCapacity || '',
        sortOrder: detailIndex + 1
      }
    ];
  });

  return legacyPackages.length ? legacyPackages : [createDraftPackage(1)];
}

function parsePackageDimension(value?: string | null): {
  packageWidth: string;
  packageLength: string;
  packageHeight: string;
} {
  const normalizedValue = (value || '').trim();
  if (!normalizedValue) {
    return {
      packageWidth: '',
      packageLength: '',
      packageHeight: ''
    };
  }

  const parts = normalizedValue
    .split(/[x×]/i)
    .map((item) => item.trim())
    .filter(Boolean);

  return {
    packageWidth: parts[0] || '',
    packageLength: parts[1] || '',
    packageHeight: parts[2] || ''
  };
}

function combinePackageDimension(
  width?: string | null,
  length?: string | null,
  height?: string | null
): string | null {
  const parts = [width, length, height].map((item) => (item || '').trim());
  if (!parts.some(Boolean)) {
    return null;
  }

  return parts.map((item) => item || '-').join(' x ');
}

function getFirstPackageValue(
  packages: DraftSupplierQuotePackage[],
  field: 'packageName' | 'packageDimension' | 'packageWeight' | 'packageCapacity'
): string | null {
  const firstPackage = [...packages].sort((left, right) => left.sortOrder - right.sortOrder)[0];
  const value = firstPackage?.[field]?.trim();
  return value || null;
}

function formatOptionNameWithPlan(optionName?: string | null, plan?: string | null): string {
  const trimmedOptionName = optionName?.trim();
  const trimmedPlan = plan?.trim();

  if (!trimmedOptionName) {
    return trimmedPlan || '-';
  }

  return trimmedPlan ? `${trimmedOptionName} (${trimmedPlan})` : trimmedOptionName;
}

function createDraftQuoteDetail(
  sortOrder: number,
  supplier?: Supplier | null
): DraftSupplierQuoteDetail {
  const now = Date.now();
  return {
    id: -(now + sortOrder),
    rfqDetailId: null,
    supplier: supplier || null,
    optionName: `Option ${sortOrder}`,
    plan: '',
    spec: '',
    sortOrder,
    remark: '',
    tiers: [
      {
        id: -(Date.now() + sortOrder),
        quantity: 0,
        productPrice: 0,
        shippingCost: 0,
        productPriceCurrency: 'CNY',
        shippingCostCurrency: 'CNY',
        currency: 'CNY',
        sortOrder: 1,
        createdDate: '',
        updatedDate: ''
      }
    ],
    createdDate: '',
    updatedDate: '',
    createdBy: '',
    updatedBy: ''
  };
}

function createDraftDetailOption(sortOrder: number): RFQDetailOption {
  return {
    id: -Date.now(),
    optionName: `Option ${sortOrder}`,
    plan: '',
    spec: '',
    sortOrder,
    remark: '',
    tiers: [],
    createdDate: '',
    updatedDate: '',
    createdBy: '',
    updatedBy: ''
  };
}

function createDraftTier(sortOrder: number): RFQDetailTier {
  return {
    id: -(Date.now() + sortOrder),
    quantity: 0,
    productPrice: 0,
    landFreightCost: 0,
    seaFreightCost: 0,
    isFcl: false,
    isShareFCL: false,
    landTotalPrice: 0,
    seaTotalPrice: 0,
    sortOrder,
    createdDate: '',
    updatedDate: ''
  };
}

function createFinalPriceDraftTier(sortOrder: number): FinalPriceDraftTier {
  return {
    id: -(Date.now() + sortOrder),
    sourceSupplierQuoteTierId: null,
    quantity: 0,
    productPrice: '',
    sellPrice: '',
    commission: '100',
    currency: 'THB',
    containerSize: '',
    landFreightQty: '',
    seaFreightQty: '',
    landTotalPrice: '',
    seaTotalPrice: '',
    isFcl: false,
    isShareFCL: false,
    sortOrder
  };
}

function isPositiveNumber(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}

function isNonNegativeNumber(value: number): boolean {
  return Number.isFinite(value) && value >= 0;
}

function isPackageDimensionComplete(packageItem: {
  packageWidth?: string;
  packageLength?: string;
  packageHeight?: string;
}): boolean {
  return Boolean(
    (packageItem.packageWidth || '').trim() &&
    (packageItem.packageLength || '').trim() &&
    (packageItem.packageHeight || '').trim()
  );
}

function buildDraftDetailPayload(detail: RFQDetailOption): CreateRFQDetailRequest {
  return {
    optionName: detail.optionName.trim(),
    plan: detail.plan?.trim() || null,
    spec: detail.spec.trim(),
    sortOrder: detail.sortOrder,
    remark: detail.remark?.trim() || null,
    commission: detail.commission ?? null,
    tiers: detail.tiers.map((tier, index) => ({
      quantity: tier.quantity,
      productPrice: tier.productPrice,
      commission: tier.commission ?? null,
      landFreightCost: tier.landFreightCost,
      seaFreightCost: tier.seaFreightCost,
      isFcl: Boolean(tier.isFcl),
      isShareFCL: Boolean(tier.isShareFCL),
      landTotalPrice: tier.productPrice + tier.landFreightCost,
      seaTotalPrice: tier.productPrice + tier.seaFreightCost,
      sortOrder: index + 1
    }))
  };
}

function createSupplierQuoteDetailFromQuote(
  detail: RFQSupplierQuoteDetail,
  supplier?: Supplier | null
): DraftSupplierQuoteDetail {
  return {
    id: detail.id || -Date.now(),
    rfqDetailId: detail.rfqDetailId || null,
    lineType: detail.lineType || 'PRODUCT',
    supplier: supplier || null,
    optionName: detail.optionName || '',
    plan: detail.plan || '',
    spec: detail.spec || '',
    sortOrder: detail.sortOrder,
    remark: detail.remark || '',
    tiers: detail.tiers.map((tier, index) => ({
      id: tier.id || -(Date.now() + index + 1),
      quantity: tier.quantity ?? 0,
      productPrice: tier.productPrice ?? 0,
      shippingCost: tier.shippingCost ?? 0,
      productPriceCurrency: tier.productPriceCurrency || tier.currency || 'CNY',
      shippingCostCurrency: tier.shippingCostCurrency || tier.currency || 'CNY',
      currency: tier.productPriceCurrency || tier.currency || 'CNY',
      sortOrder: tier.sortOrder,
      createdDate: tier.createdDate || '',
      updatedDate: tier.updatedDate || ''
    })),
    createdDate: detail.createdDate || '',
    updatedDate: detail.updatedDate || '',
    createdBy: '',
    updatedBy: ''
  };
}

function createSupplierQuoteAdditionalCostFromQuote(
  additionalCost: RFQSupplierQuoteAdditionalCost,
  sampleDetail?: RFQSupplierQuoteDetail
): DraftAdditionalCost {
  return {
    id: additionalCost.id || -Date.now(),
    description: additionalCost.description || '',
    value: additionalCost.value || '',
    unit: additionalCost.unit || '',
    lineType: sampleDetail?.lineType === 'SAMPLE_COST' ? 'SAMPLE_COST' : 'ADDITIONAL_COST',
    sampleRefundPolicy: sampleDetail?.sampleRefundPolicy || 'NONE',
    sampleRefundPercent: sampleDetail?.sampleRefundPercent?.toString() || '0',
    sampleRefundMinOrderQty: sampleDetail?.sampleRefundMinOrderQty?.toString() || '',
    sampleRefundNote: sampleDetail?.sampleRefundNote || '',
    sampleRefundConditionText: sampleDetail?.sampleRefundConditionText || null
  };
}

function mapSupplierQuoteAdditionalCosts(
  quote?: RFQSupplierQuote | null
): DraftAdditionalCost[] {
  return (quote?.additionalCosts || []).map((cost) => {
    const sampleDetail = quote?.details?.find(
      (detail) => detail.lineType === 'SAMPLE_COST'
        && detail.optionName?.trim().toLowerCase() === cost.description?.trim().toLowerCase()
    );
    return createSupplierQuoteAdditionalCostFromQuote(cost, sampleDetail);
  });
}

function createSupplierQuoteLeadTimeFromQuote(
  leadTime: RFQSupplierQuoteLeadTime,
  index: number
): DraftSupplierQuoteLeadTime {
  return {
    id: leadTime.id || -(Date.now() + index + 1),
    leadTimeCode: leadTime.leadTimeCode || leadTime.leadTimeConfig?.code || '',
    leadTimeDayMin:
      leadTime.leadTimeDayMin === null || leadTime.leadTimeDayMin === undefined
        ? ''
        : String(leadTime.leadTimeDayMin),
    leadTimeDayMax:
      leadTime.leadTimeDayMax === null || leadTime.leadTimeDayMax === undefined
        ? ''
        : String(leadTime.leadTimeDayMax),
    remark: leadTime.remark || '',
    sortOrder: leadTime.sortOrder || index + 1
  };
}

function buildSupplierQuotePayload(
  supplier: Supplier,
  details: DraftSupplierQuoteDetail[],
  packages: DraftSupplierQuotePackage[],
  additionalCosts: DraftAdditionalCost[],
  leadTimes: DraftSupplierQuoteLeadTime[],
  sampleRefund: string,
  quote?: RFQSupplierQuote | null
): UpsertRFQSupplierQuoteRequest {
  return {
    supplierId: supplier.supplierId || supplier.id,
    inquiryId: quote?.inquiryId || null,
    status: 'RESPONDED',
    remark: quote?.remark || null,
    sampleRefund: sampleRefund.trim() || quote?.sampleRefund || null,
    details: details.map((detail, index) => ({
      rfqDetailId: detail.rfqDetailId || null,
      lineType: detail.lineType || 'PRODUCT',
      supplierId:
        detail.supplier?.supplierId || detail.supplier?.id || supplier.supplierId || supplier.id,
      optionName: detail.optionName.trim(),
      plan: detail.plan?.trim() || null,
      spec: detail.spec.trim(),
      sortOrder: index + 1,
      remark: detail.remark?.trim() || null,
      sampleRefundPolicy: detail.lineType === 'SAMPLE_COST' ? detail.sampleRefundPolicy || 'NONE' : null,
      sampleRefundPercent: detail.lineType === 'SAMPLE_COST' ? detail.sampleRefundPercent || 0 : null,
      sampleRefundMinOrderQty: detail.lineType === 'SAMPLE_COST' ? detail.sampleRefundMinOrderQty || 0 : null,
      sampleRefundNote: detail.lineType === 'SAMPLE_COST' ? detail.sampleRefundNote?.trim() || null : null,
      tiers: detail.tiers.map((tier, tierIndex) => ({
        quantity: tier.quantity,
        productPrice: tier.productPrice,
        shippingCost: tier.shippingCost,
        productPriceCurrency: tier.productPriceCurrency || tier.currency || 'CNY',
        shippingCostCurrency: tier.shippingCostCurrency || tier.currency || 'CNY',
        currency: tier.productPriceCurrency || tier.currency || 'CNY',
        sortOrder: tierIndex + 1
      }))
    })),
    packages: packages
      .filter(
        (packageItem) =>
          packageItem.packageName?.trim() ||
          packageItem.packageWidth?.trim() ||
          packageItem.packageLength?.trim() ||
          packageItem.packageHeight?.trim() ||
          packageItem.packageWeight?.trim() ||
          packageItem.packageCapacity?.trim()
      )
      .map((packageItem, index) => ({
        packageName: packageItem.packageName?.trim() || null,
        packageDimension:
          combinePackageDimension(
            packageItem.packageWidth,
            packageItem.packageLength,
            packageItem.packageHeight
          ) ||
          packageItem.packageDimension?.trim() ||
          null,
        packageWeight: packageItem.packageWeight?.trim() || null,
        packageCapacity: packageItem.packageCapacity?.trim() || null,
        sortOrder: index + 1
      })),
    additionalCosts: additionalCosts
      .filter((additionalCost) => additionalCost.description.trim())
      .map((additionalCost, index) => ({
        description: additionalCost.description.trim(),
        value: additionalCost.value,
        unit: additionalCost.unit,
        sortOrder: index + 1,
        lineType: additionalCost.lineType,
        sampleRefundPolicy: additionalCost.lineType === 'SAMPLE_COST' ? additionalCost.sampleRefundPolicy : null,
        sampleRefundPercent: additionalCost.lineType === 'SAMPLE_COST' ? parsePriceInput(additionalCost.sampleRefundPercent) : null,
        sampleRefundMinOrderQty: additionalCost.lineType === 'SAMPLE_COST' ? parsePriceInput(additionalCost.sampleRefundMinOrderQty) : null,
        sampleRefundNote: additionalCost.lineType === 'SAMPLE_COST' ? additionalCost.sampleRefundNote.trim() || null : null
      })),
    leadTimes: leadTimes
      .filter(
        (leadTime) =>
          leadTime.leadTimeCode.trim() ||
          leadTime.leadTimeDayMin.trim() ||
          leadTime.leadTimeDayMax.trim() ||
          leadTime.remark.trim()
      )
      .map((leadTime, index) => ({
        leadTimeCode: leadTime.leadTimeCode.trim(),
        leadTimeDayMin: Number(leadTime.leadTimeDayMin),
        leadTimeDayMax: Number(leadTime.leadTimeDayMax),
        remark: leadTime.remark.trim() || null,
        sortOrder: index + 1
      }))
  };
}

function createDraftQuoteDetailFromExtractedPayload(
  detail: UpsertRFQSupplierQuoteRequest['details'][number],
  index: number,
  supplier?: Supplier | null
): DraftSupplierQuoteDetail {
  return {
    id: -(Date.now() + index + 1),
    rfqDetailId: detail.rfqDetailId || null,
    supplier: supplier || null,
    optionName: detail.optionName || `Option ${index + 1}`,
    plan: detail.plan || '',
    spec: detail.spec || '',
    sortOrder: detail.sortOrder || index + 1,
    remark: detail.remark || '',
    tiers: (detail.tiers || []).map((tier, tierIndex) => ({
      id: -(Date.now() + index + tierIndex + 1),
      quantity: Number(tier.quantity || 0),
      productPrice: Number(tier.productPrice || 0),
      shippingCost: Number(tier.shippingCost || 0),
      productPriceCurrency: tier.productPriceCurrency || tier.currency || 'CNY',
      shippingCostCurrency: tier.shippingCostCurrency || tier.currency || 'CNY',
      currency: tier.productPriceCurrency || tier.currency || 'CNY',
      sortOrder: tier.sortOrder || tierIndex + 1,
      createdDate: '',
      updatedDate: ''
    })),
    createdDate: '',
    updatedDate: '',
    createdBy: '',
    updatedBy: ''
  };
}

function createDraftAdditionalCostFromExtractedPayload(
  additionalCost: UpsertRFQSupplierQuoteRequest['additionalCosts'][number],
  index: number
): DraftAdditionalCost {
  return {
    id: -(Date.now() + index + 1),
    description: additionalCost.description || '',
    value: additionalCost.value || '',
    unit: additionalCost.unit || '',
    lineType: additionalCost.lineType || 'ADDITIONAL_COST',
    sampleRefundPolicy: additionalCost.sampleRefundPolicy || 'NONE',
    sampleRefundPercent: additionalCost.sampleRefundPercent?.toString() || '0',
    sampleRefundMinOrderQty: additionalCost.sampleRefundMinOrderQty?.toString() || '',
    sampleRefundNote: additionalCost.sampleRefundNote || ''
  };
}

function createDraftPackageFromExtractedPayload(
  packageItem: UpsertRFQSupplierQuotePackageRequest,
  index: number
): DraftSupplierQuotePackage {
  return {
    id: -(Date.now() + index + 1),
    packageName: packageItem.packageName || '',
    packageDimension: packageItem.packageDimension || '',
    ...parsePackageDimension(packageItem.packageDimension),
    packageWeight: packageItem.packageWeight || '',
    packageCapacity: packageItem.packageCapacity || '',
    sortOrder: packageItem.sortOrder || index + 1
  };
}

function createDraftLeadTimeFromExtractedPayload(
  leadTime: NonNullable<UpsertRFQSupplierQuoteRequest['leadTimes']>[number],
  index: number
): DraftSupplierQuoteLeadTime {
  return {
    id: -(Date.now() + index + 1),
    leadTimeCode: leadTime.leadTimeCode || '',
    leadTimeDayMin:
      leadTime.leadTimeDayMin === null || leadTime.leadTimeDayMin === undefined
        ? ''
        : String(leadTime.leadTimeDayMin),
    leadTimeDayMax:
      leadTime.leadTimeDayMax === null || leadTime.leadTimeDayMax === undefined
        ? ''
        : String(leadTime.leadTimeDayMax),
    remark: leadTime.remark || '',
    sortOrder: leadTime.sortOrder || index + 1
  };
}

function validateSupplierQuoteLeadTimeDraft(
  leadTime: DraftSupplierQuoteLeadTime
): DraftSupplierQuoteLeadTimeError | null {
  const isEmpty =
    !leadTime.leadTimeCode.trim() &&
    !leadTime.leadTimeDayMin.trim() &&
    !leadTime.leadTimeDayMax.trim() &&
    !leadTime.remark.trim();

  if (isEmpty) {
    return null;
  }

  const nextError: DraftSupplierQuoteLeadTimeError = {};
  const min = Number(leadTime.leadTimeDayMin);
  const max = Number(leadTime.leadTimeDayMax);

  if (!leadTime.leadTimeCode.trim()) {
    nextError.leadTimeCode = 'กรุณาระบุ lead time code';
  }

  if (!leadTime.leadTimeDayMin.trim()) {
    nextError.leadTimeDayMin = 'กรุณาระบุวันเริ่มต้น';
  } else if (!Number.isFinite(min) || min < 0) {
    nextError.leadTimeDayMin = 'วันเริ่มต้นต้องเป็นตัวเลขตั้งแต่ 0 ขึ้นไป';
  }

  if (!leadTime.leadTimeDayMax.trim()) {
    nextError.leadTimeDayMax = 'กรุณาระบุวันสิ้นสุด';
  } else if (!Number.isFinite(max) || max < 0) {
    nextError.leadTimeDayMax = 'วันสิ้นสุดต้องเป็นตัวเลขตั้งแต่ 0 ขึ้นไป';
  } else if (Number.isFinite(min) && max < min) {
    nextError.leadTimeDayMax = 'วันสิ้นสุดต้องมากกว่าหรือเท่ากับวันเริ่มต้น';
  }

  return Object.keys(nextError).length ? nextError : null;
}

function mergeFinalPriceDraftFromExtractedPayload(
  currentDraft: FinalPriceDraft,
  payload: UpsertRFQSupplierQuoteRequest
): FinalPriceDraft {
  const extractedDetails = payload.details || [];
  const extractedAdditionalCosts = payload.additionalCosts || [];
  const extractedPackages = payload.packages?.length
    ? payload.packages.map(createDraftPackageFromExtractedPayload)
    : mapSupplierQuotePackages(undefined, payload.details);

  const getAdditionalCostCurrency = (unit?: string | null): string => {
    const normalizedUnit = (unit || '').toLowerCase();
    if (normalizedUnit.includes('บาท') || normalizedUnit.includes('thb')) return 'THB';
    if (normalizedUnit.includes('usd') || normalizedUnit.includes('ดอลลาร์')) return 'USD';
    return 'CNY';
  };

  const createAdditionalCostDetail = (
    additionalCost: UpsertRFQSupplierQuoteRequest['additionalCosts'][number],
    index: number
  ): FinalPriceDraftDetail => {
    const amount = String(additionalCost.value || '').replace(/,/g, '').trim();
    const currency = getAdditionalCostCurrency(additionalCost.unit);
    const tier = createFinalPriceDraftTier(1);
    return {
      id: -(Date.now() + 5000 + index + 1),
      lineType: additionalCost.lineType || 'ADDITIONAL_COST',
      optionName: additionalCost.description || `รายละเอียดเพิ่มเติม ${index + 1}`,
      isSpecial: false,
      plan: '',
      spec: additionalCost.unit || '',
      sortOrder: index + 1,
      remark: null,
      tiers: [{
        ...tier,
        quantity: 1,
        productPrice: amount,
        currency,
        landTotalPrice: amount
      }]
    };
  };

  const mappedDetails = currentDraft.details.map((currentDetail, detailIndex) => {
    const matchedExtractedDetail = extractedDetails.find((detail) =>
      (detail.rfqDetailId && Number(detail.rfqDetailId) === Number(currentDetail.id)) ||
      (detail.optionName || '').trim() === currentDetail.optionName.trim() ||
      Number(detail.sortOrder || 0) === Number(currentDetail.sortOrder || detailIndex + 1)
    );
    const additionalCost = extractedAdditionalCosts.find(
      (cost) =>
        (cost.lineType || 'ADDITIONAL_COST') === (currentDetail.lineType || 'PRODUCT')
    );

    let mappedDetail = currentDetail;
    if (matchedExtractedDetail) {
      mappedDetail = {
        ...currentDetail,
        tiers: currentDetail.tiers.map((currentTier, tierIndex) => {
          const matchedTier = (matchedExtractedDetail.tiers || []).find(
            (tier) => Number(tier.quantity || 0) === Number(currentTier.quantity || 0) ||
              Number(tier.sortOrder || 0) === Number(currentTier.sortOrder || tierIndex + 1)
          );
          if (!matchedTier) return currentTier;
          return {
            ...currentTier,
            productPrice: matchedTier.productPrice == null
              ? currentTier.productPrice : String(Number(matchedTier.productPrice || 0)),
            commission: matchedTier.commission == null || String(matchedTier.commission).trim() === ''
              ? normalizeCommissionInput(currentTier.commission)
              : String(Number(matchedTier.commission || 0)),
            currency: matchedTier.currency == null ? currentTier.currency : String(matchedTier.currency || ''),
            landTotalPrice: matchedTier.landTotalPrice == null
              ? currentTier.landTotalPrice : String(Number(matchedTier.landTotalPrice || 0)),
            seaTotalPrice: matchedTier.seaTotalPrice == null
              ? currentTier.seaTotalPrice : String(Number(matchedTier.seaTotalPrice || 0)),
            isFcl: matchedTier.isFcl == null ? currentTier.isFcl : Boolean(matchedTier.isFcl),
            isShareFCL: matchedTier.isShareFCL == null ? currentTier.isShareFCL : Boolean(matchedTier.isShareFCL)
          };
        })
      };
    }

    if (!additionalCost) return mappedDetail;
    const amount = String(additionalCost.value || '').replace(/,/g, '').trim();
    const tier = mappedDetail.tiers[0] || createFinalPriceDraftTier(1);
    return {
      ...mappedDetail,
      lineType: additionalCost.lineType || mappedDetail.lineType,
      spec: additionalCost.unit || mappedDetail.spec,
      tiers: [{
        ...tier,
        quantity: 1,
        productPrice: amount,
        currency: getAdditionalCostCurrency(additionalCost.unit),
        landTotalPrice: amount
      }, ...mappedDetail.tiers.slice(1)]
    };
  });

  const newAdditionalCostDetails = extractedAdditionalCosts
    .filter((cost) =>
      !mappedDetails.some(
        (detail) =>
          (detail.lineType || 'PRODUCT') === (cost.lineType || 'ADDITIONAL_COST')
      )
    )
    .map((cost, index) => createAdditionalCostDetail(cost, mappedDetails.length + index));

  return {
    ...currentDraft,
    details: [...mappedDetails, ...newAdditionalCostDetails].map((detail, index) => ({
      ...detail,
      sortOrder: index + 1
    })),
    /* details: currentDraft.details.map((currentDetail, detailIndex) => {
      const matchedExtractedDetail =
        extractedDetails.find((detail) => {
          if (detail.rfqDetailId && Number(detail.rfqDetailId) === Number(currentDetail.id)) {
            return true;
          }
          if ((detail.optionName || '').trim() === (currentDetail.optionName || '').trim()) {
            return true;
          }
          return Number(detail.sortOrder || 0) === Number(currentDetail.sortOrder || detailIndex + 1);
        }) || null;
      if (!matchedExtractedDetail) return currentDetail;
      return {
        ...currentDetail,
        tiers: currentDetail.tiers.map((currentTier, tierIndex) => {
          const matchedExtractedTier = (matchedExtractedDetail.tiers || []).find(
            (tier) =>
              Number(tier.quantity || 0) === Number(currentTier.quantity || 0) ||
              Number(tier.sortOrder || 0) === Number(currentTier.sortOrder || tierIndex + 1)
          ) || null;
          if (!matchedExtractedTier) return currentTier;
          return {
            ...currentTier,
            productPrice:
              matchedExtractedTier.productPrice === null || matchedExtractedTier.productPrice === undefined
                ? currentTier.productPrice
                : String(Number(matchedExtractedTier.productPrice || 0)),
            commission:
              matchedExtractedTier.commission === null || matchedExtractedTier.commission === undefined ||
                String(matchedExtractedTier.commission).trim() === ''
                ? normalizeCommissionInput(currentTier.commission)
                : String(Number(matchedExtractedTier.commission || 0)),
            currency:
              matchedExtractedTier.currency === null || matchedExtractedTier.currency === undefined
                ? currentTier.currency
                : String(matchedExtractedTier.currency || ''),
            landTotalPrice:
              matchedExtractedTier.landTotalPrice === null || matchedExtractedTier.landTotalPrice === undefined
                ? currentTier.landTotalPrice
                : String(Number(matchedExtractedTier.landTotalPrice || 0)),
            seaTotalPrice:
              matchedExtractedTier.seaTotalPrice === null || matchedExtractedTier.seaTotalPrice === undefined
                ? currentTier.seaTotalPrice
                : String(Number(matchedExtractedTier.seaTotalPrice || 0)),
            isFcl: matchedExtractedTier.isFcl === null || matchedExtractedTier.isFcl === undefined
              ? currentTier.isFcl : Boolean(matchedExtractedTier.isFcl),
            isShareFCL: matchedExtractedTier.isShareFCL === null || matchedExtractedTier.isShareFCL === undefined
              ? currentTier.isShareFCL : Boolean(matchedExtractedTier.isShareFCL)
          };
        })
      };
    }), */
    additionalCosts: (payload.additionalCosts || []).length
      ? (payload.additionalCosts || []).map((additionalCost, index) => ({
        id:
          currentDraft.additionalCosts.find(
            (currentAdditionalCost) =>
              currentAdditionalCost.description.trim().toLowerCase() ===
              (additionalCost.description || '').trim().toLowerCase()
          )?.id || currentDraft.additionalCosts[index]?.id || -(Date.now() + index + 1),
        description: additionalCost.description || '',
        value: additionalCost.value || '',
        unit: additionalCost.unit || '',
        lineType: additionalCost.lineType || 'ADDITIONAL_COST',
        sampleRefundPolicy: 'NONE',
        sampleRefundPercent: '0',
        sampleRefundMinOrderQty: '',
        sampleRefundNote: ''
      }))
      : currentDraft.additionalCosts,
    packages: extractedPackages.length ? extractedPackages : currentDraft.packages,
    internalRemark: currentDraft.internalRemark,
    recommend: payload.recommend || currentDraft.recommend
  };
}

function validateDraftDetail(detail: RFQDetailOption): DraftDetailValidationError {
  const nextErrors: DraftDetailValidationError = {};

  if (!detail.optionName.trim()) {
    nextErrors.optionName = 'กรุณาระบุชื่อตัวเลือก';
  }

  if (!detail.spec.trim()) {
    nextErrors.spec = 'กรุณาระบุสเปค';
  }

  if (!detail.tiers.length) {
    nextErrors.tiers = 'กรุณาเพิ่ม tier อย่างน้อย 1 tier';
  }

  if (!(detail.packages || []).length) {
    nextErrors.package = 'กรุณาเพิ่ม Package อย่างน้อย 1 รายการ';
  }

  if (
    (detail.packages || []).length &&
    !(detail.packages || []).every(isPackageDimensionComplete)
  ) {
    nextErrors.package = 'กรุณากรอก กว้าง, ยาว, สูง ให้ครบทุก Package';
  }

  const nextTierErrors: Record<number, DraftDetailTierError> = {};

  for (const [index, tier] of detail.tiers.entries()) {
    const tierError: DraftDetailTierError = {};

    if (!isPositiveNumber(tier.quantity)) {
      tierError.quantity = `Tier ${index + 1}: กรุณาระบุ MOQ มากกว่า 0`;
    }

    if (!isPositiveNumber(tier.productPrice)) {
      tierError.productPrice = `Tier ${index + 1}: กรุณาระบุราคาสินค้ามากกว่า 0`;
    }

    if (!isNonNegativeNumber(tier.landFreightCost)) {
      tierError.landFreightCost = `Tier ${index + 1}: ค่าขนส่งทางบกต้องเป็น 0 หรือมากกว่า`;
    }

    if (!isNonNegativeNumber(tier.seaFreightCost)) {
      tierError.seaFreightCost = `Tier ${index + 1}: ค่าขนส่งทางเรือต้องเป็น 0 หรือมากกว่า`;
    }

    if (Object.keys(tierError).length) {
      nextTierErrors[tier.id] = tierError;
    }
  }

  if (Object.keys(nextTierErrors).length) {
    nextErrors.tierErrors = nextTierErrors;
  }

  return nextErrors;
}

function validateSupplierQuoteDraftDetail(
  detail: DraftSupplierQuoteDetail
): DraftDetailValidationError {
  const nextErrors: DraftDetailValidationError = {};

  if (!detail.optionName.trim()) {
    nextErrors.optionName = 'กรุณาระบุชื่อตัวเลือก';
  }

  if (!detail.spec.trim()) {
    nextErrors.spec = 'กรุณาระบุสเปค';
  }

  if (!detail.tiers.length) {
    nextErrors.tiers = 'กรุณาเพิ่ม tier อย่างน้อย 1 tier';
  }

  const nextTierErrors: Record<number, DraftDetailTierError> = {};

  for (const [index, tier] of detail.tiers.entries()) {
    const tierError: DraftDetailTierError = {};

    if (!isPositiveNumber(tier.quantity)) {
      tierError.quantity = `Tier ${index + 1}: กรุณาระบุ MOQ มากกว่า 0`;
    }

    if (!isPositiveNumber(tier.productPrice)) {
      tierError.productPrice = `Tier ${index + 1}: กรุณาระบุราคาสินค้ามากกว่า 0`;
    }

    if (!isNonNegativeNumber(tier.shippingCost)) {
      tierError.shippingCost = `Tier ${index + 1}: ค่าขนส่งต้องเป็น 0 หรือมากกว่า`;
    }

    if (Object.keys(tierError).length) {
      nextTierErrors[tier.id] = tierError;
    }
  }

  if (Object.keys(nextTierErrors).length) {
    nextErrors.tierErrors = nextTierErrors;
  }

  return nextErrors;
}

function validateSupplierQuotePackagesDraft(packages: DraftSupplierQuotePackage[]): string | null {
  if (!packages.length) {
    return 'กรุณาเพิ่ม Packing List อย่างน้อย 1 รายการ';
  }

  if (!packages.every(isPackageDimensionComplete)) {
    return 'กรุณากรอก กว้าง, ยาว, สูง ให้ครบทุก Packing List';
  }

  return null;
}

const isRfqNotFoundError = (error: any) => {
  const status = error?.response?.status;
  const responseStatus = error?.response?.data?.status;
  const message = String(error?.response?.data?.message || '').toLowerCase();

  return (
    status === 404 ||
    (status === 400 && (responseStatus === 'data_not_found' || message.includes('not found')))
  );
};

export default function RFQDetail(): ReactElement {
  const params = useParams<RFQDetailParam>();
  const { hasPermission, hasRole } = useAuth();
  const { t } = useTranslation();
  const history = useHistory();
  const location = useLocation<PriceInquiryDetailLocationState | undefined>();
  const [tab, setTab] = useState<'detail' | 'history'>('detail');
  const [visibleConfirmationDialog, setVisibleConfirmationDialog] = useState(false);
  const [visibleAcceptWorkConfirmationDialog, setVisibleAcceptWorkConfirmationDialog] =
    useState(false);
  const [visibleRfqNotFoundDialog, setVisibleRfqNotFoundDialog] = useState(false);
  const [urgentRejectReason, setUrgentRejectReason] = useState('');
  const [visibleUrgentDetailDialog, setVisibleUrgentDetailDialog] = useState(false);
  const [visibleDetailSaveConfirmationDialog, setVisibleDetailSaveConfirmationDialog] =
    useState(false);
  const [draftDetailOptions, setDraftDetailOptions] = useState<RFQDetailOption[]>([]);
  const [draftDetailErrors, setDraftDetailErrors] = useState<
    Record<number, DraftDetailValidationError>
  >({});
  const [draftAdditionalCosts, setDraftAdditionalCosts] = useState<DraftAdditionalCost[]>([]);
  const [isAdditionalCostsEditing, setIsAdditionalCostsEditing] = useState(false);
  const [collapsedDetailOptionIds, setCollapsedDetailOptionIds] = useState<number[]>([]);
  const [selectedDetailToDelete, setSelectedDetailToDelete] = useState<RFQDetailOption | null>(
    null
  );
  const [selectedAdditionalCostToDelete, setSelectedAdditionalCostToDelete] =
    useState<RFQAdditionalCost | null>(null);
  const [isPictureSubmitting, setIsPictureSubmitting] = useState(false);
  const [generatedInquiryMessage, setGeneratedInquiryMessage] = useState<RFQInquiryMessage | null>(
    null
  );
  const [requestInformationText, setRequestInformationText] = useState('');
  const [requestInformationTo, setRequestInformationTo] = useState<RequestInfoTo>(
    RequestInfoTo.ALL
  );
  const [visibleRequestInformationDialog, setVisibleRequestInformationDialog] = useState(false);
  const [isRequestInformationSubmitting, setIsRequestInformationSubmitting] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [visibleAddNoteDialog, setVisibleAddNoteDialog] = useState(false);
  const [isAddNoteSubmitting, setIsAddNoteSubmitting] = useState(false);
  const [visibleViewNoteDialog, setVisibleViewNoteDialog] = useState(false);
  const [visibleCloseReasonDetailDialog, setVisibleCloseReasonDetailDialog] = useState(false);
  const [editableInquiryMessage, setEditableInquiryMessage] = useState({
    thaiMessage: '',
    chineseMessage: ''
  });
  const [isGenerateInquirySubmitting, setIsGenerateInquirySubmitting] = useState(false);
  const [isUpdateInquirySubmitting, setIsUpdateInquirySubmitting] = useState(false);
  const [visibleInquiryUpdateConfirmationDialog, setVisibleInquiryUpdateConfirmationDialog] =
    useState(false);
  const [quoteDialogSupplier, setQuoteDialogSupplier] = useState<Supplier | null>(null);
  const [quoteDialogQuote, setQuoteDialogQuote] = useState<RFQSupplierQuote | null>(null);
  const [procurementRemark, setProcurementRemark] = useState('');
  const [finalPriceProcurementRemark, setFinalPriceProcurementRemark] = useState('');
  const [visibleSupplierQuoteDialog, setVisibleSupplierQuoteDialog] = useState(false);
  const [showAllPageSuggestedSuppliers, setShowAllPageSuggestedSuppliers] = useState(false);
  const [selectedSupplierQuoteToDelete, setSelectedSupplierQuoteToDelete] =
    useState<RFQSupplierQuote | null>(null);
  const [actionMenuAnchorEl, setActionMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [lastShownRequestedInformationKey, setLastShownRequestedInformationKey] = useState<
    string | null
  >(null);
  const [inlineEditingSupplierQuoteId, setInlineEditingSupplierQuoteId] = useState<string | null>(
    null
  );
  const [isDeletingSupplierQuote, setIsDeletingSupplierQuote] = useState(false);
  const [
    visibleSupplierQuoteSaveConfirmationDialog,
    setVisibleSupplierQuoteSaveConfirmationDialog
  ] = useState(false);
  const [quoteSupplierSearchInput, setQuoteSupplierSearchInput] = useState('');
  const [quoteSupplierSearchKeyword, setQuoteSupplierSearchKeyword] = useState('');
  const [quoteSupplierSearchPage, setQuoteSupplierSearchPage] = useState(1);
  const [quoteSupplierSearchPageSize, setQuoteSupplierSearchPageSize] = useState(10);
  const [visibleExtractSupplierQuoteDialog, setVisibleExtractSupplierQuoteDialog] = useState(false);
  const [extractSupplierQuoteMessage, setExtractSupplierQuoteMessage] = useState('');
  const [isExtractSupplierQuoteSubmitting, setIsExtractSupplierQuoteSubmitting] = useState(false);
  const [visibleFinalExtractDialog, setVisibleFinalExtractDialog] = useState(false);
  const [finalExtractMessage, setFinalExtractMessage] = useState('');
  const [isFinalExtractSubmitting, setIsFinalExtractSubmitting] = useState(false);
  const [visibleNewSupplierDialog, setVisibleNewSupplierDialog] = useState(false);
  const [visibleAddSupplierDialog, setVisibleAddSupplierDialog] = useState(false);
  const [supplierSearchInput, setSupplierSearchInput] = useState('');
  const [supplierSearchKeyword, setSupplierSearchKeyword] = useState('');
  const [manuallyAddedSuggestSuppliers, setManuallyAddedSuggestSuppliers] = useState<Supplier[]>(
    []
  );
  const [quoteDraftDetails, setQuoteDraftDetails] = useState<DraftSupplierQuoteDetail[]>([]);
  const [quoteDraftPackages, setQuoteDraftPackages] = useState<DraftSupplierQuotePackage[]>([]);
  const [quoteDraftAdditionalCosts, setQuoteDraftAdditionalCosts] = useState<DraftAdditionalCost[]>(
    []
  );
  const [quoteDraftLeadTimes, setQuoteDraftLeadTimes] = useState<DraftSupplierQuoteLeadTime[]>([]);
  const [quoteDraftSampleRefund, setQuoteDraftSampleRefund] = useState('');
  const [quoteDraftPackageError, setQuoteDraftPackageError] = useState<string | null>(null);
  const [quoteDraftErrors, setQuoteDraftErrors] = useState<
    Record<number, DraftDetailValidationError>
  >({});
  const [quoteDraftLeadTimeErrors, setQuoteDraftLeadTimeErrors] = useState<
    Record<number, DraftSupplierQuoteLeadTimeError>
  >({});
  const [selectedSupplierQuoteDetailToDelete, setSelectedSupplierQuoteDetailToDelete] =
    useState<SelectedSupplierQuoteDetailToDelete | null>(null);
  const [visibleDetailEditDialog, setVisibleDetailEditDialog] = useState(false);
  const [visibleDetailEditConfirmDialog, setVisibleDetailEditConfirmDialog] = useState(false);
  const [isDetailEditSubmitting, setIsDetailEditSubmitting] = useState(false);
  const [selectedDetailForEdit, setSelectedDetailForEdit] = useState<RFQDetailOption | null>(null);
  const [detailEditDraft, setDetailEditDraft] = useState<DetailEditDraft | null>(null);
  const [visibleTierEditDialog, setVisibleTierEditDialog] = useState(false);
  const [visibleTierEditConfirmDialog, setVisibleTierEditConfirmDialog] = useState(false);
  const [isTierEditSubmitting, setIsTierEditSubmitting] = useState(false);
  const [visibleRequestedInformationDialog, setVisibleRequestedInformationDialog] = useState(false);
  const [selectedTierForEdit, setSelectedTierForEdit] =
    useState<SelectedDetailTierEditTarget | null>(null);
  const [selectedTierSplitForEdit, setSelectedTierSplitForEdit] =
    useState<SelectedDetailTierSplitEditTarget | null>(null);
  const [tierEditDraft, setTierEditDraft] = useState<TierEditDraft | null>(null);

  const handleOpenRequestedInformationDialog = () => {
    setVisibleRequestedInformationDialog(true);
  };

  const handleBackToPriceInquiryList = () => {
    const returnToList = location.state?.returnToList;

    if (returnToList) {
      history.push({
        pathname: ROUTE_PATHS.PRICE_INQUIRY_MANAGEMENT,
        state: {
          restoreListState: returnToList
        }
      });
      return;
    }

    history.push(ROUTE_PATHS.PRICE_INQUIRY_MANAGEMENT);
  };
  const [finalPriceQuote, setFinalPriceQuote] = useState<RFQSupplierQuote | null>(null);
  const [visibleFinalPriceConfirmationDialog, setVisibleFinalPriceConfirmationDialog] =
    useState(false);
  const [isBasicInfoEditing, setIsBasicInfoEditing] = useState(false);
  const [finalPriceDraft, setFinalPriceDraft] = useState<FinalPriceDraft>({
    details: [],
    packages: [],
    additionalCosts: [],
    internalRemark: '',
    recommend: ''
  });
  const [finalPriceErrors, setFinalPriceErrors] = useState<FinalPriceDraftErrors>({});
  const [isSupplierQuoteSubmitting, setIsSupplierQuoteSubmitting] = useState(false);
  const [notifyingQuoteId, setNotifyingQuoteId] = useState<string | null>(null);
  const [isFinalPriceSubmitting, setIsFinalPriceSubmitting] = useState(false);
  const [isGenerateFinalInquirySubmitting, setIsGenerateFinalInquirySubmitting] = useState(false);
  const [generatedFinalInquiryMessage, setGeneratedFinalInquiryMessage] = useState('');
  const [selectedFinalPriceDetailToDelete, setSelectedFinalPriceDetailToDelete] = useState<{
    id: number;
    optionName: string;
  } | null>(null);
  const isReadOnly = !isBasicInfoEditing;
  const isActionMenuOpen = Boolean(actionMenuAnchorEl);
  const isAllowUploadAttachment = hasPermission(PERMISSIONS.RFQ_UPLOAD_FILE);

  useEffect(() => {
    setShowAllPageSuggestedSuppliers(false);
  }, [params.id]);

  const {
    data: rfq,
    isFetching: isRFQFetching,
    refetch: refetchRFQ
  } = useQuery(['rfq-detail', params.id], () => getRFQ(params.id), {
    refetchOnWindowFocus: false,
    enabled: !!params.id,
    retry: (failureCount, error: any) => !isRfqNotFoundError(error) && failureCount < 3,
    onError: (error: any) => {
      if (isRfqNotFoundError(error)) {
        setVisibleRfqNotFoundDialog(true);
      }
    }
  });
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    if (searchParams.get('openUrgentApproval') !== '1' || !rfq?.urgentApproval) {
      return;
    }

    setUrgentRejectReason(rfq.urgentApproval.rejectReason || '');
    setVisibleUrgentDetailDialog(true);
    searchParams.delete('openUrgentApproval');
    const nextSearch = searchParams.toString();
    history.replace(`${location.pathname}${nextSearch ? `?${nextSearch}` : ''}`);
  }, [history, location.pathname, location.search, rfq?.urgentApproval]);
  const isQuoteAndInquiryActionDisabled = ['NEW', 'REQUESTED_INFO'].includes(rfq?.status || '');
  const isAttachmentUploadVisible = !['QUOTED', 'QUOTATION_ISSUED', 'CANCELED', 'CLOSED', 'CONFIRMED_PRICE'].includes(
    rfq?.status || ''
  );
  const { data: suggestSuppliers = [], isFetching: isSuggestSuppliersFetching } = useQuery(
    ['rfq-suggest-suppliers', params.id],
    () => getRFQSuggestSuppliers(params.id),
    {
      refetchOnWindowFocus: false,
      enabled: !!params.id
    }
  );
  const { data: supplierSearchResult = [], isFetching: isSupplierSearchFetching } = useQuery(
    ['supplier-search', visibleAddSupplierDialog, supplierSearchKeyword],
    () =>
      searchSupplier(
        {
          statusEqual: 'ACTIVE',
          nameContain: supplierSearchKeyword || undefined
        },
        1,
        20
      ).then((response) => response.data.suppliers),
    {
      refetchOnWindowFocus: false,
      enabled: visibleAddSupplierDialog
    }
  );
  const {
    data: quoteSupplierSearchResponse,
    isFetching: isQuoteSupplierSearchFetching,
    refetch: refetchQuoteSupplierSearch
  } = useQuery(
    [
      'supplier-search-quote',
      visibleSupplierQuoteDialog,
      quoteSupplierSearchKeyword,
      quoteSupplierSearchPage,
      quoteSupplierSearchPageSize
    ],
    () =>
      searchSupplier(
        {
          statusEqual: 'ACTIVE',
          nameContain: quoteSupplierSearchKeyword || undefined
        },
        quoteSupplierSearchPage,
        quoteSupplierSearchPageSize
      ),
    {
      refetchOnWindowFocus: false,
      enabled: visibleSupplierQuoteDialog
    }
  );
  const quoteSupplierSearchResult = quoteSupplierSearchResponse?.data?.suppliers || [];
  const quoteSupplierSearchPagination = quoteSupplierSearchResponse?.data?.pagination;
  const supplierSuggestionFamilyCode =
    typeof rfq?.productFamily === 'string' ? rfq.productFamily : rfq?.productFamily?.code;
  const supplierSuggestionSubtype1Code = rfq?.productSubtype1?.code || rfq?.productUsage || undefined;
  const supplierSuggestionMaterialCode =
    typeof rfq?.material === 'string' ? rfq.material : rfq?.material?.code;
  const {
    data: suggestedQuoteSuppliers = [],
    isFetching: isSuggestedQuoteSuppliersFetching
  } = useQuery(
    [
      'supplier-suggestions-by-product',
      supplierSuggestionFamilyCode,
      supplierSuggestionSubtype1Code,
      supplierSuggestionMaterialCode
    ],
    () =>
      suggestSuppliersByProduct(
        supplierSuggestionFamilyCode as string,
        supplierSuggestionSubtype1Code,
        supplierSuggestionMaterialCode
      ),
    {
      refetchOnWindowFocus: false,
      enabled: Boolean(supplierSuggestionFamilyCode)
    }
  );
  const suggestedQuoteSupplierIds = useMemo(
    () =>
      new Set(
        suggestedQuoteSuppliers
          .map((item) => item.supplierId || item.id)
          .filter((id): id is string => Boolean(id))
      ),
    [suggestedQuoteSuppliers]
  );
  const visiblePageSuggestedSuppliers = showAllPageSuggestedSuppliers
    ? suggestedQuoteSuppliers
    : suggestedQuoteSuppliers.slice(0, 6);
  const quoteSupplierSearchResultWithoutSuggestions = useMemo(
    () =>
      quoteSupplierSearchResult.filter((item) => {
        const supplierId = item.supplierId || item.id;
        return !supplierId || !suggestedQuoteSupplierIds.has(supplierId);
      }),
    [quoteSupplierSearchResult, suggestedQuoteSupplierIds]
  );
  const quoteSupplierOptions = useMemo(() => {
    const supplierMap = new Map<string, Supplier>();

    [
      quoteDialogSupplier,
      quoteDialogQuote?.supplier,
      ...suggestedQuoteSuppliers,
      ...quoteSupplierSearchResult,
      ...quoteDraftDetails
        .map((detail) => detail.supplier)
        .filter((detailSupplier): detailSupplier is Supplier => Boolean(detailSupplier))
    ].forEach((item) => {
      const supplierId = item?.supplierId || item?.id;
      if (item && supplierId && !supplierMap.has(supplierId)) {
        supplierMap.set(supplierId, item);
      }
    });

    return Array.from(supplierMap.values());
  }, [
    quoteDialogQuote?.supplier,
    quoteDialogSupplier,
    quoteDraftDetails,
    quoteSupplierSearchResult,
    suggestedQuoteSuppliers
  ]);
  const { data: leadTimeOptions = [] } = useQuery<LeadTimeConfig[]>(
    ['lead-time-configs'],
    () => getLeadTimeConfigs(),
    {
      refetchOnWindowFocus: false
    }
  );

  const {
    data: supplierQuotes = [],
    isFetching: isSupplierQuotesFetching,
    refetch: refetchSupplierQuotes
  } = useQuery(['rfq-supplier-quotes', params.id], () => getRFQSupplierQuotes(params.id), {
    refetchOnWindowFocus: false,
    enabled: !!params.id
  });

  const {
    data: activityHistory = [],
    isFetching: isActivityHistoryFetching,
    refetch: refetchActivityHistory
  } = useQuery(['rfq-activity-history', params.id], () => getActivityHistory('RFQ', params.id), {
    refetchOnWindowFocus: false,
    enabled: !!params.id
  });

  const { data: detailHistory = [], isFetching: isDetailHistoryFetching } = useQuery(
    ['rfq-detail-history', params.id],
    () => getRFQDetailHistory(params.id),
    {
      refetchOnWindowFocus: false,
      enabled: !!params.id
    }
  );

  const detailHistoryGroups = useMemo(
    () =>
      [...detailHistory]
        .reduce<Array<{ detailSetNo: number; records: RFQDetailHistory[] }>>((groups, record) => {
          const detailSetNo = record.detailSetNo || 0;
          const existingGroup = groups.find((group) => group.detailSetNo === detailSetNo);
          if (existingGroup) {
            existingGroup.records.push(record);
          } else {
            groups.push({ detailSetNo, records: [record] });
          }
          return groups;
        }, [])
        .sort((left, right) => right.detailSetNo - left.detailSetNo),
    [detailHistory]
  );
  const [collapsedDetailHistoryGroupIds, setCollapsedDetailHistoryGroupIds] = useState<
    Record<number, boolean>
  >({});

  const toggleDetailHistoryGroup = (detailSetNo: number) => {
    setCollapsedDetailHistoryGroupIds((prev) => ({
      ...prev,
      [detailSetNo]: !prev[detailSetNo]
    }));
  };

  const refetchPriceInquiryData = async () => {
    await Promise.all([refetchRFQ(), refetchSupplierQuotes(), refetchActivityHistory()]);
  };

  const { data: orderTypeList = [] } = useQuery(
    'rfq-detail-order-type-list',
    () => getSystemConfig('ORDER_TYPE'),
    {
      refetchOnWindowFocus: false
    }
  );

  const { data: currencyOptions = [] } = useQuery(
    'rfq-detail-currency-list',
    () => getSystemConfig(GROUP_CODE.CURRENCY),
    {
      refetchOnWindowFocus: false
    }
  );

  const { data: productFamilyList = [], isFetching: isProductFamilyFetching } = useQuery(
    'rfq-detail-product-family-list',
    () => getProductFamilies(),
    {
      refetchOnWindowFocus: false
    }
  );
  const formik = useFormik<RFQEditableFormValues>({
    initialValues: getInitialValues(rfq),
    enableReinitialize: true,
    validationSchema: Yup.object().shape({
      orderTypeCode: Yup.string().required(t('rfqManagement.validation.orderTypeCode')),
      productFamily: Yup.string().required(t('rfqManagement.validation.productFamily')),
      productUsage: Yup.string().max(255).required(t('rfqManagement.validation.productUsage')),
      systemMechanic: Yup.string().max(255),
      material: Yup.string().trim().max(255).required(t('rfqManagement.validation.material')),
      capacity: Yup.string().max(255).required(t('rfqManagement.validation.capacity')),
      description: Yup.string().required(t('rfqManagement.validation.description'))
    }),
    onSubmit: async (values, actions) => {
      if (!params.id || !rfq) {
        return;
      }

      try {
        await toast.promise(
          updateRFQ(params.id, {
            ...values,
            contactName: rfq.contactName,
            contactPhone: rfq.contactPhone,
            contactChannel: rfq.contactChannel || undefined,
            salesId: rfq.sales?.employeeId || rfq.sales?.salesId || '',
            procurementId: rfq.procurement?.employeeId || rfq.procurement?.salesId || undefined,
            referenceRfqId: rfq.referenceRfqId || rfq.referenceRfq?.id || undefined,
            rfqTypeCode: rfq.rfqType?.code || undefined,
            shippingMethod: rfq.shippingMethod || 'ALL',
            requestedMoqs: rfq.requestedMoqs || [],
            requestSample: rfq.requestSample ?? undefined,
            requestSampleProduction: rfq.requestSampleProduction ?? undefined
          }),
          {
            loading: t('toast.loading'),
            success: t('toast.success'),
            error: t('toast.failed')
          }
        );

        await refetchPriceInquiryData();
        setIsBasicInfoEditing(false);
      } finally {
        actions.setSubmitting(false);
      }
    }
  });

  const orderTypeLabel = useMemo(() => {
    return orderTypeList.find((item: SystemConfig) => item.code === formik.values.orderTypeCode)
      ?.nameTh;
  }, [formik.values.orderTypeCode, orderTypeList]);

  const requestedMoqDisplayValues = useMemo(() => {
    return rfq?.requestedMoqs || [];
  }, [rfq?.requestedMoqs]);

  const selectedProductFamily = useMemo(
    () =>
      productFamilyList.find((item: ProductFamily) => item.code === formik.values.productFamily),
    [formik.values.productFamily, productFamilyList]
  );

  const productUsageOptions = selectedProductFamily?.subtype1List || [];

  const selectedProductUsage = useMemo(
    () =>
      productUsageOptions.find((item: ProductSubtype1) => item.code === formik.values.productUsage),
    [formik.values.productUsage, productUsageOptions]
  );

  const systemMechanicOptions = selectedProductUsage?.subtype2List || [];
  const materialOptions =
    selectedProductFamily?.materialList || selectedProductFamily?.productMaterialList || [];
  const hasMaterialOption = materialOptions.some((item) => item.code === formik.values.material);
  const materialLabel =
    getNamedCodeValueLabel(materialOptions.find((item) => item.code === formik.values.material)) ||
    (formik.values.material === getRFQMaterialValue(rfq?.material)
      ? getNamedCodeValueLabel(rfq?.material)
      : formik.values.material);

  const productFamilyLabel = useMemo(() => {
    return selectedProductFamily ? getProductFamilyDisplayName(selectedProductFamily) : undefined;
  }, [selectedProductFamily]);

  const productUsageLabel = useMemo(() => {
    const selectedProductUsage = productUsageOptions.find(
      (item: ProductSubtype1) => item.code === formik.values.productUsage
    );

    return selectedProductUsage ? getProductSubtype1DisplayName(selectedProductUsage) : undefined;
  }, [formik.values.productUsage, productUsageOptions]);

  const systemMechanicLabel = useMemo(() => {
    const selectedSystemMechanic = systemMechanicOptions.find(
      (item: ProductSubtype2) => item.code === formik.values.systemMechanic
    );

    return selectedSystemMechanic
      ? getProductSubtype2DisplayName(selectedSystemMechanic)
      : undefined;
  }, [formik.values.systemMechanic, systemMechanicOptions]);

  const handleProductFamilyChange = (event: ChangeEvent<HTMLInputElement>) => {
    formik.handleChange(event);
    formik.setFieldValue('productUsage', '');
    formik.setFieldValue('systemMechanic', '');
    formik.setFieldValue('material', '');
  };

  const handleProductUsageChange = (event: ChangeEvent<HTMLInputElement>) => {
    formik.handleChange(event);
    formik.setFieldValue('systemMechanic', '');
  };

  const hasProductUsageOption = useMemo(() => {
    return productUsageOptions.some(
      (productSubtype1: ProductSubtype1) => productSubtype1.code === formik.values.productUsage
    );
  }, [formik.values.productUsage, productUsageOptions]);

  const hasSystemMechanicOption = useMemo(() => {
    return systemMechanicOptions.some(
      (productSubtype2: ProductSubtype2) => productSubtype2.code === formik.values.systemMechanic
    );
  }, [formik.values.systemMechanic, systemMechanicOptions]);

  const detailOptions = useMemo(
    () => getSortedDetailOptions([...(rfq?.details || []), ...draftDetailOptions]),
    [draftDetailOptions, rfq?.details]
  );
  const additionalCosts = useMemo(
    () => getSortedAdditionalCosts(rfq?.additionalCosts),
    [rfq?.additionalCosts]
  );
  const hasSampleCostDetail = useMemo(
    () => (rfq?.details || []).some((detail) => detail.lineType === 'SAMPLE_COST'),
    [rfq?.details]
  );
  const isQuotedStatus = rfq?.status === 'QUOTED';
  const slaDayLeft = useMemo(
    () => getSLADayLeft(rfq?.requestedDate, rfq?.slaDate),
    [rfq?.requestedDate, rfq?.slaDate]
  );
  const slaPresentation = useMemo(
    () => getSLAStatusPresentation(slaDayLeft, rfq?.serviceLevelAgreement?.dayType, rfq?.status),
    [rfq?.serviceLevelAgreement?.dayType, rfq?.status, slaDayLeft]
  );
  const pictureResources = useMemo(() => getRFQPictureResources(rfq), [rfq]);
  const canEditPictures = isAllowUploadAttachment;
  const attachmentResources = useMemo(() => getRFQAttachmentResources(rfq), [rfq]);
  const hasDraftDetailOptions = draftDetailOptions.length > 0;
  const rfqProductFamilyCode = useMemo(
    () => getProductFamilyCode(rfq?.productFamily),
    [rfq?.productFamily]
  );
  const rfqMaterial = useMemo(() => rfq?.material || null, [rfq?.material]);
  const suggestSuppliersByRFQ = useMemo(
    () =>
      suggestSuppliers
        .map((supplier) => ({
          ...supplier,
          capabilities:
            supplier.capabilities?.reduce<SupplierCapability[]>((accumulator, capability) => {
              if (rfqProductFamilyCode && capability.productFamilyCode !== rfqProductFamilyCode) {
                return accumulator;
              }

              if (capability.coversAllMaterials) {
                accumulator.push(capability);
                return accumulator;
              }

              const hasMatchedMaterial =
                capability.materials?.some((material) =>
                  isCapabilityMaterialMatched(material, rfqMaterial)
                ) || false;

              if (hasMatchedMaterial) {
                accumulator.push({
                  ...capability
                });
              }

              return accumulator;
            }, []) || []
        }))
        .filter((supplier) => supplier.capabilities?.length),
    [rfqMaterial, rfqProductFamilyCode, suggestSuppliers]
  );
  const suggestSuppliersDisplay = useMemo(() => {
    const supplierMap = new Map<string, Supplier>();

    [...suggestSuppliersByRFQ, ...manuallyAddedSuggestSuppliers].forEach((supplier) => {
      const supplierId = supplier.supplierId || supplier.id;
      if (supplierId && !supplierMap.has(supplierId)) {
        supplierMap.set(supplierId, supplier);
      }
    });

    return Array.from(supplierMap.values());
  }, [manuallyAddedSuggestSuppliers, suggestSuppliersByRFQ]);
  const suggestedSupplierIds = useMemo(
    () =>
      new Set(
        suggestSuppliersDisplay
          .map((supplier) => supplier.supplierId || supplier.id)
          .filter(Boolean)
      ),
    [suggestSuppliersDisplay]
  );
  const supplierQuotesBySupplierId = useMemo(() => {
    return supplierQuotes.reduce<Record<string, RFQSupplierQuote[]>>((accumulator, quote) => {
      const supplierId = quote.supplier?.supplierId || quote.supplier?.id;
      if (supplierId) {
        accumulator[supplierId] = [...(accumulator[supplierId] || []), quote];
      }
      return accumulator;
    }, {});
  }, [supplierQuotes]);
  const latestSupplierQuoteBySupplierId = useMemo(() => {
    return Object.entries(supplierQuotesBySupplierId).reduce<Record<string, RFQSupplierQuote>>(
      (accumulator, [supplierId, quotes]) => {
        const latestQuote =
          quotes.slice().sort((left, right) => {
            const leftRevision = left.revisionNo || 0;
            const rightRevision = right.revisionNo || 0;
            if (rightRevision !== leftRevision) {
              return rightRevision - leftRevision;
            }

            return dayjs(right.updatedDate).valueOf() - dayjs(left.updatedDate).valueOf();
          })[0] || null;

        if (latestQuote) {
          accumulator[supplierId] = latestQuote;
        }

        return accumulator;
      },
      {}
    );
  }, [supplierQuotesBySupplierId]);
  const supplierQuoteRevisionCountBySupplierId = useMemo(
    () =>
      Object.entries(supplierQuotesBySupplierId).reduce<Record<string, number>>(
        (accumulator, [supplierId, quotes]) => {
          accumulator[supplierId] = quotes.length;
          return accumulator;
        },
        {}
      ),
    [supplierQuotesBySupplierId]
  );
  const respondedSupplierQuotes = useMemo(
    () => supplierQuotes.filter((quote) => quote.details?.length),
    [supplierQuotes]
  );
  const primarySuggestedSupplierQuote = useMemo(
    () =>
      respondedSupplierQuotes.find((quote) => {
        const supplierId = quote.supplier?.supplierId || quote.supplier?.id || '';
        return suggestedSupplierIds.has(supplierId);
      }) || null,
    [respondedSupplierQuotes, suggestedSupplierIds]
  );
  const isInquiryMessageEdited = useMemo(() => {
    if (!generatedInquiryMessage) {
      return false;
    }

    return (
      editableInquiryMessage.thaiMessage !== (generatedInquiryMessage.thaiMessage || '') ||
      editableInquiryMessage.chineseMessage !== (generatedInquiryMessage.chineseMessage || '')
    );
  }, [editableInquiryMessage, generatedInquiryMessage]);

  const handleCloseInquiryDialog = () => {
    setGeneratedInquiryMessage(null);
    setEditableInquiryMessage({
      thaiMessage: '',
      chineseMessage: ''
    });
    setVisibleInquiryUpdateConfirmationDialog(false);
  };

  const handleOpenRequestInformationDialog = (to: RequestInfoTo) => {
    setRequestInformationText('');
    setRequestInformationTo(to);
    setVisibleRequestInformationDialog(true);
  };

  const handleStartEditBasicInfo = () => {
    setIsBasicInfoEditing(true);
    formik.setTouched({}, false);
  };

  const handleOpenUrgentDetailDialog = () => {
    setUrgentRejectReason(rfq?.urgentApproval?.rejectReason || '');
    setVisibleUrgentDetailDialog(true);
  };

  const handleOpenActionMenu = (event: ReactMouseEvent<HTMLElement>) => {
    setActionMenuAnchorEl(event.currentTarget);
  };

  const handleCloseActionMenu = () => {
    setActionMenuAnchorEl(null);
  };

  const handleCloseRequestInformationDialog = () => {
    setRequestInformationText('');
    setRequestInformationTo(RequestInfoTo.ALL);
    setVisibleRequestInformationDialog(false);
  };

  const handleOpenAddNoteDialog = () => {
    handleCloseActionMenu();
    setNoteText('');
    setVisibleAddNoteDialog(true);
  };

  const handleCloseAddNoteDialog = () => {
    setNoteText('');
    setVisibleAddNoteDialog(false);
  };

  const handleOpenViewNoteDialog = () => {
    setVisibleViewNoteDialog(true);
  };

  const handleCloseViewNoteDialog = () => {
    setVisibleViewNoteDialog(false);
  };

  const handleConfirmAcceptWork = async () => {
    if (!params.id) {
      return;
    }

    setVisibleAcceptWorkConfirmationDialog(false);

    await toast.promise(acceptRFQ(params.id), {
      loading: t('toast.loading'),
      success: t('toast.success'),
      error: t('toast.failed')
    });

    await refetchPriceInquiryData();
  };

  const handleApproveUrgent = async () => {
    if (!params.id) {
      return;
    }

    await toast.promise(approveUrgentRFQ(params.id), {
      loading: t('toast.loading'),
      success: t('toast.success'),
      error: t('toast.failed')
    });

    setVisibleUrgentDetailDialog(false);
    await refetchPriceInquiryData();
  };

  const handleRejectUrgent = async () => {
    if (!params.id || !urgentRejectReason.trim()) {
      toast.error('กรุณากรอกเหตุผลที่ไม่อนุมัติ');
      return;
    }

    await toast.promise(
      rejectUrgentRFQ(params.id, {
        reason: urgentRejectReason.trim()
      }),
      {
        loading: t('toast.loading'),
        success: t('toast.success'),
        error: t('toast.failed')
      }
    );

    setVisibleUrgentDetailDialog(false);
    setUrgentRejectReason('');
    await refetchPriceInquiryData();
  };

  const handleConfirmRequestInformation = async () => {
    if (!params.id || !requestInformationText.trim()) {
      return;
    }

    setIsRequestInformationSubmitting(true);
    try {
      await toast.promise(
        requestRFQInformation({
          rfqId: params.id,
          requestInformation: requestInformationText.trim(),
          requestTo: requestInformationTo
        }),
        {
          loading: t('toast.loading'),
          success: t('toast.success'),
          error: t('toast.failed')
        }
      );
      await refetchPriceInquiryData();
      handleCloseRequestInformationDialog();
    } finally {
      setIsRequestInformationSubmitting(false);
    }
  };

  const handleConfirmAddNote = async () => {
    if (!params.id || !noteText.trim()) {
      return;
    }

    setIsAddNoteSubmitting(true);
    try {
      await toast.promise(
        addRFQNote(params.id, {
          note: noteText.trim(),
          noteTo: 'SALES'
        }),
        {
          loading: t('toast.loading'),
          success: t('toast.success'),
          error: t('toast.failed')
        }
      );
      await refetchPriceInquiryData();
      handleCloseAddNoteDialog();
    } finally {
      setIsAddNoteSubmitting(false);
    }
  };

  const handleConfirmUpdateInquiry = async () => {
    if (!params.id || !generatedInquiryMessage?.id) {
      return;
    }

    setVisibleInquiryUpdateConfirmationDialog(false);
    setIsUpdateInquirySubmitting(true);

    try {
      const response = await toast.promise(
        updateRFQInquiry(params.id, generatedInquiryMessage.id, editableInquiryMessage),
        {
          loading: t('toast.loading'),
          success: t('toast.success'),
          error: t('toast.failed')
        }
      );

      if (response) {
        setGeneratedInquiryMessage(response);
        setEditableInquiryMessage({
          thaiMessage: response.thaiMessage || '',
          chineseMessage: response.chineseMessage || ''
        });
      }
      await refetchPriceInquiryData();
    } finally {
      setIsUpdateInquirySubmitting(false);
    }
  };

  const handleOpenDetailEditDialog = (detail: RFQDetailOption) => {
    setSelectedDetailForEdit(detail);
    setDetailEditDraft(createDetailEditDraft(detail));
    setVisibleDetailEditDialog(true);
  };

  const handleCloseDetailEditDialog = () => {
    if (isDetailEditSubmitting) {
      return;
    }

    setVisibleDetailEditDialog(false);
    setVisibleDetailEditConfirmDialog(false);
    setSelectedDetailForEdit(null);
    setDetailEditDraft(null);
  };

  const handleDetailEditDraftChange = (field: keyof DetailEditDraft, value: string) => {
    setDetailEditDraft((previous) =>
      previous
        ? {
          ...previous,
          [field]: value
        }
        : previous
    );
  };

  const handleRequestSaveDetailEdit = () => {
    if (!detailEditDraft) {
      return;
    }

    if (!detailEditDraft.spec.trim()) {
      toast.error('กรุณากรอก spec');
      return;
    }

    if (!selectedDetailForEdit?.tiers?.length) {
      toast.error('ไม่พบ tier ใน option นี้');
      return;
    }
    console.log('selectedDetailForEdit', selectedDetailForEdit)
    setVisibleDetailEditConfirmDialog(true);
  };


  const requestedInformationAlertKey = useMemo(() => {
    if (!rfq?.id || !rfq?.requestInformation) {
      return null;
    }

    return `${rfq.id}:${rfq.updatedDate || ''}:${rfq.requestInformation}`;
  }, [rfq?.id, rfq?.requestInformation, rfq?.updatedDate]);

  useEffect(() => {
    if (
      rfq?.status === 'REQUESTED_INFO' &&
      rfq.requestInformation &&
      requestedInformationAlertKey &&
      requestedInformationAlertKey !== lastShownRequestedInformationKey
    ) {
      setVisibleRequestedInformationDialog(true);
      setLastShownRequestedInformationKey(requestedInformationAlertKey);
    }
  }, [
    rfq?.requestInformation,
    rfq?.status
  ]);

  const handleConfirmSaveDetailEdit = async () => {
    if (!params.id || !selectedDetailForEdit || !detailEditDraft) {
      return;
    }

    try {
      setIsDetailEditSubmitting(true);
      setVisibleDetailEditConfirmDialog(false);

      const payload: UpdateRFQDetailRequest = {
        optionName: detailEditDraft.optionName.trim() || null,
        spec: detailEditDraft.spec.trim(),
        sortOrder: detailEditDraft.sortOrder ? Number(detailEditDraft.sortOrder) : null,
        remark: detailEditDraft.remark.trim() || null,
        internalRemark: detailEditDraft.internalRemark.trim() || null,
        recommend: detailEditDraft.recommend.trim() || null,
        commission: parsePriceInput(detailEditDraft.commission),
        packageDimension: detailEditDraft.packageDimension.trim() || null,
        packageWeight: detailEditDraft.packageWeight.trim() || null,
        packageCapacity: detailEditDraft.packageCapacity.trim() || null
        // tiers: selectedDetailForEdit.tiers.map((tier) => ({
        //   quantity: tier.quantity,
        //   productPrice: tier.productPrice,
        //   commission: tier.commission ?? null,
        //   currency: tier.currency ?? null,
        //   landFreightCost: tier.landFreightCost,
        //   seaFreightCost: tier.seaFreightCost,
        //   isFcl: tier.isFcl ?? null,
        //   landTotalPrice: tier.landTotalPrice,
        //   seaTotalPrice: tier.seaTotalPrice,
        //   supplierQuoteTierId: tier.supplierQuoteTierId ?? null,
        //   sortOrder: tier.sortOrder
        // }))
      };

      await toast.promise(updateRFQDetail(params.id, selectedDetailForEdit.id, payload), {
        loading: t('toast.loading'),
        success: t('toast.success'),
        error: t('toast.failed')
      });

      await refetchPriceInquiryData();
      handleCloseDetailEditDialog();
    } finally {
      setIsDetailEditSubmitting(false);
    }
  };

  const handleOpenTierEditDialog = (detail: RFQDetailOption, tier: RFQDetailTier) => {
    setSelectedTierSplitForEdit(null);
    setSelectedTierForEdit({ detail, tier });
    setTierEditDraft(createTierEditDraft(tier));
    setVisibleTierEditDialog(true);
  };

  const handleOpenTierSplitEditDialog = (
    detail: RFQDetailOption,
    tierSplit: RFQDetailTierSplit
  ) => {
    setSelectedTierForEdit(null);
    setSelectedTierSplitForEdit({ detail, tierSplit });
    setTierEditDraft(createTierSplitEditDraft(tierSplit));
    setVisibleTierEditDialog(true);
  };

  const handleCloseTierEditDialog = () => {
    if (isTierEditSubmitting) {
      return;
    }

    setVisibleTierEditDialog(false);
    setVisibleTierEditConfirmDialog(false);
    setSelectedTierForEdit(null);
    setSelectedTierSplitForEdit(null);
    setTierEditDraft(null);
  };

  const handleTierEditDraftChange = (field: keyof TierEditDraft, value: string | boolean) => {
    setTierEditDraft((previous) => {
      if (!previous) {
        return previous;
      }

      const nextDraft = {
        ...previous,
        [field]: value
      } as TierEditDraft;

      if (field === 'quantity') {
        const quantity = parsePriceInput(String(value));
        nextDraft.quantity = quantity === null ? '' : quantityFormatter.format(quantity);
      }

      if (field === 'productPrice' || field === 'shippingCost') {
        const productPrice = parsePriceInput(
          field === 'productPrice' ? String(value) : nextDraft.productPrice
        );
        const shippingCost = parsePriceInput(
          field === 'shippingCost' ? String(value) : nextDraft.shippingCost
        );
        nextDraft.totalPrice = String((productPrice ?? 0) + (shippingCost ?? 0));
      }

      return nextDraft;
    });
  };

  const handleRequestSaveTierEdit = () => {
    if (!tierEditDraft) {
      return;
    }

    if (!tierEditDraft.quantity.trim()) {
      toast.error('กรุณาระบุ MOQ');
      return;
    }

    if (!tierEditDraft.productPrice.trim()) {
      toast.error('กรุณาระบุราคาสินค้า');
      return;
    }

    if (selectedTierSplitForEdit && !tierEditDraft.sellPrice.trim()) {
      toast.error('กรุณาระบุราคาขาย');
      return;
    }

    setVisibleTierEditConfirmDialog(true);
  };

  const handleConfirmSaveTierEdit = async () => {
    if (!params.id || (!selectedTierForEdit && !selectedTierSplitForEdit) || !tierEditDraft) {
      return;
    }

    const quantity = parsePriceInput(tierEditDraft.quantity);
    const productPrice = parsePriceInput(tierEditDraft.productPrice);
    const sellPrice = parsePriceInput(tierEditDraft.sellPrice);
    const shippingMethod = tierEditDraft.shippingMethod || 'LAND';
    const shippingCost = parsePriceInput(tierEditDraft.shippingCost);
    const totalPrice = parsePriceInput(tierEditDraft.totalPrice);
    const seaShipping = shippingMethod.startsWith('SEA');

    if (
      quantity === null ||
      productPrice === null ||
      (selectedTierSplitForEdit && sellPrice === null)
    ) {
      toast.error('กรุณากรอกข้อมูล tier ให้ครบ');
      return;
    }

    try {
      setIsTierEditSubmitting(true);
      setVisibleTierEditConfirmDialog(false);

      const updatePromise = selectedTierSplitForEdit
        ? updateRFQDetailTierSplit(
          params.id,
          selectedTierSplitForEdit.detail.id,
          selectedTierSplitForEdit.tierSplit.id,
          {
            quantity,
            productPrice,
            sellPrice: sellPrice!,
            commission: parsePriceInput(tierEditDraft.commission),
            currency: tierEditDraft.currency || null,
            shippingMethod,
            shippingCost,
            isFcl: selectedTierSplitForEdit.tierSplit.isFcl ?? null,
            isShareFCL: selectedTierSplitForEdit.tierSplit.isShareFCL ?? null,
            containerSize: selectedTierSplitForEdit.tierSplit.containerSize ?? null,
            // A tier split can be created without a supplier on the detail.
            // Keep the supplier from the split/detail when available, and use
            // the supplier quote as the last fallback so the confirmed price
            // can be used to create a Sales Order later.
            supplierId:
              selectedTierSplitForEdit.tierSplit.supplier?.supplierId ||
              selectedTierSplitForEdit.tierSplit.supplier?.id ||
              selectedTierSplitForEdit.detail.supplier?.supplierId ||
              selectedTierSplitForEdit.detail.supplier?.id ||
              finalPriceQuote.supplier?.supplierId ||
              finalPriceQuote.supplier?.id ||
              null
          } as UpdateRFQDetailTierSplitRequest
        )
        : updateRFQDetailTier(
          params.id,
          selectedTierForEdit!.detail.id,
          selectedTierForEdit!.tier.id,
          {
            quantity,
            productPrice,
            commission: parsePriceInput(tierEditDraft.commission),
            currency: tierEditDraft.currency || null,
            shippingMethod,
            landFreightCost: seaShipping ? null : shippingCost,
            seaFreightCost: seaShipping ? shippingCost : null,
            isFcl: tierEditDraft.isFcl,
            landTotalPrice: seaShipping ? null : totalPrice,
            seaTotalPrice: seaShipping ? totalPrice : null,
            supplierQuoteTierId: parsePriceInput(tierEditDraft.supplierQuoteTierId) ?? null,
            sortOrder: parsePriceInput(tierEditDraft.sortOrder),
            supplierId: null
          } as UpdateRFQDetailTierRequest
        );

      await toast.promise(updatePromise, {
        loading: t('toast.loading'),
        success: t('toast.success'),
        error: t('toast.failed')
      });

      await refetchPriceInquiryData();
      setVisibleTierEditDialog(false);
      setSelectedTierForEdit(null);
      setSelectedTierSplitForEdit(null);
      setTierEditDraft(null);
    } finally {
      setIsTierEditSubmitting(false);
    }
  };

  const initializeSupplierQuoteDialog = (
    supplier: Supplier,
    existingQuote?: RFQSupplierQuote | null
  ) => {
    setQuoteDialogSupplier(supplier);
    setQuoteDialogQuote(existingQuote || null);
    setQuoteDraftSampleRefund(existingQuote?.sampleRefund || '');
    setQuoteDraftDetails(
      existingQuote?.details?.length
        ? existingQuote.details
          .filter((detail) => detail.lineType !== 'ADDITIONAL_COST')
          .map((detail) =>
            createSupplierQuoteDetailFromQuote(detail, supplier)
          )
        : [createDraftQuoteDetail(1, supplier)]
    );
    setQuoteDraftPackages(
      mapSupplierQuotePackages(existingQuote?.packages, existingQuote?.details)
    );
    setQuoteDraftAdditionalCosts(
      existingQuote?.additionalCosts?.length
        ? mapSupplierQuoteAdditionalCosts(existingQuote)
        : [createDraftAdditionalCost()]
    );
    setQuoteDraftLeadTimes(
      existingQuote?.leadTimes?.length
        ? existingQuote.leadTimes.map(createSupplierQuoteLeadTimeFromQuote)
        : [createDraftLeadTime(1)]
    );
    setQuoteDraftErrors({});
    setQuoteDraftLeadTimeErrors({});
    setQuoteDraftPackageError(null);
  };

  const initializeNewSupplierQuoteDialog = (
    supplier: Supplier,
    templateQuote?: RFQSupplierQuote | null
  ) => {
    setQuoteDialogSupplier(supplier);
    setQuoteDialogQuote(null);
    setQuoteDraftSampleRefund('');
    setProcurementRemark('');
    setQuoteDraftDetails(
      templateQuote?.details?.length
        ? templateQuote.details
          .filter((detail) => detail.lineType !== 'ADDITIONAL_COST')
          .map((detail) =>
            createSupplierQuoteDetailFromQuote(detail, supplier)
          )
        : [createDraftQuoteDetail(1, supplier)]
    );
    setQuoteDraftPackages(
      mapSupplierQuotePackages(templateQuote?.packages, templateQuote?.details)
    );
    setQuoteDraftAdditionalCosts(
      templateQuote?.additionalCosts?.length
        ? mapSupplierQuoteAdditionalCosts(templateQuote)
        : [createDraftAdditionalCost()]
    );
    setQuoteDraftLeadTimes(
      templateQuote?.leadTimes?.length
        ? templateQuote.leadTimes.map(createSupplierQuoteLeadTimeFromQuote)
        : [createDraftLeadTime(1)]
    );
    setQuoteDraftErrors({});
    setQuoteDraftLeadTimeErrors({});
    setQuoteDraftPackageError(null);
  };

  const handleOpenSupplierQuoteDialog = () => {
    setVisibleSupplierQuoteDialog(true);
    setQuoteDialogSupplier(null);
    setQuoteDialogQuote(null);
    setProcurementRemark('');
    setQuoteDraftDetails([]);
    setQuoteDraftPackages([]);
    setQuoteDraftAdditionalCosts([]);
    setQuoteDraftLeadTimes([]);
    setQuoteDraftErrors({});
    setQuoteDraftLeadTimeErrors({});
    setQuoteDraftPackageError(null);
    setQuoteSupplierSearchInput('');
    setQuoteSupplierSearchKeyword('');
    setQuoteSupplierSearchPage(1);
    setQuoteSupplierSearchPageSize(10);
  };

  const handleOpenSupplierQuoteEditDialog = (quote: RFQSupplierQuote) => {
    if (!quote.supplier) {
      return;
    }

    initializeSupplierQuoteDialog(quote.supplier, quote);
    setVisibleSupplierQuoteDialog(false);
    setInlineEditingSupplierQuoteId(quote.id);
    setQuoteSupplierSearchInput('');
    setQuoteSupplierSearchKeyword('');
  };

  const handleCreateSupplierQuoteRevision = (quote: RFQSupplierQuote) => {
    if (!quote.supplier) {
      return;
    }

    initializeNewSupplierQuoteDialog(quote.supplier, quote);
    setVisibleSupplierQuoteDialog(true);
    setInlineEditingSupplierQuoteId(null);
    setQuoteSupplierSearchInput('');
    setQuoteSupplierSearchKeyword('');
  };

  const handleCloseSupplierQuoteDialog = () => {
    setQuoteDialogSupplier(null);
    setQuoteDialogQuote(null);
    setProcurementRemark('');
    setQuoteDraftDetails([]);
    setQuoteDraftPackages([]);
    setQuoteDraftAdditionalCosts([]);
    setQuoteDraftLeadTimes([]);
    setQuoteDraftErrors({});
    setQuoteDraftLeadTimeErrors({});
    setQuoteDraftPackageError(null);
    setVisibleSupplierQuoteDialog(false);
    setInlineEditingSupplierQuoteId(null);
    setVisibleSupplierQuoteSaveConfirmationDialog(false);
    setSelectedSupplierQuoteDetailToDelete(null);
    setQuoteSupplierSearchInput('');
    setQuoteSupplierSearchKeyword('');
    setQuoteSupplierSearchPage(1);
    setQuoteSupplierSearchPageSize(10);
    setVisibleExtractSupplierQuoteDialog(false);
    setExtractSupplierQuoteMessage('');
  };

  const handleCreateSupplierFromDialog = (supplier: Supplier) => {
    setVisibleNewSupplierDialog(false);
    setQuoteSupplierSearchInput('');
    setQuoteSupplierSearchKeyword('');
    setQuoteSupplierSearchPage(1);
    setQuoteSupplierSearchPageSize(10);
    handleSelectQuoteSupplier(supplier);
  };

  const handleOpenExtractSupplierQuoteDialog = () => {
    if (!quoteDialogSupplier) {
      toast.error('กรุณาเลือก supplier ก่อน');
      return;
    }

    setVisibleExtractSupplierQuoteDialog(true);
  };

  const handleCloseExtractSupplierQuoteDialog = () => {
    if (isExtractSupplierQuoteSubmitting) {
      return;
    }

    setVisibleExtractSupplierQuoteDialog(false);
    setExtractSupplierQuoteMessage('');
  };

  const handleExtractSupplierQuote = async () => {
    if (!params.id || !quoteDialogSupplier) {
      return;
    }

    if (!extractSupplierQuoteMessage.trim()) {
      toast.error('กรุณาวางข้อความจาก supplier');
      return;
    }

    const payload: ExtractRFQSupplierQuoteRequest = {
      supplierId: quoteDialogSupplier.supplierId || quoteDialogSupplier.id,
      inquiryId: quoteDialogQuote?.inquiryId || null,
      defaultCurrency: 'CNY',
      supplierMessage: extractSupplierQuoteMessage.trim()
    };

    try {
      setIsExtractSupplierQuoteSubmitting(true);
      const extractedQuote = await toast.promise(extractRFQSupplierQuote(params.id, payload), {
        loading: t('toast.loading'),
        success: t('toast.success'),
        error: t('toast.failed')
      });

      const nextDetails = (extractedQuote.details || []).map((detail, index) =>
        createDraftQuoteDetailFromExtractedPayload(detail, index, quoteDialogSupplier)
      );
      const nextPackages = extractedQuote.packages?.length
        ? extractedQuote.packages.map(createDraftPackageFromExtractedPayload)
        : mapSupplierQuotePackages(undefined, extractedQuote.details);
      const nextAdditionalCosts = (extractedQuote.additionalCosts || []).map(
        (additionalCost, index) =>
          createDraftAdditionalCostFromExtractedPayload(additionalCost, index)
      );
      const nextLeadTimes = (extractedQuote.leadTimes || []).map((leadTime, index) =>
        createDraftLeadTimeFromExtractedPayload(leadTime, index)
      );

      setQuoteDraftDetails(
        nextDetails.length ? nextDetails : [createDraftQuoteDetail(1, quoteDialogSupplier)]
      );
      setQuoteDraftPackages(nextPackages.length ? nextPackages : [createDraftPackage(1)]);
      setQuoteDraftAdditionalCosts(
        nextAdditionalCosts.length ? nextAdditionalCosts : [createDraftAdditionalCost()]
      );
      setQuoteDraftLeadTimes(nextLeadTimes.length ? nextLeadTimes : [createDraftLeadTime(1)]);
      setQuoteDraftSampleRefund(extractedQuote.sampleRefund || '');
      setQuoteDraftErrors({});
      setQuoteDraftLeadTimeErrors({});
      setQuoteDraftPackageError(null);
      setVisibleExtractSupplierQuoteDialog(false);
      setExtractSupplierQuoteMessage('');
    } finally {
      setIsExtractSupplierQuoteSubmitting(false);
    }
  };

  const handleCancelInlineSupplierQuoteEdit = () => {
    setInlineEditingSupplierQuoteId(null);
    setQuoteDialogSupplier(null);
    setQuoteDialogQuote(null);
    setQuoteDraftDetails([]);
    setQuoteDraftPackages([]);
    setQuoteDraftAdditionalCosts([]);
    setQuoteDraftLeadTimes([]);
    setQuoteDraftErrors({});
    setQuoteDraftLeadTimeErrors({});
    setQuoteDraftPackageError(null);
    setSelectedSupplierQuoteDetailToDelete(null);
    setVisibleSupplierQuoteSaveConfirmationDialog(false);
  };

  const handleOpenAddSupplierDialog = () => {
    setSupplierSearchInput('');
    setSupplierSearchKeyword('');
    setVisibleAddSupplierDialog(true);
  };

  const handleCloseAddSupplierDialog = () => {
    setVisibleAddSupplierDialog(false);
    setSupplierSearchInput('');
    setSupplierSearchKeyword('');
  };

  const handleOpenFinalPriceDialog = (quote: RFQSupplierQuote) => {
    setFinalPriceQuote(quote);
    setFinalPriceProcurementRemark('');
    const rfqAdditionalCosts = rfq?.additionalCosts || [];
    const sourceAdditionalCosts = quote.additionalCosts?.length
      ? quote.additionalCosts
      : rfqAdditionalCosts;
    const additionalCosts: RFQAdditionalCost[] = sourceAdditionalCosts.map((additionalCost, index) => {
      const matchedRfqAdditionalCost = rfqAdditionalCosts.find(
        (rfqAdditionalCost) =>
          rfqAdditionalCost.description.trim().toLowerCase() ===
          (additionalCost.description || '').trim().toLowerCase()
      );
      return {
        id: matchedRfqAdditionalCost?.id || -(Date.now() + index + 1),
        costType: matchedRfqAdditionalCost?.costType || null,
        description: additionalCost.description || '',
        unit: additionalCost.unit || null,
        value: additionalCost.value || null,
        sortOrder: additionalCost.sortOrder || index + 1,
        createdDate: matchedRfqAdditionalCost?.createdDate || '',
        updatedDate: matchedRfqAdditionalCost?.updatedDate || ''
      };
    });
    setFinalPriceDraft(createFinalPriceDraftFromQuote(quote, additionalCosts));
    setFinalPriceErrors({});
  };

  const handleOpenFinalPriceDialogFromButton = () => {
    const quote = primarySuggestedSupplierQuote || respondedSupplierQuotes[0] || supplierQuotes[0];

    if (!quote) {
      toast.error('ไม่พบข้อมูล Supplier Quote สำหรับสร้าง Final ราคา');
      return;
    }

    handleOpenFinalPriceDialog(quote);
  };

  const handleAcceptWorkFromMenu = () => {
    handleCloseActionMenu();
    setVisibleAcceptWorkConfirmationDialog(true);
  };

  const handleFinalPriceFromMenu = () => {
    handleCloseActionMenu();
    handleOpenFinalPriceDialogFromButton();
  };

  const handleRequestInformationFromMenu = (to: RequestInfoTo) => {
    handleCloseActionMenu();
    handleOpenRequestInformationDialog(to);
  };

  const handleSupplierQuoteFromMenu = () => {
    handleCloseActionMenu();
    handleOpenSupplierQuoteDialog();
  };

  const handleGenerateInquiryFromMenu = async () => {
    handleCloseActionMenu();

    if (!params.id) {
      return;
    }

    try {
      setIsGenerateInquirySubmitting(true);
      const response = await toast.promise(generateRFQInquiry(params.id), {
        loading: t('toast.loading'),
        success: t('toast.success'),
        error: t('toast.failed')
      });

      setGeneratedInquiryMessage(response || null);
      setEditableInquiryMessage({
        thaiMessage: response?.thaiMessage || '',
        chineseMessage: response?.chineseMessage || ''
      });
      await refetchPriceInquiryData();
    } finally {
      setIsGenerateInquirySubmitting(false);
    }
  };

  const handleClearBasicInfoFromMenu = () => {
    handleCloseActionMenu();
    handleCancelEdit();
  };

  const handleSaveBasicInfoFromMenu = () => {
    handleCloseActionMenu();
    setVisibleConfirmationDialog(true);
  };

  const handleCloseFinalPriceDialog = () => {
    setFinalPriceQuote(null);
    setFinalPriceProcurementRemark('');
    setVisibleFinalPriceConfirmationDialog(false);
    setVisibleFinalExtractDialog(false);
    setFinalExtractMessage('');
    setSelectedFinalPriceDetailToDelete(null);
    setFinalPriceDraft({
      details: [],
      packages: [],
      additionalCosts: [],
      internalRemark: '',
      recommend: ''
    });
    setFinalPriceErrors({});
  };

  const handleFinalPriceRemarkChange = (value: string) => {
    setFinalPriceDraft((prev) => ({ ...prev, internalRemark: value }));
  };

  const handleFinalPriceRecommendChange = (value: string) => {
    setFinalPriceDraft((prev) => ({ ...prev, recommend: value }));
  };

  const handleGenerateFinalInquiryMessage = async () => {
    if (!params.id) {
      return;
    }

    try {
      setIsGenerateFinalInquirySubmitting(true);
      const response = await toast.promise(generateFinalRFQInquiry(params.id), {
        loading: t('toast.loading'),
        success: t('toast.success'),
        error: t('toast.failed')
      });

      setGeneratedFinalInquiryMessage(response || '');
    } finally {
      setIsGenerateFinalInquirySubmitting(false);
    }
  };

  const handleOpenFinalExtractDialog = () => {
    setFinalExtractMessage('');
    setVisibleFinalExtractDialog(true);
  };

  const handleCloseFinalExtractDialog = () => {
    if (isFinalExtractSubmitting) {
      return;
    }

    setVisibleFinalExtractDialog(false);
    setFinalExtractMessage('');
  };

  const handleFinalExtractSupplierQuote = async () => {
    if (!params.id || !finalPriceQuote) {
      return;
    }

    if (!finalExtractMessage.trim()) {
      toast.error('กรุณาวางข้อความก่อนแปลง');
      return;
    }

    const payload: ExtractRFQSupplierQuoteRequest = {
      supplierId: finalPriceQuote.supplier?.supplierId || finalPriceQuote.supplier?.id || '',
      inquiryId: finalPriceQuote.inquiryId || null,
      defaultCurrency:
        finalPriceQuote.details?.[0]?.tiers?.[0]?.productPriceCurrency ||
        finalPriceQuote.details?.[0]?.tiers?.[0]?.currency ||
        'CNY',
      supplierMessage: finalExtractMessage.trim()
    };

    try {
      setIsFinalExtractSubmitting(true);
      const extractedQuote = await toast.promise(finalExtractRFQSupplierQuote(params.id, payload), {
        loading: t('toast.loading'),
        success: t('toast.success'),
        error: t('toast.failed')
      });

      setFinalPriceDraft((prev) => mergeFinalPriceDraftFromExtractedPayload(prev, extractedQuote));
      setVisibleFinalExtractDialog(false);
      setFinalExtractMessage('');
    } finally {
      setIsFinalExtractSubmitting(false);
    }
  };

  const handleFinalPriceCommissionChange = (detailId: number, tierId: number, value: string) => {
    setFinalPriceDraft((prev) => ({
      ...prev,
      details: prev.details.map((detail) =>
        detail.id === detailId
          ? {
            ...detail,
            tiers: detail.tiers.map((tier) =>
              tier.id === tierId ? { ...tier, commission: value } : tier
            )
          }
          : detail
      )
    }));
    setFinalPriceErrors((prev) => ({
      ...prev,
      details: {
        ...prev.details,
        [tierId]: {
          ...prev.details?.[tierId],
          commission: undefined
        }
      }
    }));
  };

  const handleFinalPriceTierChange = (
    detailId: number,
    tierId: number,
    field:
      | 'quantity'
      | 'productPrice'
      | 'sellPrice'
      | 'containerSize'
      | 'landFreightQty'
      | 'seaFreightQty'
      | 'landTotalPrice'
      | 'seaTotalPrice'
      | 'currency',
    value: string
  ) => {
    setFinalPriceDraft((prev) => ({
      ...prev,
      details: prev.details.map((detail) =>
        detail.id === detailId
          ? {
            ...detail,
            tiers: detail.tiers.map((tier) =>
              tier.id === tierId
                ? {
                  ...tier,
                  [field]:
                    field === 'quantity'
                      ? Number.isNaN(Number(value))
                        ? 0
                        : Number(value)
                      : value
                }
                : tier
            )
          }
          : detail
      )
    }));
    setFinalPriceErrors((prev) => ({
      ...prev,
      details: {
        ...prev.details,
        [tierId]: {
          ...prev.details?.[tierId],
          [field]: undefined,
          ...(field === 'quantity' || field === 'landFreightQty' || field === 'seaFreightQty'
            ? {
              quantity: undefined,
              landFreightQty: undefined,
              seaFreightQty: undefined
            }
            : {}),
          ...(field === 'containerSize'
            ? {
              containerSize: undefined
            }
            : {})
        }
      }
    }));
  };

  const handleDeleteFinalPriceTier = (detailId: number, tierId: number) => {
    setFinalPriceDraft((prev) => ({
      ...prev,
      details: prev.details.map((detail) =>
        detail.id === detailId
          ? {
            ...detail,
            tiers: detail.tiers
              .filter((tier) => tier.id !== tierId)
              .map((tier, index) => ({
                ...tier,
                sortOrder: index + 1
              }))
          }
          : detail
      )
    }));
    setFinalPriceErrors((prev) => {
      const nextDetails = { ...(prev.details || {}) };
      delete nextDetails[tierId];

      return {
        ...prev,
        details: nextDetails
      };
    });
  };

  const handleFinalPriceTierCurrencyChange = (detailId: number, tierId: number, value: string) => {
    handleFinalPriceTierChange(detailId, tierId, 'currency', value);
  };

  const handleFinalPriceTierFclChange = (detailId: number, tierId: number, checked: boolean) => {
    setFinalPriceDraft((prev) => ({
      ...prev,
      details: prev.details.map((detail) =>
        detail.id === detailId
          ? {
            ...detail,
            tiers: detail.tiers.map((tier) =>
              tier.id === tierId
                ? {
                  ...tier,
                  isFcl: checked,
                  isShareFCL: checked ? tier.isShareFCL : false,
                  containerSize: checked ? tier.containerSize : ''
                }
                : tier
            )
          }
          : detail
      )
    }));
    if (!checked) {
      setFinalPriceErrors((prev) => ({
        ...prev,
        details: {
          ...prev.details,
          [tierId]: {
            ...prev.details?.[tierId],
            containerSize: undefined
          }
        }
      }));
    }
  };

  const handleFinalPriceTierShareFclChange = (
    detailId: number,
    tierId: number,
    checked: boolean
  ) => {
    setFinalPriceDraft((prev) => ({
      ...prev,
      details: prev.details.map((detail) =>
        detail.id === detailId
          ? {
            ...detail,
            tiers: detail.tiers.map((tier) =>
              tier.id === tierId
                ? {
                  ...tier,
                  isShareFCL: checked,
                  isFcl: checked ? true : tier.isFcl,
                  containerSize: checked || tier.isFcl ? tier.containerSize : ''
                }
                : tier
            )
          }
          : detail
      )
    }));
  };

  const handleDuplicateFinalPriceDetail = (detailId: number) => {
    setFinalPriceDraft((prev) => {
      const sourceDetail = prev.details.find((detail) => detail.id === detailId);
      if (!sourceDetail) {
        return prev;
      }

      const nextDetailIndex = prev.details.length + 1;
      const copiedDetail: FinalPriceDraftDetail = {
        ...sourceDetail,
        id: -(Date.now() + nextDetailIndex),
        optionName: sourceDetail.optionName || `Option ${nextDetailIndex}`,
        isSpecial: false,
        sortOrder: nextDetailIndex,
        tiers: sourceDetail.tiers.map((tier, tierIndex) => ({
          ...tier,
          id: -(Date.now() + nextDetailIndex * 100 + tierIndex + 1),
          sortOrder: tierIndex + 1
        }))
      };

      return {
        ...prev,
        details: [...prev.details, copiedDetail].map((detail, index) => ({
          ...detail,
          sortOrder: index + 1,
          tiers: detail.tiers.map((tier, tierIndex) => ({
            ...tier,
            sortOrder: tierIndex + 1
          }))
        }))
      };
    });
  };

  const handleDuplicateSpecialFinalPriceDetail = (detailId: number) => {
    setFinalPriceDraft((prev) => {
      const sourceDetail = prev.details.find((detail) => detail.id === detailId);
      if (!sourceDetail) {
        return prev;
      }

      const nextDetailIndex = prev.details.length + 1;
      const specialSuffix = ' พิเศษ';
      const baseOptionName = sourceDetail.optionName?.trim() || `Option ${nextDetailIndex}`;
      const copiedDetail: FinalPriceDraftDetail = {
        id: -(Date.now() + nextDetailIndex),
        optionName: baseOptionName.endsWith(specialSuffix)
          ? baseOptionName
          : `${baseOptionName}${specialSuffix}`,
        isSpecial: true,
        spec: '',
        sortOrder: nextDetailIndex,
        tiers: [createFinalPriceDraftTier(1)]
      };

      return {
        ...prev,
        details: [...prev.details, copiedDetail].map((detail, index) => ({
          ...detail,
          sortOrder: index + 1,
          tiers: detail.tiers.map((tier, tierIndex) => ({
            ...tier,
            sortOrder: tierIndex + 1
          }))
        }))
      };
    });
  };

  const handleFinalPriceDetailChange = (
    detailId: number,
    field: 'optionName' | 'plan' | 'spec',
    value: string
  ) => {
    setFinalPriceDraft((prev) => ({
      ...prev,
      details: prev.details.map((detail) =>
        detail.id === detailId
          ? {
            ...detail,
            [field]: value
          }
          : detail
      )
    }));
  };

  const handleRequestDeleteFinalPriceDetail = (detailId: number) => {
    const targetDetail = finalPriceDraft.details.find((detail) => detail.id === detailId);
    if (!targetDetail || finalPriceDraft.details.length <= 1) {
      return;
    }

    setSelectedFinalPriceDetailToDelete({
      id: detailId,
      optionName: targetDetail.optionName
    });
  };

  const handleConfirmDeleteFinalPriceDetail = () => {
    if (!selectedFinalPriceDetailToDelete) {
      return;
    }

    const detailId = selectedFinalPriceDetailToDelete.id;
    const detailToDelete = finalPriceDraft.details.find((detail) => detail.id === detailId);

    setFinalPriceDraft((prev) => {
      const nextDetails = prev.details
        .filter((detail) => detail.id !== detailId)
        .map((detail, index) => ({
          ...detail,
          sortOrder: index + 1,
          tiers: detail.tiers.map((tier, tierIndex) => ({
            ...tier,
            sortOrder: tierIndex + 1
          }))
        }));

      return nextDetails.length ? { ...prev, details: nextDetails } : prev;
    });

    setFinalPriceErrors((prev) => {
      const nextErrors = {
        ...prev,
        details: { ...(prev.details || {}) }
      };

      detailToDelete?.tiers.forEach((tier) => {
        delete nextErrors.details?.[tier.id];
      });

      if (nextErrors.details && Object.keys(nextErrors.details).length === 0) {
        delete nextErrors.details;
      }

      return nextErrors;
    });

    setSelectedFinalPriceDetailToDelete(null);
  };

  const handleAddFinalPriceAdditionalCost = () => {
    setFinalPriceDraft((prev) => ({
      ...prev,
      additionalCosts: [...prev.additionalCosts, createDraftAdditionalCost()]
    }));
  };

  const handleFinalPriceAdditionalCostChange = (
    additionalCostId: number,
    field: 'description' | 'value' | 'unit' | 'lineType' | 'sampleRefundPolicy' | 'sampleRefundPercent' | 'sampleRefundMinOrderQty' | 'sampleRefundNote',
    value: string
  ) => {
    setFinalPriceDraft((prev) => ({
      ...prev,
      additionalCosts: prev.additionalCosts.map((additionalCost) =>
        additionalCost.id === additionalCostId
          ? { ...additionalCost, [field]: value }
          : additionalCost
      )
    }));
  };

  const handleDeleteFinalPriceAdditionalCost = (additionalCostId: number) => {
    setFinalPriceDraft((prev) => ({
      ...prev,
      additionalCosts: prev.additionalCosts.filter(
        (additionalCost) => additionalCost.id !== additionalCostId
      )
    }));
  };

  const handleRequestSaveFinalPrice = () => {
    if (!params.id || !finalPriceQuote) {
      return;
    }

    const tierErrors: Record<number, DraftDetailTierError> = {};

    finalPriceDraft.details.forEach((detail) => {
      const isSpecialDetail = Boolean(detail.isSpecial);
      detail.tiers.forEach((tier) => {
        const productPrice = parsePriceInput(tier.productPrice);
        const sellPrice = parsePriceInput(tier.sellPrice);
        const commission = parsePriceInput(tier.commission);
        const landTotalPrice = parsePriceInput(tier.landTotalPrice);
        const seaTotalPrice = parsePriceInput(tier.seaTotalPrice);
        const landFreightQty = parsePriceInput(tier.landFreightQty);
        const seaFreightQty = parsePriceInput(tier.seaFreightQty);
        const sourceTier = finalPriceQuote.details
          .find((quoteDetail) => quoteDetail.id === detail.id)
          ?.tiers.find((quoteTier) => quoteTier.id === (tier.sourceSupplierQuoteTierId ?? tier.id));
        const shippingCost = sourceTier?.shippingCost || 0;
        const shippingPerUnit = tier.quantity > 0 ? shippingCost / tier.quantity : 0;
        const nextTierError: DraftDetailTierError = {};

        if (productPrice === null || productPrice <= 0) {
          nextTierError.productPrice = 'กรุณาระบุราคาสินค้า(บาท)มากกว่า 0';
        }

        if (isSpecialDetail && (sellPrice === null || sellPrice <= 0)) {
          nextTierError.sellPrice = 'กรุณาระบุราคาขายมากกว่า 0';
        }

        if (isSpecialDetail && (!Number.isFinite(tier.quantity) || tier.quantity <= 0)) {
          nextTierError.quantity = 'กรุณาระบุ MOQ มากกว่า 0';
        }

        if (!tier.commission.trim()) {
          nextTierError.commission = 'กรุณาระบุค่าคอมมิชชั่น';
        } else if (commission === null || commission < 0 || commission > 100) {
          nextTierError.commission = 'ค่าคอมมิชชั่นต้องเป็นตัวเลขตั้งแต่ 0 ถึง 100';
        }

        if (isSpecialDetail) {
          if (!Number.isFinite(landFreightQty) || landFreightQty < 0) {
            nextTierError.landFreightQty = 'กรุณาระบุจำนวนแบ่งส่งทางรถให้ถูกต้อง';
          }

          if (!Number.isFinite(seaFreightQty) || seaFreightQty < 0) {
            nextTierError.seaFreightQty = 'กรุณาระบุจำนวนแบ่งส่งทางเรือให้ถูกต้อง';
          }

          if (
            Number.isFinite(landFreightQty) &&
            Number.isFinite(seaFreightQty) &&
            Number.isFinite(tier.quantity) &&
            landFreightQty + seaFreightQty !== tier.quantity
          ) {
            const message = 'ผลรวม แบ่งส่งทางรถ + แบ่งส่งทางเรือ ต้องเท่ากับ MOQ';
            nextTierError.landFreightQty = message;
            nextTierError.seaFreightQty = message;
            nextTierError.quantity = message;
          }
        }

        if ((tier.isFcl || tier.isShareFCL) && !tier.containerSize.trim()) {
          nextTierError.containerSize = 'กรุณาระบุขนาดตู้';
        }
        // if (landTotalPrice === null || landTotalPrice < minimumTotalPrice) {
        //   nextTierError.landTotalPrice = 'กรุณาระบุรวมส่งทางรถให้ไม่น้อยกว่าราคาสินค้ารวมค่าขนส่ง';
        // }
        // if (seaTotalPrice === null || seaTotalPrice < minimumTotalPrice) {
        //   nextTierError.seaTotalPrice = 'กรุณาระบุรวมส่งทางเรือให้ไม่น้อยกว่าราคาสินค้ารวมค่าขนส่ง';
        // }

        if (Object.keys(nextTierError).length) {
          tierErrors[tier.id] = nextTierError;
        }
      });
    });

    setFinalPriceErrors({ details: tierErrors });
    if (Object.keys(tierErrors).length) {
      return;
    }

    setVisibleFinalPriceConfirmationDialog(true);
  };

  const handleConfirmSaveFinalPrice = async () => {
    if (!params.id || !finalPriceQuote) {
      return;
    }

    try {
      setIsFinalPriceSubmitting(true);
      setVisibleFinalPriceConfirmationDialog(false);
      const supplierId = finalPriceQuote.supplier?.supplierId || finalPriceQuote.supplier?.id;
      console.log('FinalPriceDraft: ', finalPriceDraft);
      const detailPayload: CreateRFQDetailRequest[] = finalPriceDraft.details.map(
        (detail, detailIndex) => ({
          lineType: detail.lineType || 'PRODUCT',
          sampleRefundPolicy: detail.sampleRefundPolicy || null,
          sampleRefundPercent: detail.sampleRefundPercent ?? null,
          sampleRefundMinOrderQty: detail.sampleRefundMinOrderQty ?? null,
          sampleRefundNote: detail.sampleRefundNote || null,
          optionName: detail.optionName,
          spec: detail.spec,
          sortOrder: detailIndex + 1,
          remark: detail.remark?.trim() || null,
          internalRemark: finalPriceDraft.internalRemark.trim() || null,
          commission: null,
          recommend: finalPriceDraft.recommend.trim() || null,
          supplierId,
          tiers: detail.isSpecial
            ? []
            : detail.tiers.map((tier, tierIndex) => {
              const productPrice = parsePriceInput(tier.productPrice) || 0;
              const commission = parsePriceInput(tier.commission);
              const landTotalPrice = parsePriceInput(tier.landTotalPrice) || 0;
              const seaTotalPrice = parsePriceInput(tier.seaTotalPrice) || 0;
              const sourceTier = finalPriceQuote.details
                .find((quoteDetail) => quoteDetail.id === detail.id)
                ?.tiers.find((quoteTier) => quoteTier.id === (tier.sourceSupplierQuoteTierId ?? tier.id));
              const shippingCost = sourceTier?.shippingCost || 0;
              const shippingPerUnit = tier.quantity > 0 ? shippingCost / tier.quantity : 0;
              const baseAmount = productPrice + shippingPerUnit;
              const landFreightCost = landTotalPrice !== 0 ? landTotalPrice - baseAmount : 0;
              const seaFreightCost = seaTotalPrice !== 0 ? seaTotalPrice - baseAmount : 0;

              return {
                quantity: tier.quantity,
                productPrice,
                commission: commission ?? 100,
                currency: tier.currency || 'THB',
                shippingMethod: getTierShippingMethod(tier),
                containerSize:
                  tier.isFcl || tier.isShareFCL ? tier.containerSize.trim() || null : null,
                landFreightCost,
                seaFreightCost,
                isFcl: Boolean(tier.isFcl),
                isShareFCL: Boolean(tier.isShareFCL),
                landTotalPrice,
                seaTotalPrice,
                supplierQuoteTierId: tier.sourceSupplierQuoteTierId ?? (tier.id > 0 ? tier.id : null),
                sortOrder: tierIndex + 1
              };
            }),
          tierSplits: detail.isSpecial
            ? detail.tiers.map((tier, tierIndex) => {
              const productPrice = parsePriceInput(tier.productPrice) || 0;
              const sellPrice = parsePriceInput(tier.sellPrice) || 0;
              const commission = parsePriceInput(tier.commission);
              const landFreightQty = parsePriceInput(tier.landFreightQty) || 0;
              const seaFreightQty = parsePriceInput(tier.seaFreightQty) || 0;
              const landFreightCost = parsePriceInput(tier.landTotalPrice) || 0;
              const seaFreightCost = parsePriceInput(tier.seaTotalPrice) || 0;

              return {
                quantity: tier.quantity,
                productPrice,
                sellPrice,
                commission: commission ?? 100,
                currency: tier.currency || 'THB',
                shippingMethod: getTierShippingMethod(tier),
                containerSize:
                  tier.isFcl || tier.isShareFCL ? tier.containerSize.trim() || null : null,
                landFreightCost,
                landFreightQty,
                seaFreightQty,
                seaFreightCost,
                isFcl: Boolean(tier.isFcl),
                isShareFCL: Boolean(tier.isShareFCL),
                supplierQuoteTierId:
                  tier.sourceSupplierQuoteTierId ?? (tier.id > 0 ? tier.id : null),
                sortOrder: tierIndex + 1
              };
            })
            : []
        })
      );
      const additionalCostDetails: CreateRFQDetailRequest[] = finalPriceDraft.additionalCosts
        .filter((additionalCost) => !finalPriceDraft.details.some(
          (detail) =>
            (detail.lineType || 'PRODUCT') === (additionalCost.lineType || 'ADDITIONAL_COST')
        ))
        .map((additionalCost, index) => {
          const amount = parsePriceInput(additionalCost.value);
          if (!additionalCost.description.trim() || amount === null || amount < 0) {
            return null;
          }
          const description = additionalCost.description.trim();
          const normalizedDescription = description.toLowerCase();
          const lineType = /ตีตัวอย่าง|ตัวอย่าง|sample/.test(normalizedDescription)
            ? 'SAMPLE_COST'
            : /สกรีน|screen|พิมพ์/.test(normalizedDescription)
              ? 'SCREENING_COST'
              : 'ADDITIONAL_COST';
          return {
            lineType,
            optionName: description,
            spec: additionalCost.unit?.trim() || description,
            sortOrder: detailPayload.length + index + 1,
            remark: null,
            internalRemark: null,
            commission: null,
            recommend: null,
            supplierId,
            tiers: [
              {
                quantity: 1,
                productPrice: amount,
                commission: 100,
                currency: 'THB',
                shippingMethod: 'LAND',
                containerSize: null,
                landFreightCost: 0,
                seaFreightCost: 0,
                isFcl: false,
                isShareFCL: false,
                landTotalPrice: amount,
                seaTotalPrice: amount,
                supplierQuoteTierId: null,
                sortOrder: 1
              }
            ],
            tierSplits: []
          };
        })
        .filter((detail): detail is CreateRFQDetailRequest => detail !== null);
      // detailPayload.push(...additionalCostDetails);
      const incompleteAdditionalCost = finalPriceDraft.additionalCosts.find(
        (additionalCost) =>
          Boolean(additionalCost.description.trim() || additionalCost.value.trim() || additionalCost.unit.trim()) &&
          (!additionalCost.description.trim() || !additionalCost.value.trim())
      );
      if (incompleteAdditionalCost) {
        toast.error('กรุณาระบุชื่อและมูลค่าของรายละเอียดเพิ่มเติมให้ครบ');
        return;
      }
      const additionalCostPayload: SyncRFQAdditionalCostRequest[] = finalPriceDraft.additionalCosts
        .filter((additionalCost) => additionalCost.description.trim() && additionalCost.value.trim())
        .map((additionalCost, index) => ({
          id: additionalCost.id > 0 ? additionalCost.id : undefined,
          description: additionalCost.description.trim(),
          value: additionalCost.value.trim(),
          unit: additionalCost.unit.trim(),
          sortOrder: index + 1
        }));

      await toast.promise(
        (async () => {
          console.log('[FinalPriceDialog][SavePayload]', {
            rfqId: params.id,
            supplierId,
            detailPayload,
            additionalCostPayload
          });
          await createRFQDetails(params.id, detailPayload);
          await syncRFQAdditionalCosts(params.id, additionalCostPayload);
          if (finalPriceProcurementRemark.trim()) {
            await updateRFQProcurementRemark(params.id, {
              procurementRemark: finalPriceProcurementRemark.trim()
            });
          }
        })(),
        {
          loading: 'กำลังบันทึกราคาสุดท้าย...',
          success: 'บันทึกราคาสุดท้ายเรียบร้อย',
          error: 'บันทึกราคาสุดท้ายไม่สำเร็จ'
        }
      );
      await refetchPriceInquiryData();
      handleCloseFinalPriceDialog();
    } finally {
      setIsFinalPriceSubmitting(false);
    }
  };

  const handleAddQuoteDetail = () => {
    const nextDetail = createDraftDetailOption(
      quoteDraftDetails.length + 1
    ) as DraftSupplierQuoteDetail;
    nextDetail.rfqDetailId = null;
    nextDetail.supplier = quoteDialogSupplier;
    setQuoteDraftDetails((prev) => [...prev, nextDetail]);
  };

  const handleCopyQuoteDetail = (detailId: number) => {
    setQuoteDraftDetails((prev) => {
      const sourceDetail = prev.find((detail) => detail.id === detailId);
      if (!sourceDetail) {
        return prev;
      }

      const copiedDetail: DraftSupplierQuoteDetail = {
        ...sourceDetail,
        id: -(Date.now() + prev.length + 1),
        rfqDetailId: null,
        supplier: sourceDetail.supplier || quoteDialogSupplier,
        optionName: sourceDetail.optionName || `Option ${prev.length + 1}`,
        sortOrder: prev.length + 1,
        tiers: sourceDetail.tiers.map((tier, index) => ({
          ...tier,
          id: -(Date.now() + prev.length * 100 + index + 1),
          sortOrder: index + 1,
          lineType: additionalCost.lineType,
          sampleRefundPolicy: additionalCost.lineType === 'SAMPLE_COST' ? additionalCost.sampleRefundPolicy : null,
          sampleRefundPercent: additionalCost.lineType === 'SAMPLE_COST' ? parsePriceInput(additionalCost.sampleRefundPercent) : null,
          sampleRefundMinOrderQty: additionalCost.lineType === 'SAMPLE_COST' ? parsePriceInput(additionalCost.sampleRefundMinOrderQty) : null,
          sampleRefundNote: additionalCost.lineType === 'SAMPLE_COST' ? additionalCost.sampleRefundNote.trim() || null : null
        }))
      };

      return [...prev, copiedDetail].map((detail, index) => ({
        ...detail,
        sortOrder: index + 1
      }));
    });
  };

  const handleAddSpecialFinalPriceTier = (detailId: number) => {
    setFinalPriceDraft((prev) => ({
      ...prev,
      details: prev.details.map((detail) =>
        detail.id === detailId
          ? {
            ...detail,
            tiers: [...detail.tiers, createFinalPriceDraftTier(detail.tiers.length + 1)]
          }
          : detail
      )
    }));
  };

  const handleCloseRequestedInformationDialog = () => {
    setVisibleRequestedInformationDialog(false);
  };

  const handleRequestDeleteQuoteDetail = (detailId: number) => {
    const targetDetail = quoteDraftDetails.find((detail) => detail.id === detailId);
    if (!targetDetail || quoteDraftDetails.length <= 1) {
      return;
    }

    setSelectedSupplierQuoteDetailToDelete({
      id: detailId,
      optionName: targetDetail.optionName
    });
  };

  const handleConfirmDeleteQuoteDetail = () => {
    if (!selectedSupplierQuoteDetailToDelete) {
      return;
    }

    const detailId = selectedSupplierQuoteDetailToDelete.id;
    setQuoteDraftDetails((prev) => {
      const nextDetails = prev
        .filter((detail) => detail.id !== detailId)
        .map((detail, index) => ({
          ...detail,
          sortOrder: index + 1
        }));

      return nextDetails.length ? nextDetails : [createDraftQuoteDetail(1, quoteDialogSupplier)];
    });
    setQuoteDraftErrors((prev) => {
      const nextErrors = { ...prev };
      delete nextErrors[detailId];
      return nextErrors;
    });
    setSelectedSupplierQuoteDetailToDelete(null);
  };

  const handleSendSupplierQuoteNotification = async (quote: RFQSupplierQuote) => {
    if (!quote?.id) {
      return;
    }

    try {
      setNotifyingQuoteId(quote.id);
      await toast.promise(sendRFQSupplierQuoteNotification(params.id, quote.id), {
        loading: t('toast.loading'),
        success: 'ส่งแจ้งเตือนสำเร็จ',
        error: t('toast.failed')
      });
      await refetchPriceInquiryData();
    } finally {
      setNotifyingQuoteId(null);
    }
  };

  const handleRequestDeleteSupplierQuote = (quote: RFQSupplierQuote) => {
    if (!quote?.id) {
      return;
    }

    setSelectedSupplierQuoteToDelete(quote);
  };

  const handleConfirmDeleteSupplierQuote = async () => {
    if (!params.id || !selectedSupplierQuoteToDelete?.id) {
      return;
    }

    try {
      setIsDeletingSupplierQuote(true);
      const quoteId = selectedSupplierQuoteToDelete.id;
      setSelectedSupplierQuoteToDelete(null);
      await toast.promise(deleteRFQSupplierQuote(params.id, quoteId), {
        loading: t('toast.loading'),
        success: 'ลบราคาเรียบร้อย',
        error: t('toast.failed')
      });
      await refetchPriceInquiryData();
    } finally {
      setIsDeletingSupplierQuote(false);
    }
  };

  const handleQuoteDetailChange = (
    detailId: number,
    field: 'optionName' | 'plan' | 'spec' | 'remark',
    value: string
  ) => {
    setQuoteDraftDetails((prev) =>
      prev.map((detail) => {
        if (detail.id !== detailId) {
          return detail;
        }

        return {
          ...detail,
          [field]: value
        };
      })
    );
    setQuoteDraftErrors((prev) => ({
      ...prev,
      [detailId]: {
        ...prev[detailId],
        [field]: undefined
      }
    }));
  };

  const handleAddQuotePackage = () => {
    setQuoteDraftPackages((prev) => [...prev, createDraftPackage(prev.length + 1)]);
    setQuoteDraftPackageError(null);
  };

  const handleQuotePackageChange = (
    packageId: number,
    field:
      | 'packageName'
      | 'packageWidth'
      | 'packageLength'
      | 'packageHeight'
      | 'packageWeight'
      | 'packageCapacity',
    value: string
  ) => {
    setQuoteDraftPackages((prev) =>
      prev.map((item) => (item.id === packageId ? { ...item, [field]: value } : item))
    );
    setQuoteDraftPackageError(null);
  };

  const handleDeleteQuotePackage = (packageId: number) => {
    setQuoteDraftPackages((prev) => {
      const nextPackages = prev
        .filter((item) => item.id !== packageId)
        .map((item, index) => ({ ...item, sortOrder: index + 1 }));
      return nextPackages.length ? nextPackages : [createDraftPackage(1)];
    });
    setQuoteDraftPackageError(null);
  };

  const handleAddQuoteTier = (detailId: number) => {
    setQuoteDraftDetails((prev) =>
      prev.map((detail) =>
        detail.id === detailId
          ? {
            ...detail,
            tiers: [...detail.tiers, createDraftTier(detail.tiers.length + 1)]
          }
          : detail
      )
    );
    setQuoteDraftErrors((prev) => ({
      ...prev,
      [detailId]: {
        ...prev[detailId],
        tiers: undefined
      }
    }));
  };

  const handleQuoteTierChange = (
    detailId: number,
    tierId: number,
    field:
      | 'quantity'
      | 'productPrice'
      | 'shippingCost'
      | 'productPriceCurrency'
      | 'shippingCostCurrency',
    value: string
  ) => {
    setQuoteDraftDetails((prev) =>
      prev.map((detail) => {
        if (detail.id !== detailId) {
          return detail;
        }

        return {
          ...detail,
          tiers: detail.tiers.map((tier) => {
            if (tier.id !== tierId) {
              return tier;
            }

            const updatedTier = {
              ...tier,
              [field]:
                field === 'productPriceCurrency' || field === 'shippingCostCurrency'
                  ? value
                  : Number.isNaN(Number(value))
                    ? 0
                    : Number(value)
            };

            if (field === 'productPriceCurrency') {
              updatedTier.currency = value;
            }

            return {
              ...updatedTier
            };
          })
        };
      })
    );
    setQuoteDraftErrors((prev) => ({
      ...prev,
      [detailId]: {
        ...prev[detailId],
        tierErrors: {
          ...prev[detailId]?.tierErrors,
          [tierId]: {
            ...prev[detailId]?.tierErrors?.[tierId],
            [field]: undefined
          }
        }
      }
    }));
  };

  const handleDeleteQuoteTier = (detailId: number, tierId: number) => {
    setQuoteDraftDetails((prev) =>
      prev.map((detail) =>
        detail.id === detailId
          ? {
            ...detail,
            tiers: detail.tiers
              .filter((tier) => tier.id !== tierId)
              .map((tier, index) => ({ ...tier, sortOrder: index + 1 }))
          }
          : detail
      )
    );
  };

  const handleAddQuoteAdditionalCost = () => {
    setQuoteDraftAdditionalCosts((prev) => [...prev, createDraftAdditionalCost()]);
  };

  const handleQuoteAdditionalCostChange = (
    additionalCostId: number,
    field: 'description' | 'value' | 'unit',
    value: string
  ) => {
    setQuoteDraftAdditionalCosts((prev) =>
      prev.map((item) => (item.id === additionalCostId ? { ...item, [field]: value } : item))
    );
  };

  const handleAddQuoteLeadTime = () => {
    setQuoteDraftLeadTimes((prev) => [...prev, createDraftLeadTime(prev.length + 1)]);
  };

  const handleQuoteLeadTimeChange = (
    leadTimeId: number,
    field: 'leadTimeCode' | 'leadTimeDayMin' | 'leadTimeDayMax' | 'remark',
    value: string
  ) => {
    setQuoteDraftLeadTimes((prev) =>
      prev.map((item) => (item.id === leadTimeId ? { ...item, [field]: value } : item))
    );
    setQuoteDraftLeadTimeErrors((prev) => {
      if (!prev[leadTimeId]) {
        return prev;
      }
      const next = { ...prev };
      delete next[leadTimeId];
      return next;
    });
  };

  const handleDeleteQuoteLeadTime = (leadTimeId: number) => {
    setQuoteDraftLeadTimes((prev) => {
      const nextItems = prev.filter((item) => item.id !== leadTimeId);
      if (!nextItems.length) {
        return [createDraftLeadTime(1)];
      }
      return nextItems.map((item, index) => ({
        ...item,
        sortOrder: index + 1
      }));
    });
    setQuoteDraftLeadTimeErrors((prev) => {
      const next = { ...prev };
      delete next[leadTimeId];
      return next;
    });
  };

  const handleRequestSaveSupplierQuote = () => {
    if (!params.id || !quoteDialogSupplier) {
      return;
    }

    if (!quoteDraftDetails.length) {
      toast.error('กรุณาเพิ่มรายการราคาที่ตอบกลับอย่างน้อย 1 รายการ');
      return;
    }

    const nextErrors = quoteDraftDetails.reduce<Record<number, DraftDetailValidationError>>(
      (accumulator, detail) => {
        const validationError = validateSupplierQuoteDraftDetail(detail);
        if (Object.keys(validationError).length) {
          accumulator[detail.id] = validationError;
        }
        return accumulator;
      },
      {}
    );
    const nextLeadTimeErrors = quoteDraftLeadTimes.reduce<
      Record<number, DraftSupplierQuoteLeadTimeError>
    >((accumulator, leadTime) => {
      const validationError = validateSupplierQuoteLeadTimeDraft(leadTime);
      if (validationError) {
        accumulator[leadTime.id] = validationError;
      }
      return accumulator;
    }, {});
    const nextPackageError = validateSupplierQuotePackagesDraft(quoteDraftPackages);
    setQuoteDraftErrors(nextErrors);
    setQuoteDraftLeadTimeErrors(nextLeadTimeErrors);
    setQuoteDraftPackageError(nextPackageError);
    if (
      Object.keys(nextErrors).length ||
      Object.keys(nextLeadTimeErrors).length ||
      nextPackageError
    ) {
      toast.error('กรุณาตรวจสอบข้อมูลราคาที่ supplier ตอบกลับ');
      return;
    }

    setVisibleSupplierQuoteSaveConfirmationDialog(true);
  };

  const handleConfirmSaveSupplierQuote = async () => {
    if (!params.id || !quoteDialogSupplier) {
      return;
    }

    const payload = buildSupplierQuotePayload(
      quoteDialogSupplier,
      quoteDraftDetails,
      quoteDraftPackages,
      quoteDraftAdditionalCosts,
      quoteDraftLeadTimes,
      quoteDraftSampleRefund,
      quoteDialogQuote
    );

    console.log('payload : ' + JSON.stringify(payload));
    try {
      setIsSupplierQuoteSubmitting(true);
      setVisibleSupplierQuoteSaveConfirmationDialog(false);
      const saveSupplierQuotePromise = (async () => {
        await (quoteDialogQuote?.id
          ? updateRFQSupplierQuote(params.id, quoteDialogQuote.id, payload)
          : createRFQSupplierQuote(params.id, payload));

        if (procurementRemark.trim()) {
          await updateRFQProcurementRemark(params.id, {
            procurementRemark: procurementRemark.trim()
          });
        }
      })();
      await toast.promise(
        saveSupplierQuotePromise,
        {
          loading: t('toast.loading'),
          success: t('toast.success'),
          error: t('toast.failed')
        }
      );
      await refetchPriceInquiryData();
      handleCloseSupplierQuoteDialog();
    } finally {
      setIsSupplierQuoteSubmitting(false);
    }
  };

  const handleChangeTab = (_event: SyntheticEvent, value: 'detail' | 'history') => {
    setTab(value);
  };

  const handleAddAdditionalCost = () => {
    setIsAdditionalCostsEditing(true);
    setDraftAdditionalCosts((prev) => [...prev, createDraftAdditionalCost()]);
  };

  const handleStartEditAdditionalCosts = () => {
    setDraftAdditionalCosts(
      additionalCosts.map((item) => ({
        ...createDraftAdditionalCost(),
        id: item.id,
        description: item.description || '',
        value: item.value || '',
        unit: item.unit || ''
      }))
    );
    setIsAdditionalCostsEditing(true);
  };

  const handleDraftAdditionalCostChange = (
    additionalCostId: number,
    field: 'description' | 'value' | 'unit',
    value: string
  ) => {
    setDraftAdditionalCosts((prev) =>
      prev.map((item) => (item.id === additionalCostId ? { ...item, [field]: value } : item))
    );
  };

  const handleSelectQuoteSupplier = (supplier: Supplier) => {
    const supplierId = supplier.supplierId || supplier.id;
    const existingQuote = latestSupplierQuoteBySupplierId[supplierId] || null;
    setQuoteSupplierSearchInput('');
    setQuoteSupplierSearchKeyword('');
    initializeNewSupplierQuoteDialog(supplier, existingQuote);
  };

  const handleQuoteDetailSupplierChange = (detailId: number, supplier: Supplier) => {
    setQuoteDraftDetails((prev) =>
      prev.map((detail) =>
        detail.id === detailId
          ? {
            ...detail,
            supplier
          }
          : detail
      )
    );
  };

  const handleDeleteDraftAdditionalCost = (additionalCostId: number) => {
    setDraftAdditionalCosts((prev) => prev.filter((item) => item.id !== additionalCostId));
  };

  const handleSaveAdditionalCosts = async () => {
    if (!params.id) {
      return;
    }

    const invalidDraft = draftAdditionalCosts.some((item) => !item.description.trim());

    if (invalidDraft) {
      toast.error('กรุณากรอก Name ให้ครบทุกแถว');
      return;
    }

    const payload = draftAdditionalCosts.map((item, index) => ({
      id: item.id > 0 ? item.id : undefined,
      description: item.description.trim(),
      unit: item.unit,
      value: item.value,
      sortOrder: index + 1
    }));

    try {
      setIsPictureSubmitting(true);
      await toast.promise(syncRFQAdditionalCosts(params.id, payload), {
        loading: t('toast.loading'),
        success: t('toast.success'),
        error: t('toast.failed')
      });
      setDraftAdditionalCosts([]);
      setIsAdditionalCostsEditing(false);
      await refetchPriceInquiryData();
    } finally {
      setIsPictureSubmitting(false);
    }
  };

  const handleCancelEdit = () => {
    formik.resetForm({ values: getInitialValues(rfq) });
    setIsBasicInfoEditing(false);
  };

  const handleConfirmSave = async () => {
    setVisibleConfirmationDialog(false);
    await formik.submitForm();
  };

  const handleUploadPictures = async (files: File[]) => {
    if (!params.id || !files.length) {
      return;
    }

    const remainingSlots = Math.max(0, config.maxRfqPictures - pictureResources.length);
    const filesToUpload = files.slice(0, remainingSlots);

    if (!filesToUpload.length) {
      return;
    }

    try {
      setIsPictureSubmitting(true);
      await toast.promise(addRFQPictures(params.id, filesToUpload), {
        loading: t('toast.loading'),
        success: t('toast.success'),
        error: t('toast.failed')
      });
      await refetchPriceInquiryData();
    } finally {
      setIsPictureSubmitting(false);
    }
  };

  const handleUploadAttachments = async (files: File[]) => {
    if (!params.id || !files.length) {
      return;
    }

    try {
      setIsPictureSubmitting(true);
      await toast.promise(addRFQAttachments(params.id, files), {
        loading: t('toast.loading'),
        success: t('toast.success'),
        error: t('toast.failed')
      });
      await refetchPriceInquiryData();
    } finally {
      setIsPictureSubmitting(false);
    }
  };

  const handleDeletePicture = async (index: number) => {
    const targetPicture = pictureResources[index];

    if (!params.id || !targetPicture) {
      return;
    }

    try {
      setIsPictureSubmitting(true);
      await toast.promise(deleteRFQPicture(params.id, targetPicture.id), {
        loading: t('toast.loading'),
        success: t('toast.success'),
        error: t('toast.failed')
      });
      await refetchRFQ();
    } finally {
      setIsPictureSubmitting(false);
    }
  };

  const handleDeleteDetail = async () => {
    if (!selectedDetailToDelete) {
      return;
    }

    if (selectedDetailToDelete.id < 0) {
      setDraftDetailOptions((prev) =>
        prev.filter((detail) => detail.id !== selectedDetailToDelete.id)
      );
      setSelectedDetailToDelete(null);
      return;
    }

    if (!params.id) {
      return;
    }

    try {
      setIsPictureSubmitting(true);
      await toast.promise(deleteRFQDetail(params.id, selectedDetailToDelete.id), {
        loading: t('toast.loading'),
        success: t('toast.success'),
        error: t('toast.failed')
      });
      await refetchRFQ();
      setSelectedDetailToDelete(null);
    } finally {
      setIsPictureSubmitting(false);
    }
  };

  const handleDeleteAdditionalCost = async () => {
    if (!selectedAdditionalCostToDelete || !params.id) {
      return;
    }

    try {
      setIsPictureSubmitting(true);
      await toast.promise(deleteRFQAdditionalCost(params.id, selectedAdditionalCostToDelete.id), {
        loading: t('toast.loading'),
        success: t('toast.success'),
        error: t('toast.failed')
      });
      await refetchRFQ();
      setSelectedAdditionalCostToDelete(null);
    } finally {
      setIsPictureSubmitting(false);
    }
  };

  const handleAddDetailOption = () => {
    const nextDetail = createDraftDetailOption(detailOptions.length + 1);
    setDraftDetailOptions((prev) => [...prev, nextDetail]);
    setCollapsedDetailOptionIds((prev) => prev.filter((id) => id !== nextDetail.id));
  };

  const handleToggleDetailOption = (detailId: number) => {
    setCollapsedDetailOptionIds((prev) =>
      prev.includes(detailId) ? prev.filter((id) => id !== detailId) : [...prev, detailId]
    );
  };

  const handleDraftDetailChange = (
    detailId: number,
    field: 'optionName' | 'plan' | 'spec' | 'remark',
    value: string
  ) => {
    setDraftDetailOptions((prev) =>
      prev.map((detail) => (detail.id === detailId ? { ...detail, [field]: value } : detail))
    );
    setDraftDetailErrors((prev) => ({
      ...prev,
      [detailId]: {
        ...prev[detailId],
        [field]: undefined
      }
    }));
  };

  const handleAddTier = (detailId: number) => {
    setDraftDetailOptions((prev) =>
      prev.map((detail) =>
        detail.id === detailId
          ? {
            ...detail,
            tiers: [...detail.tiers, createDraftTier(detail.tiers.length + 1)]
          }
          : detail
      )
    );
    setDraftDetailErrors((prev) => ({
      ...prev,
      [detailId]: {
        ...prev[detailId],
        tiers: undefined
      }
    }));
  };

  const handleDraftTierChange = (
    detailId: number,
    tierId: number,
    field: 'quantity' | 'productPrice' | 'landFreightCost' | 'seaFreightCost',
    value: string
  ) => {
    const nextValue = Number(value);

    setDraftDetailOptions((prev) =>
      prev.map((detail) => {
        if (detail.id !== detailId) {
          return detail;
        }

        const nextTiers = detail.tiers.map((tier) => {
          if (tier.id !== tierId) {
            return tier;
          }

          const updatedTier = {
            ...tier,
            [field]: Number.isNaN(nextValue) ? 0 : nextValue
          };

          return {
            ...updatedTier,
            landTotalPrice: updatedTier.productPrice + updatedTier.landFreightCost,
            seaTotalPrice: updatedTier.productPrice + updatedTier.seaFreightCost
          };
        });

        return {
          ...detail,
          tiers: nextTiers
        };
      })
    );
    setDraftDetailErrors((prev) => ({
      ...prev,
      [detailId]: {
        ...prev[detailId],
        tierErrors: {
          ...prev[detailId]?.tierErrors,
          [tierId]: {
            ...prev[detailId]?.tierErrors?.[tierId],
            [field]: undefined
          }
        }
      }
    }));
  };

  const handleDeleteTier = (detailId: number, tierId: number) => {
    setDraftDetailOptions((prev) =>
      prev.map((detail) => {
        if (detail.id !== detailId) {
          return detail;
        }

        const nextTiers = detail.tiers
          .filter((tier) => tier.id !== tierId)
          .map((tier, index) => ({
            ...tier,
            sortOrder: index + 1
          }));

        return {
          ...detail,
          tiers: nextTiers
        };
      })
    );
    setDraftDetailErrors((prev) => {
      const nextTierErrors = { ...(prev[detailId]?.tierErrors || {}) };
      delete nextTierErrors[tierId];

      return {
        ...prev,
        [detailId]: {
          ...prev[detailId],
          tierErrors: nextTierErrors
        }
      };
    });
  };

  const handleSaveAllDraftDetails = async () => {
    if (!hasDraftDetailOptions || !params.id) {
      return;
    }

    const nextErrors = draftDetailOptions.reduce<Record<number, DraftDetailValidationError>>(
      (accumulator, detail) => {
        const validationError = validateDraftDetail(detail);

        if (Object.keys(validationError).length) {
          accumulator[detail.id] = validationError;
        }

        return accumulator;
      },
      {}
    );

    setDraftDetailErrors(nextErrors);

    if (Object.keys(nextErrors).length) {
      return;
    }

    const payload: CreateRFQDetailRequest[] = draftDetailOptions.map(buildDraftDetailPayload);

    if (!params.id) {
      return;
    }

    try {
      setIsPictureSubmitting(true);
      await toast.promise(createRFQDetails(params.id, payload), {
        loading: t('toast.loading'),
        success: t('toast.success'),
        error: t('toast.failed')
      });
      setDraftDetailErrors({});
      setDraftDetailOptions([]);
      setCollapsedDetailOptionIds([]);
      await refetchPriceInquiryData();
    } finally {
      setIsPictureSubmitting(false);
    }
  };

  const handleConfirmSaveAllDraftDetails = async () => {
    setVisibleDetailSaveConfirmationDialog(false);
    await handleSaveAllDraftDetails();
  };

  return (
    <Page>
      <LoadingDialog
        open={
          isRFQFetching ||
          isActivityHistoryFetching ||
          isSuggestSuppliersFetching ||
          isSupplierQuotesFetching ||
          formik.isSubmitting ||
          isPictureSubmitting ||
          isGenerateInquirySubmitting ||
          isGenerateFinalInquirySubmitting ||
          isUpdateInquirySubmitting ||
          isFinalExtractSubmitting ||
          isSupplierQuoteSubmitting ||
          isDetailEditSubmitting ||
          isTierEditSubmitting
        }
      />
      <PageTitle title={'สอบถามราคาเลขที่ ' + rfq?.id || 'Price Inquiry Detail'}>
        <Stack direction="row" spacing={1} alignItems="center" useFlexGap>
          {rfq?.status ? (
            <Stack direction="row" spacing={1} alignItems="center">
              <Chip
                label={t(`rfqManagement.rfqsStatus.${rfq.status}`, rfq.status)}
                size="small"
                sx={{
                  height: 28,
                  backgroundColor: BRAND_UI.greenTint,
                  color: BRAND_COLORS.green,
                  border: '1px solid #2e7d3233',
                  fontWeight: 700,
                  alignSelf: 'center',
                  '& .MuiChip-label': {
                    px: 1.25
                  }
                }}
              />
              {rfq.status === 'CLOSED' && rfq.closeReason ? (
                <Chip
                  label={rfq.closeReason.nameTh || rfq.closeReason.nameEn || rfq.closeReason.code}
                  size="small"
                  clickable
                  onClick={() => setVisibleCloseReasonDetailDialog(true)}
                  sx={{
                    height: 28,
                    backgroundColor: '#fff7ed',
                    color: '#c2410c',
                    border: '1px solid #fb923c55',
                    fontWeight: 700,
                    alignSelf: 'center',
                    '& .MuiChip-label': { px: 1.25 }
                  }}
                />
              ) : null}
              {rfq.note ? (
                <IconButton
                  size="small"
                  onClick={handleOpenViewNoteDialog}
                  sx={{
                    width: 28,
                    height: 28,
                    border: '1px solid #94a3b833',
                    color: BRAND_UI.mutedText,
                    backgroundColor: BRAND_COLORS.ivory,
                    '&:hover': {
                      backgroundColor: BRAND_UI.sandTint
                    }
                  }}>
                  <CommentOutlined fontSize="small" />
                </IconButton>
              ) : null}
            </Stack>
          ) : null}
          {rfq?.urgentApproval && ['NEW', 'REQUESTED_INFO'].includes(rfq.status) ? (
            <Chip
              clickable
              onClick={handleOpenUrgentDetailDialog}
              label={
                rfq.urgentApproval.status === 'APPROVED'
                  ? 'เร่งด่วนอนุมัติแล้ว'
                  : rfq.urgentApproval.status === 'REJECTED'
                    ? 'คำขอเร่งด่วนไม่อนุมัติ'
                    : 'เร่งด่วนรออนุมัติ 🔥🔥🔥'
              }
              size="small"
              sx={{
                height: 28,
                backgroundColor:
                  rfq.urgentApproval.status === 'APPROVED'
                    ? '#fee2e2'
                    : rfq.urgentApproval.status === 'REJECTED'
                      ? '#e2e8f0'
                      : '#fff7ed',
                color:
                  rfq.urgentApproval.status === 'APPROVED'
                    ? '#b91c1c'
                    : rfq.urgentApproval.status === 'REJECTED'
                      ? '#475569'
                      : '#c2410c',
                border:
                  rfq.urgentApproval.status === 'APPROVED'
                    ? '1px solid #ef444433'
                    : rfq.urgentApproval.status === 'REJECTED'
                      ? '1px solid #94a3b833'
                      : '1px solid #fb923c33',
                fontWeight: 700,
                alignSelf: 'center',
                '& .MuiChip-label': {
                  px: 1.25
                }
              }}
            />
          ) : null}
          {rfq?.status === 'REQUESTED_INFO' ? (
            <Chip
              icon={<InfoOutlined />}
              label="ข้อมูลเพิ่มเติม"
              size="small"
              variant="outlined"
              color="info"
              clickable
              onClick={handleOpenRequestedInformationDialog}
              sx={{
                height: 28,
                fontWeight: 700,
                alignSelf: 'center',
                '& .MuiChip-label': {
                  px: 1.25
                }
              }}
            />
          ) : null}
          {rfq?.slaDate && ['NEW', 'IN_PROGRESS'].includes(rfq.status || '') ? (
            <Chip
              label={slaPresentation.caption}
              size="small"
              sx={{
                height: 28,
                backgroundColor: slaPresentation.backgroundColor,
                color: slaPresentation.accentColor,
                border: `1px solid ${slaPresentation.accentColor}33`,
                fontWeight: 700,
                alignSelf: 'center',
                '& .MuiChip-label': {
                  px: 1.25
                }
              }}
            />
          ) : null}
        </Stack>
      </PageTitle>
      <Wrapper>
        <Stack spacing={2}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="flex-end"
            spacing={1}
            useFlexGap>
            <Button
              variant="contained"
              className="btn-indigo-blue"
              startIcon={<MenuIcon />}
              endIcon={<ArrowDropDown />}
              onClick={handleOpenActionMenu}
              disabled={!rfq}
              aria-controls={isActionMenuOpen ? 'price-inquiry-action-menu' : undefined}
              aria-haspopup="true"
              aria-expanded={isActionMenuOpen ? 'true' : undefined}>
              ตัวเลือก
            </Button>
            <Menu
              id="price-inquiry-action-menu"
              anchorEl={actionMenuAnchorEl}
              open={isActionMenuOpen}
              onClose={handleCloseActionMenu}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
              transformOrigin={{ vertical: 'top', horizontal: 'left' }}
              PaperProps={{
                sx: {
                  minWidth: actionMenuAnchorEl?.offsetWidth || undefined
                }
              }}
              keepMounted>
              {rfq?.status === 'NEW' ? (
                <MenuItem onClick={handleAcceptWorkFromMenu}>
                  <ListItemIcon>
                    <DoneAll fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary="รับงาน" />
                </MenuItem>
              ) : null}
              {rfq?.status === 'SUPPLIER_QUOTED' || rfq?.status === 'SPECIAL_PRICE_REVIEW' ? (
                <>
                  <Can permission={PERMISSIONS.RFQ_CONFIRM}>
                    <MenuItem onClick={handleFinalPriceFromMenu}>
                      <ListItemIcon>
                        <AssignmentTurnedIn fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Final ราคา" />
                    </MenuItem>
                  </Can>
                  {(rfq?.status === 'SUPPLIER_QUOTED' || rfq?.status === 'SPECIAL_PRICE_REVIEW') &&
                    hasRole(ROLES.SUPER_ADMIN) ? (
                    <MenuItem
                      disabled={isRequestInformationSubmitting}
                      onClick={() => handleRequestInformationFromMenu('PROCUREMENT')}>
                      <ListItemIcon>
                        <InfoOutlined fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="ขอข้อมูลเพิ่มเติม" />
                    </MenuItem>
                  ) : null}
                </>
              ) : (
                <MenuItem
                  disabled={isRequestInformationSubmitting}
                  onClick={() => handleRequestInformationFromMenu('OWNER')}>
                  <ListItemIcon>
                    <InfoOutlined fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary="ขอข้อมูลเพิ่มเติม" />
                </MenuItem>
              )}
              <MenuItem disabled={isAddNoteSubmitting} onClick={handleOpenAddNoteDialog}>
                <ListItemIcon>
                  <AddComment fontSize="small" />
                </ListItemIcon>
                <ListItemText primary="เพิ่มโน้ต" />
              </MenuItem>
              <MenuItem
                disabled={isSupplierQuoteSubmitting || isQuoteAndInquiryActionDisabled}
                onClick={handleSupplierQuoteFromMenu}>
                <ListItemIcon>
                  <AssignmentTurnedIn fontSize="small" />
                </ListItemIcon>
                <ListItemText primary={'บันทึกราคา'} />
              </MenuItem>
              <MenuItem
                disabled={isGenerateInquirySubmitting || isQuoteAndInquiryActionDisabled}
                onClick={() => {
                  void handleGenerateInquiryFromMenu();
                }}>
                <ListItemIcon>
                  <ContentCopy fontSize="small" />
                </ListItemIcon>
                <ListItemText primary={t('priceInquiryManagement.generateInquiry.button')} />
              </MenuItem>
              {!isReadOnly ? (
                <MenuItem
                  disabled={formik.isSubmitting || isPictureSubmitting}
                  onClick={handleClearBasicInfoFromMenu}>
                  <ListItemIcon>
                    <InfoOutlined fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary={t('button.clear')} />
                </MenuItem>
              ) : null}
              {!isReadOnly ? (
                <MenuItem
                  disabled={formik.isSubmitting || isPictureSubmitting}
                  onClick={handleSaveBasicInfoFromMenu}>
                  <ListItemIcon>
                    <Save fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary={t('button.save')} />
                </MenuItem>
              ) : null}
            </Menu>
            <Button
              variant="contained"
              className="btn-cool-grey"
              startIcon={<ArrowBackIos />}
              onClick={handleBackToPriceInquiryList}>
              {t('button.back')}
            </Button>
          </Stack>
          <Box
            sx={{
              backgroundColor: BRAND_COLORS.ivory,
              border: `1px solid ${BRAND_COLORS.sand}`,
              borderRadius: 3,
              overflow: 'hidden',
              boxShadow: '0 12px 30px rgba(15, 23, 42, 0.05)'
            }}>
            <Tabs
              value={tab}
              onChange={handleChangeTab}
              sx={{
                px: 2,
                '& .MuiTab-root': {
                  minHeight: 56,
                  textTransform: 'none',
                  fontWeight: 600
                }
              }}>
              <Tab value="detail" label="ข้อมูลการสอบถามราคา" />
              <Tab value="history" label="History" />
            </Tabs>
          </Box>

          <TabPanel value="detail" currentTab={tab}>
            <>
              <CollapsibleWrapper
                key={supplierQuotes.length ? 'rfq-detail-collapsed' : 'rfq-detail-expanded'}
                title="รายละเอียดการสอบถามราคา"
                defaultExpanded={!supplierQuotes.length}
                action={
                  !isBasicInfoEditing ? (
                    <Button
                      variant="contained"
                      className="btn-indigo-blue"
                      startIcon={<EditOutlined />}
                      onClick={(event) => {
                        event.stopPropagation();
                        handleStartEditBasicInfo();
                      }}>
                      อัพเดตข้อมูล
                    </Button>
                  ) : (
                    <Stack direction="row" spacing={1} onClick={(event) => event.stopPropagation()}>
                      <Button
                        variant="outlined"
                        className="btn-cool-grey"
                        onClick={(event) => {
                          event.stopPropagation();
                          handleCancelEdit();
                        }}>
                        ยกเลิก
                      </Button>
                      <Button
                        variant="contained"
                        className="btn-indigo-blue"
                        startIcon={<Save />}
                        onClick={(event) => {
                          event.stopPropagation();
                          setVisibleConfirmationDialog(true);
                        }}>
                        บันทึก
                      </Button>
                    </Stack>
                  )
                }>
                <Grid container spacing={1}>
                  <GridTextField item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="เลขที่ขอราคา"
                      value={rfq?.id || ''}
                      InputLabelProps={{ shrink: true }}
                      InputProps={{ readOnly: true }}
                    />
                  </GridTextField>
                  <GridTextField item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="วันที่ขอราคา"
                      value={
                        rfq?.requestedDate
                          ? dayjs(rfq.requestedDate).format('DD/MM/YYYY HH:mm')
                          : ''
                      }
                      InputLabelProps={{ shrink: true }}
                      InputProps={{ readOnly: true }}
                    />
                  </GridTextField>

                  <GridTextField item xs={12} sm={12}>
                    <TextField
                      fullWidth
                      label="ผู้ติดต่อ"
                      value={rfq ? `${rfq.contactName || rfq.customer?.customerName || '-'}` : ''}
                      InputLabelProps={{ shrink: true }}
                      InputProps={{ readOnly: true }}
                    />
                  </GridTextField>

                  <GridTextField item xs={12} sm={3}>
                    <TextField
                      fullWidth
                      label={t('rfqManagement.form.rfqTypeCode')}
                      value={getNamedCodeValueLabel(rfq?.rfqType)}
                      InputLabelProps={{ shrink: true }}
                      InputProps={{ readOnly: true }}
                    />
                  </GridTextField>

                  <GridTextField item xs={12} sm={3}>
                    <TextField
                      fullWidth
                      label={t('rfqManagement.detail.fields.referenceRfqId')}
                      name="referenceRfqId"
                      value={rfq?.referenceRfqId || ''}
                      InputLabelProps={{ shrink: true }}
                      InputProps={{
                        readOnly: true,
                        endAdornment: rfq?.referenceRfqId ? (
                          <InputAdornment position="end">
                            <IconButton
                              edge="end"
                              size="small"
                              aria-label={t('rfqManagement.detail.actions.openReferenceRfq')}
                              onClick={() =>
                                window.open(
                                  ROUTE_PATHS.RFQ_DETAIL.replace(':id', rfq.referenceRfqId || ''),
                                  '_blank',
                                  'noopener,noreferrer'
                                )
                              }>
                              <OpenInNew fontSize="small" />
                            </IconButton>
                          </InputAdornment>
                        ) : undefined
                      }}
                    />
                  </GridTextField>

                  <GridTextField item xs={12} sm={6}>
                    <TextField
                      select
                      fullWidth
                      label="ประเภทงาน"
                      name="orderTypeCode"
                      value={
                        formik.values.orderTypeCode ||
                        orderTypeLabel ||
                        rfq?.orderType?.nameTh ||
                        ''
                      }
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={Boolean(formik.touched.orderTypeCode && formik.errors.orderTypeCode)}
                      helperText={formik.touched.orderTypeCode && formik.errors.orderTypeCode}
                      InputLabelProps={{ shrink: true }}
                      disabled={isReadOnly}>
                      {(orderTypeList || []).map((item: SystemConfig) => (
                        <MenuItem key={item.code} value={item.code}>
                          {item.nameTh || item.code}
                        </MenuItem>
                      ))}
                    </TextField>
                  </GridTextField>

                  <GridTextField item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="เซลล์ผู้ดูแล"
                      value={getEmployeeLabel(rfq?.sales)}
                      InputLabelProps={{ shrink: true }}
                      InputProps={{ readOnly: true }}
                    />
                  </GridTextField>

                  <GridTextField item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="จัดซื้อที่ดูแล"
                      value={getEmployeeLabel(rfq?.procurement)}
                      InputLabelProps={{ shrink: true }}
                      InputProps={{ readOnly: true }}
                    />
                  </GridTextField>

                  <GridTextField item xs={12} sm={6}>
                    <TextField
                      select
                      fullWidth
                      label="Product Family"
                      name="productFamily"
                      value={
                        formik.values.productFamily ||
                        productFamilyLabel ||
                        getProductFamilyLabel(rfq?.productFamily)
                      }
                      onChange={handleProductFamilyChange}
                      onBlur={formik.handleBlur}
                      error={Boolean(formik.touched.productFamily && formik.errors.productFamily)}
                      helperText={formik.touched.productFamily && formik.errors.productFamily}
                      InputLabelProps={{ shrink: true }}
                      disabled={isReadOnly || isProductFamilyFetching}>
                      {isProductFamilyFetching ? (
                        <MenuItem disabled value="">
                          กำลังโหลดข้อมูล
                        </MenuItem>
                      ) : null}
                      {productFamilyList.map((productFamily: ProductFamily) => (
                        <MenuItem key={productFamily.code} value={productFamily.code}>
                          {getProductFamilyDisplayName(productFamily)}
                        </MenuItem>
                      ))}
                    </TextField>
                  </GridTextField>

                  <GridTextField item xs={12} sm={6}>
                    <TextField
                      select
                      fullWidth
                      label="Product Subtype1"
                      name="productUsage"
                      value={
                        formik.values.productUsage || productUsageLabel || rfq?.productUsage || ''
                      }
                      onChange={handleProductUsageChange}
                      onBlur={formik.handleBlur}
                      error={Boolean(formik.touched.productUsage && formik.errors.productUsage)}
                      helperText={formik.touched.productUsage && formik.errors.productUsage}
                      InputLabelProps={{ shrink: true }}
                      disabled={
                        isReadOnly || !formik.values.productFamily || isProductFamilyFetching
                      }>
                      {!formik.values.productFamily ? (
                        <MenuItem disabled value="">
                          กรุณาเลือก Product Family ก่อน
                        </MenuItem>
                      ) : null}
                      {formik.values.productUsage && !hasProductUsageOption ? (
                        <MenuItem value={formik.values.productUsage}>
                          {productUsageLabel || formik.values.productUsage}
                        </MenuItem>
                      ) : null}
                      {formik.values.productFamily && productUsageOptions.length === 0 ? (
                        <MenuItem disabled value="">
                          ไม่พบข้อมูล Product Subtype1
                        </MenuItem>
                      ) : null}
                      {productUsageOptions.map((productSubtype1: ProductSubtype1) => (
                        <MenuItem key={productSubtype1.code} value={productSubtype1.code}>
                          {getProductSubtype1DisplayName(productSubtype1)}
                        </MenuItem>
                      ))}
                    </TextField>
                  </GridTextField>
                  <GridTextField item xs={12} sm={6}>
                    <TextField
                      select
                      fullWidth
                      label="Product Subtype2"
                      name="systemMechanic"
                      value={
                        formik.values.systemMechanic ||
                        systemMechanicLabel ||
                        rfq?.systemMechanic ||
                        ''
                      }
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={Boolean(formik.touched.systemMechanic && formik.errors.systemMechanic)}
                      helperText={formik.touched.systemMechanic && formik.errors.systemMechanic}
                      InputLabelProps={{ shrink: true }}
                      disabled={
                        isReadOnly || !formik.values.productUsage || isProductFamilyFetching
                      }>
                      {!formik.values.productUsage ? (
                        <MenuItem disabled value="">
                          กรุณาเลือก Product Subtype1 ก่อน
                        </MenuItem>
                      ) : null}
                      {formik.values.productUsage ? (
                        <MenuItem value="">ไม่บังคับเลือก</MenuItem>
                      ) : null}
                      {formik.values.systemMechanic && !hasSystemMechanicOption ? (
                        <MenuItem value={formik.values.systemMechanic}>
                          {systemMechanicLabel || formik.values.systemMechanic}
                        </MenuItem>
                      ) : null}
                      {formik.values.productUsage &&
                        systemMechanicOptions.map((productSubtype2: ProductSubtype2) => (
                          <MenuItem key={productSubtype2.code} value={productSubtype2.code}>
                            {getProductSubtype2DisplayName(productSubtype2)}
                          </MenuItem>
                        ))}
                    </TextField>
                  </GridTextField>
                  <GridTextField item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Material"
                      name="material"
                      select
                      required
                      value={formik.values.material}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={Boolean(formik.touched.material && formik.errors.material)}
                      helperText={formik.touched.material && formik.errors.material}
                      InputLabelProps={{ shrink: true }}
                      disabled={
                        isReadOnly || !formik.values.productFamily || isProductFamilyFetching
                      }>
                      {!formik.values.productFamily ? (
                        <MenuItem disabled value="">
                          กรุณาเลือก Product Family ก่อน
                        </MenuItem>
                      ) : null}
                      {formik.values.material && !hasMaterialOption ? (
                        <MenuItem value={formik.values.material}>
                          {materialLabel || formik.values.material}
                        </MenuItem>
                      ) : null}
                      {formik.values.productFamily && materialOptions.length === 0 ? (
                        <MenuItem disabled value="">
                          ไม่พบข้อมูลวัสดุ
                        </MenuItem>
                      ) : null}
                      {materialOptions.map((material) => (
                        <MenuItem key={material.code} value={material.code}>
                          {getNamedCodeValueLabel(material)}
                        </MenuItem>
                      ))}
                    </TextField>
                  </GridTextField>

                  <GridTextField item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Capacity"
                      name="capacity"
                      value={formik.values.capacity}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={Boolean(formik.touched.capacity && formik.errors.capacity)}
                      helperText={formik.touched.capacity && formik.errors.capacity}
                      InputLabelProps={{ shrink: true }}
                      InputProps={{ readOnly: isReadOnly }}
                    />
                  </GridTextField>

                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="การขนส่ง"
                      value={getShippingMethodLabel(rfq?.shippingMethod)}
                      InputLabelProps={{ shrink: true }}
                      InputProps={{ readOnly: true }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={3}>
                    <Stack spacing={1.25}>
                      <Typography
                        variant="body2"
                        sx={{ color: 'text.secondary', fontWeight: 500, px: 0.25 }}>
                        {t('rfqManagement.form.requestedMoqs')}
                      </Typography>
                      <Box
                        sx={{
                          border: '1px solid',
                          borderColor: 'divider',
                          borderRadius: 1.5,
                          px: 1.5,
                          py: 1.5,
                          backgroundColor: 'background.paper'
                        }}>
                        <Stack spacing={1.25}>
                          {(requestedMoqDisplayValues.length
                            ? requestedMoqDisplayValues
                            : [{ moq: '-', targetPrice: null }]
                          ).map((requestedMoq, index) => (
                            <Stack key={`requested-moq-display-${index}`} direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                              <TextField
                                fullWidth
                                label={`${t('rfqManagement.form.requestedMoq')} ${index + 1}`}
                                value={requestedMoq.moq}
                                InputLabelProps={{ shrink: true }}
                                InputProps={{ readOnly: true }}
                                sx={{
                                  '& .MuiInputBase-root': {
                                    backgroundColor: 'common.white'
                                  }
                                }}
                              />
                              <TextField
                                fullWidth
                                label={t('rfqManagement.form.targetPrice')}
                                value={
                                  requestedMoq.targetPrice == null
                                    ? '-'
                                    : formatTargetPrice(requestedMoq.targetPrice)
                                }
                                InputLabelProps={{ shrink: true }}
                                InputProps={{ readOnly: true }}
                              />
                            </Stack>
                          ))}
                        </Stack>
                      </Box>
                    </Stack>
                  </Grid>
                  <Grid item sm={6} />

                  <GridTextField item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Created Date"
                      value={
                        rfq?.createdDate
                          ? `${dayjs(rfq.createdDate).format('DD/MM/YYYY HH:mm')} By ${rfq?.createdBy || '-'
                          }`
                          : ''
                      }
                      InputLabelProps={{ shrink: true }}
                      InputProps={{ readOnly: true }}
                    />
                  </GridTextField>
                  <GridTextField item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Updated Date"
                      value={
                        rfq?.updatedDate
                          ? `${dayjs(rfq.updatedDate).format('DD/MM/YYYY HH:mm')} By ${rfq?.updatedBy || '-'
                          }`
                          : ''
                      }
                      InputLabelProps={{ shrink: true }}
                      InputProps={{ readOnly: true }}
                    />
                  </GridTextField>

                  <GridTextField item xs={12} sm={2}>
                    <TextField
                      fullWidth
                      label={'ตีตัวอย่าง'}
                      name="description"
                      value={rfq?.requestSample ? 'ขอราคาตีตัวอย่าง' : '-'}
                      InputLabelProps={{ shrink: true }}
                    />
                  </GridTextField>
                  <GridTextField item xs={12}>
                    <TextField
                      fullWidth
                      multiline
                      minRows={4}
                      label="รายละเอียด"
                      name="description"
                      value={formik.values.description}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={Boolean(formik.touched.description && formik.errors.description)}
                      helperText={formik.touched.description && formik.errors.description}
                      InputLabelProps={{ shrink: true }}
                      InputProps={{ readOnly: isReadOnly }}
                    />
                  </GridTextField>

                  <GridTextField item xs={12}>
                    <Typography variant="subtitle1" fontWeight={600}>
                      รูปอ้างอิง
                    </Typography>
                  </GridTextField>
                  <GridTextField item xs={12}>
                    <ImageFileUploaderWrapper
                      id="rfq-detail-picture-uploader"
                      inputId="rfq-detail-pictures"
                      isDisabled={!canEditPictures || isPictureSubmitting}
                      readOnly={!canEditPictures}
                      maxFiles={config.maxRfqPictures}
                      isMultiple
                      isError={false}
                      files={pictureResources.map((picture) => getRFQFileUrl(picture))}
                      onError={() => undefined}
                      onDeleted={handleDeletePicture}
                      onSuccess={(files) => {
                        void handleUploadPictures(files);
                      }}
                      fileUploader={FileUploader}
                    />
                  </GridTextField>
                  <GridTextField item xs={12}>
                    <Typography variant="subtitle1" fontWeight={600}>
                      ไฟล์แนบ
                    </Typography>
                  </GridTextField>
                  <GridTextField item xs={12}>
                    {isAttachmentUploadVisible ? (
                      <ImageFileUploaderWrapper
                        id="rfq-detail-attachment-uploader"
                        inputId="rfq-detail-attachments"
                        isDisabled={!isAllowUploadAttachment || isPictureSubmitting}
                        readOnly={!isAllowUploadAttachment}
                        isMultiple
                        isError={false}
                        files={[]}
                        onError={() => undefined}
                        onDeleted={() => undefined}
                        onSuccess={(files) => {
                          void handleUploadAttachments(files);
                        }}
                        fileUploader={AttachmentFileUploader}
                      />
                    ) : null}
                  </GridTextField>
                  <GridTextField item xs={12}>
                    {attachmentResources.length ? (
                      <Stack spacing={1.25}>
                        {attachmentResources.map((attachment, index) => (
                          <Stack
                            key={`${attachment.id}-${index}`}
                            direction="row"
                            spacing={1}
                            alignItems="center"
                            justifyContent="space-between"
                            sx={{
                              px: 1.5,
                              py: 1.25,
                              border: `1px solid ${BRAND_COLORS.sand}`,
                              borderRadius: 2,
                              backgroundColor: BRAND_COLORS.ivory
                            }}>
                            <Stack spacing={0.25} sx={{ minWidth: 0 }}>
                              <Typography fontWeight={600} noWrap>
                                {getRFQFileName(attachment, index)}
                              </Typography>
                              {attachment.updatedDate ? (
                                <Typography variant="caption" color="text.secondary">
                                  {dayjs(attachment.updatedDate).format('DD/MM/YYYY HH:mm')}
                                </Typography>
                              ) : null}
                            </Stack>
                            <Button
                              component="a"
                              href={getRFQFileUrl(attachment)}
                              target="_blank"
                              rel="noreferrer"
                              variant="outlined"
                              sx={outlinedActionButtonSx}>
                              เปิดไฟล์
                            </Button>
                          </Stack>
                        ))}
                      </Stack>
                    ) : (
                      <Box
                        sx={{
                          border: `1px dashed ${BRAND_COLORS.sand}`,
                          borderRadius: 3,
                          py: 3,
                          px: 2,
                          textAlign: 'center',
                          backgroundColor: BRAND_UI.sandTint
                        }}>
                        <Typography variant="body2" color="text.secondary">
                          ยังไม่มีไฟล์แนบ
                        </Typography>
                      </Box>
                    )}
                  </GridTextField>
                </Grid>
              </CollapsibleWrapper>
              <CollapsibleWrapper title="Supplier แนะนำ" defaultExpanded action={null}>
                {isSuggestedQuoteSuppliersFetching ? (
                  <Box sx={{ py: 2, textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">
                      กำลังโหลด Supplier แนะนำ...
                    </Typography>
                  </Box>
                ) : suggestedQuoteSuppliers.length ? (
                  <>
                    <Grid container spacing={1.5}>
                      {visiblePageSuggestedSuppliers.map((supplier) => {
                        const supplierId = supplier.supplierId || supplier.id;
                        const defaultContact = getDefaultContact(supplier);

                        return (
                          <Grid item xs={12} md={6} key={supplierId}>
                            <Box
                              sx={{
                                height: '100%',
                                border: `1px solid ${BRAND_COLORS.green}`,
                                borderRadius: 2,
                                p: 1.5,
                                backgroundColor: BRAND_UI.greenTint
                              }}>
                              <Typography variant="subtitle2" fontWeight={700}>
                                {getSupplierDisplayName(supplier)}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {supplierId || '-'} | {supplier.supplierCode || '-'}
                              </Typography>
                              {defaultContact?.contactName || defaultContact?.contactNumber ? (
                                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                  ผู้ติดต่อ: {defaultContact.contactName || '-'}
                                  {defaultContact.contactNumber
                                    ? ` (${defaultContact.contactNumber})`
                                    : ''}
                                </Typography>
                              ) : null}
                            </Box>
                          </Grid>
                        );
                      })}
                    </Grid>
                    {suggestedQuoteSuppliers.length > 6 ? (
                      <Button
                        size="small"
                        variant="text"
                        onClick={() =>
                          setShowAllPageSuggestedSuppliers((current) => !current)
                        }
                        sx={{
                          mt: 1.5,
                          display: 'flex',
                          mx: 'auto',
                          color: BRAND_COLORS.green
                        }}>
                        {showAllPageSuggestedSuppliers
                          ? 'แสดงน้อยลง'
                          : `แสดงเพิ่มเติม (${suggestedQuoteSuppliers.length - 6})`}
                      </Button>
                    ) : null}
                  </>
                ) : (
                  <Box
                    sx={{
                      border: `1px dashed ${BRAND_COLORS.sand}`,
                      borderRadius: 2,
                      py: 3,
                      textAlign: 'center',
                      backgroundColor: BRAND_UI.sandTint
                    }}>
                    <Typography variant="body2" color="text.secondary">
                      ไม่พบ Supplier แนะนำตาม Product นี้
                    </Typography>
                  </Box>
                )}
              </CollapsibleWrapper>
              {isQuotedStatus ? (
                <>
                  <CollapsibleWrapper title="ตัวเลือกราคา" defaultExpanded action={null}>
                    <Stack spacing={2}>
                      {detailOptions.length ? (
                        detailOptions.map((detail, index) => {
                          const sortedTiers = [...(detail.tiers || [])].sort(
                            (left, right) =>
                              getShippingMethodPrefix(left.shippingMethod).localeCompare(
                                getShippingMethodPrefix(right.shippingMethod)
                              ) || left.sortOrder - right.sortOrder
                          );
                          const sortedTierSplits = [...(detail.tierSplits || [])].sort(
                            (left, right) => left.quantity - right.quantity || left.id - right.id
                          );

                          return (
                            <Box
                              key={detail.id}
                              sx={{
                                border: `1px solid ${BRAND_COLORS.sand}`,
                                borderRadius: 3,
                                overflow: 'hidden',
                                background:
                                  'linear-gradient(180deg, rgba(248,250,252,0.95) 0%, rgba(255,255,255,1) 22%)'
                              }}>
                              <Box
                                sx={{
                                  px: { xs: 2, md: 3 },
                                  py: 2,
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: { xs: 'flex-start', md: 'center' },
                                  gap: 1.5,
                                  flexDirection: { xs: 'column', md: 'row' }
                                }}>
                                <Box>
                                  <Stack direction="row" spacing={1} alignItems="center" useFlexGap>
                                    <Chip
                                      label={`ตัวเลือก ${detail.sortOrder || index + 1}`}
                                      size="small"
                                      sx={{
                                        backgroundColor: '#eef6ff',
                                        color: '#185ea8',
                                        fontWeight: 700
                                      }}
                                    />
                                    <Typography fontWeight={700}>
                                      #{detail.id}:
                                      {formatOptionNameWithPlan(
                                        detail.optionName || `Option ${index + 1}`,
                                        detail.plan
                                      )}
                                    </Typography>
                                  </Stack>
                                  <Stack spacing={0.75} sx={{ mt: 1 }}>
                                    {detail.spec ? (
                                      <Typography variant="body2" color="text.secondary">
                                        {detail.spec}
                                      </Typography>
                                    ) : null}
                                    {detail.remark ? (
                                      <Typography variant="body2" color="text.secondary">
                                        Remark: {detail.remark}
                                      </Typography>
                                    ) : null}
                                    {detail.internalRemark ? (
                                      <Typography variant="body2" color="text.secondary">
                                        Internal Remark: {detail.internalRemark}
                                      </Typography>
                                    ) : null}
                                  </Stack>
                                </Box>
                                <Button
                                  variant="outlined"
                                  size="small"
                                  startIcon={<EditOutlined fontSize="small" />}
                                  onClick={() => handleOpenDetailEditDialog(detail)}
                                  sx={outlinedBlueActionButtonSx}>
                                  แก้ไข
                                </Button>
                              </Box>
                              <Box sx={{ px: { xs: 2, md: 3 }, pb: 2 }}>
                                {sortedTiers.length ? (
                                  <Box sx={{ overflowX: 'auto' }}>
                                    <Table size="small" sx={{ minWidth: 1080 }}>
                                      <TableHead>
                                        <TableRow
                                          sx={{
                                            '& th': {
                                              fontWeight: 700,
                                              backgroundColor: BRAND_UI.sandTint,
                                              whiteSpace: 'nowrap'
                                            }
                                          }}>
                                          <TableCell>MOQ</TableCell>
                                          <TableCell align="right">ราคาสินค้า</TableCell>
                                          <TableCell align="right">ราคาขาย</TableCell>
                                          <TableCell align="center">วิธีการขนส่ง</TableCell>
                                          <TableCell align="right">ค่าขนส่ง</TableCell>
                                          <TableCell align="right">ราคารวม</TableCell>
                                          <TableCell align="right">ค่าคอม</TableCell>
                                          <TableCell align="center">Action</TableCell>
                                        </TableRow>
                                      </TableHead>
                                      <TableBody>
                                        {sortedTiers.map((tier) => (
                                          <TableRow
                                            key={tier.id}
                                            sx={{
                                              '&:last-child td': { borderBottom: 0 }
                                            }}>
                                            <TableCell sx={{ fontWeight: 600 }}>
                                              {formatQuantity(tier.quantity)}
                                            </TableCell>
                                            <TableCell align="right">
                                              {formatPrice(tier.productPrice, tier.currency)}
                                            </TableCell>
                                            <TableCell align="right" />
                                            <TableCell align="center">
                                              {getShippingMethodLabel(tier.shippingMethod)}
                                            </TableCell>
                                            <TableCell align="right">
                                              {formatPrice(tier.shippingCost, tier.currency)}
                                            </TableCell>
                                            <TableCell
                                              align="right"
                                              sx={{ fontWeight: 700, color: BRAND_COLORS.green }}>
                                              {formatPrice(tier.totalPrice, tier.currency)}
                                            </TableCell>
                                            <TableCell align="right">
                                              {tier.commission + '%'}
                                            </TableCell>
                                            <TableCell align="center">
                                              <IconButton
                                                size="small"
                                                onClick={() =>
                                                  handleOpenTierEditDialog(detail, tier)
                                                }
                                                sx={{
                                                  border: `1px solid ${BRAND_COLORS.sand}`,
                                                  borderRadius: 2
                                                }}>
                                                <EditOutlined fontSize="small" />
                                              </IconButton>
                                            </TableCell>
                                          </TableRow>
                                        ))}
                                      </TableBody>
                                    </Table>
                                  </Box>
                                ) : sortedTierSplits.length ? (
                                  <Box sx={{ overflowX: 'auto' }}>
                                    <Table size="small" sx={{ minWidth: 1080 }}>
                                      <TableHead>
                                        <TableRow
                                          sx={{
                                            '& th': {
                                              fontWeight: 700,
                                              backgroundColor: BRAND_UI.sandTint,
                                              whiteSpace: 'nowrap'
                                            }
                                          }}>
                                          <TableCell>MOQ</TableCell>
                                          <TableCell align="right">ราคาสินค้า</TableCell>
                                          <TableCell align="right">ราคาขาย</TableCell>
                                          <TableCell align="center">วิธีการขนส่ง</TableCell>
                                          <TableCell align="right">ค่าขนส่ง</TableCell>
                                          <TableCell align="right">ราคารวม</TableCell>
                                          <TableCell align="right">ค่าคอม</TableCell>
                                          <TableCell align="center">Action</TableCell>
                                        </TableRow>
                                      </TableHead>
                                      <TableBody>
                                        {sortedTierSplits.map((tierSplit) => (
                                          <TableRow
                                            key={tierSplit.id}
                                            sx={{ '&:last-child td': { borderBottom: 0 } }}>
                                            <TableCell sx={{ fontWeight: 600 }}>
                                              {formatQuantity(tierSplit.quantity)}
                                            </TableCell>
                                            <TableCell align="right">
                                              {formatPrice(tierSplit.productPrice, tierSplit.currency)}
                                            </TableCell>
                                            <TableCell align="right">
                                              {formatPrice(tierSplit.sellPrice, tierSplit.currency)}
                                            </TableCell>
                                            <TableCell align="center">
                                              {getShippingMethodLabel(tierSplit.shippingMethod)}
                                            </TableCell>
                                            <TableCell align="right">
                                              {formatPrice(
                                                tierSplit.shippingCost,
                                                tierSplit.currency
                                              )}
                                            </TableCell>
                                            <TableCell
                                              align="right"
                                              sx={{ fontWeight: 700, color: BRAND_COLORS.green }}>
                                              {formatPrice(tierSplit.totalPrice, tierSplit.currency)}
                                            </TableCell>
                                            <TableCell align="right">
                                              {formatPercent(tierSplit.commission)}
                                            </TableCell>
                                            <TableCell align="center">
                                              <IconButton
                                                size="small"
                                                onClick={() =>
                                                  handleOpenTierSplitEditDialog(detail, tierSplit)
                                                }
                                                sx={{
                                                  border: `1px solid ${BRAND_COLORS.sand}`,
                                                  borderRadius: 2
                                                }}>
                                                <EditOutlined fontSize="small" />
                                              </IconButton>
                                            </TableCell>
                                          </TableRow>
                                        ))}
                                      </TableBody>
                                    </Table>
                                  </Box>
                                ) : (
                                  <Box
                                    sx={{
                                      border: `1px dashed ${BRAND_COLORS.sand}`,
                                      borderRadius: 3,
                                      py: 3,
                                      px: 2,
                                      textAlign: 'center',
                                      backgroundColor: BRAND_UI.sandTint
                                    }}>
                                    <Typography variant="body2" color="text.secondary">
                                      ยังไม่มีช่วงราคาในตัวเลือกนี้
                                    </Typography>
                                  </Box>
                                )}
                              </Box>
                            </Box>
                          );
                        })
                      ) : (
                        <Box
                          sx={{
                            border: `1px dashed ${BRAND_COLORS.sand}`,
                            borderRadius: 3,
                            py: 4,
                            px: 2,
                            textAlign: 'center',
                            backgroundColor: BRAND_UI.sandTint
                          }}>
                          <Typography variant="body1" fontWeight={600}>
                            ยังไม่มีข้อมูลตัวเลือกราคา
                          </Typography>
                        </Box>
                      )}
                    </Stack>
                  </CollapsibleWrapper>
                  <CollapsibleWrapper title="รายละเอียดเพิ่มเติม" defaultExpanded action={null}>
                    <Stack spacing={1.5}>
                      <Stack direction="row" justifyContent="flex-end" spacing={1}>
                        {!isAdditionalCostsEditing ? (
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<EditOutlined fontSize="small" />}
                            onClick={handleStartEditAdditionalCosts}
                            sx={outlinedBlueActionButtonSx}>
                            แก้ไขรายละเอียด
                          </Button>
                        ) : (
                          <>
                            <Stack direction="row" spacing={1}>
                              <Button size="small" startIcon={<AddComment />}
                                onClick={handleAddAdditionalCost}>
                                เพิ่มรายละเอียด
                              </Button>
                              <Button size="small" onClick={() => {
                                setDraftAdditionalCosts([]);
                                setIsAdditionalCostsEditing(false);
                              }}>
                                ยกเลิก
                              </Button>
                              <Button
                                size="small"
                                variant="contained"
                                onClick={() => void handleSaveAdditionalCosts()}
                                disabled={isPictureSubmitting}>
                                บันทึก
                              </Button>
                            </Stack>
                          </>
                        )}
                      </Stack>
                      {isAdditionalCostsEditing ? (
                        <Stack spacing={1}>
                          {draftAdditionalCosts.map((item) => (
                            <Grid container spacing={1} key={item.id} alignItems="center">
                              <Grid item xs={12} md={5}>
                                <TextField fullWidth size="small" label="Name" value={item.description}
                                  onChange={(event) => handleDraftAdditionalCostChange(item.id, 'description', event.target.value)} />
                              </Grid>
                              <Grid item xs={12} md={3}>
                                <TextField fullWidth size="small" label="Value" value={item.value}
                                  onChange={(event) => handleDraftAdditionalCostChange(item.id, 'value', event.target.value)} />
                              </Grid>
                              <Grid item xs={12} md={3}>
                                <TextField fullWidth size="small" label="Unit" value={item.unit}
                                  onChange={(event) => handleDraftAdditionalCostChange(item.id, 'unit', event.target.value)} />
                              </Grid>
                              <Grid item xs={12} md={1}>
                                <Stack direction="row" spacing={0.5} justifyContent="center">
                                  <IconButton color="error" onClick={() => handleDeleteDraftAdditionalCost(item.id)}>
                                    <DeleteOutline />
                                  </IconButton>
                                  {/* {!hasSampleCostDetail && /ตีตัวอย่าง|ตัวอย่าง|sample/i.test(item.description) ? (
                                    <IconButton
                                      color="primary"
                                      title="ยังไม่มี RFQ Detail ประเภทค่าตีตัวอย่าง"
                                      aria-label="ยังไม่มี RFQ Detail ประเภทค่าตีตัวอย่าง">
                                      <RepeatOne />
                                    </IconButton>
                                  ) : null} */}
                                </Stack>
                              </Grid>
                            </Grid>
                          ))}
                        </Stack>
                      ) : additionalCosts.length ? (
                        <Box
                          sx={{
                            border: `1px solid ${BRAND_COLORS.sand}`,
                            borderRadius: 3,
                            overflow: 'hidden',
                            backgroundColor: BRAND_COLORS.ivory
                          }}>
                          <Table size="small">
                            <TableHead>
                              <TableRow
                                sx={{
                                  '& th': {
                                    fontWeight: 700,
                                    backgroundColor: BRAND_UI.sandTint,
                                    whiteSpace: 'nowrap'
                                  }
                                }}>
                                <TableCell align="center" width="40%">
                                  Name
                                </TableCell>
                                <TableCell>Description</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {additionalCosts.map((additionalCost) => (
                                <TableRow
                                  key={additionalCost.id}
                                  sx={{
                                    '&:last-child td': { borderBottom: 0 }
                                  }}>
                                  <TableCell sx={{ fontWeight: 600 }}>
                                    {additionalCost.description || '-'}
                                  </TableCell>
                                  <TableCell>
                                    {formatAdditionalCostValue(
                                      additionalCost.value,
                                      additionalCost.unit
                                    )}
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </Box>
                      ) : (
                        <Box
                          sx={{
                            border: `1px dashed ${BRAND_COLORS.sand}`,
                            borderRadius: 3,
                            py: 3,
                            px: 2,
                            textAlign: 'center',
                            backgroundColor: BRAND_UI.sandTint
                          }}>
                          <Typography variant="body2" color="text.secondary">
                            ยังไม่มีรายละเอียดเพิ่มเติม
                          </Typography>
                        </Box>
                      )}
                    </Stack>
                  </CollapsibleWrapper>
                </>
              ) : null}
              <CollapsibleWrapper title="Supplier Quote" defaultExpanded action={null}>
                <SupplierQuoteSection
                  quotes={supplierQuotes}
                  editingQuoteId={inlineEditingSupplierQuoteId}
                  quoteDraftDetails={quoteDraftDetails}
                  quoteDraftPackages={quoteDraftPackages}
                  quoteDraftAdditionalCosts={quoteDraftAdditionalCosts}
                  quoteDraftLeadTimes={quoteDraftLeadTimes}
                  quoteDraftPackageError={quoteDraftPackageError}
                  quoteDraftErrors={quoteDraftErrors}
                  quoteDraftLeadTimeErrors={quoteDraftLeadTimeErrors}
                  isSubmitting={isSupplierQuoteSubmitting || isDeletingSupplierQuote}
                  notifyingQuoteId={notifyingQuoteId}
                  onEditQuote={handleOpenSupplierQuoteEditDialog}
                  onCreateRevision={handleCreateSupplierQuoteRevision}
                  onSendNotification={handleSendSupplierQuoteNotification}
                  onDeleteQuote={handleRequestDeleteSupplierQuote}
                  onCancelEditQuote={handleCancelInlineSupplierQuoteEdit}
                  onSaveEditQuote={handleRequestSaveSupplierQuote}
                  onCopyDetail={handleCopyQuoteDetail}
                  onDetailChange={handleQuoteDetailChange}
                  onDeleteDetail={handleRequestDeleteQuoteDetail}
                  onAddPackage={handleAddQuotePackage}
                  onPackageChange={handleQuotePackageChange}
                  onDeletePackage={handleDeleteQuotePackage}
                  onTierChange={handleQuoteTierChange}
                  onAddAdditionalCost={handleAddQuoteAdditionalCost}
                  onAdditionalCostChange={handleQuoteAdditionalCostChange}
                  onAddLeadTime={handleAddQuoteLeadTime}
                  onLeadTimeChange={handleQuoteLeadTimeChange}
                  onDeleteLeadTime={handleDeleteQuoteLeadTime}
                  currencyOptions={currencyOptions}
                  leadTimeOptions={leadTimeOptions}
                  formatQuantity={formatQuantity}
                  formatPrice={formatPrice}
                  formatSupplierQuoteAdditionalCost={formatSupplierQuoteAdditionalCost}
                  formatSupplierQuoteLeadTime={formatSupplierQuoteLeadTime}
                  getSupplierDisplayName={getSupplierDisplayName}
                />
              </CollapsibleWrapper>
              <CollapsibleWrapper title="หมายเหตุสำหรับจัดซื้อ" defaultExpanded action={null}>
                {rfq?.procurementRemarks?.length ? (
                  <Stack spacing={1.5}>
                    {rfq.procurementRemarks.map((procurementRemark, index) => (
                      <Box
                        key={`${procurementRemark.createdDate || 'remark'}-${index}`}
                        sx={{
                          border: `1px solid ${BRAND_COLORS.sand}`,
                          borderRadius: 2,
                          p: 2,
                          backgroundColor: BRAND_COLORS.ivory
                        }}>
                        <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                          {procurementRemark.remark}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          display="block"
                          sx={{ mt: 1 }}>
                          {procurementRemark.createdBy || '-'}
                          {procurementRemark.createdDate
                            ? ` • ${dayjs(procurementRemark.createdDate).format(
                              'DD/MM/YYYY HH:mm'
                            )}`
                            : ''}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>
                ) : (
                  <Box
                    sx={{
                      border: `1px dashed ${BRAND_COLORS.sand}`,
                      borderRadius: 3,
                      py: 4,
                      px: 2,
                      textAlign: 'center',
                      backgroundColor: BRAND_UI.sandTint
                    }}>
                    <Typography variant="body1" fontWeight={600}>
                      ยังไม่มีหมายเหตุสำหรับจัดซื้อ
                    </Typography>
                  </Box>
                )}
              </CollapsibleWrapper>
              <CollapsibleWrapper title="Detail History" defaultExpanded={false} action={null}>
                {isDetailHistoryFetching ? (
                  <Box
                    sx={{
                      border: `1px dashed ${BRAND_COLORS.sand}`,
                      borderRadius: 3,
                      py: 4,
                      px: 2,
                      textAlign: 'center',
                      backgroundColor: BRAND_UI.sandTint
                    }}>
                    <Typography variant="body1" fontWeight={600}>
                      กำลังโหลดประวัติชุดตัวเลือกราคา
                    </Typography>
                  </Box>
                ) : detailHistoryGroups.length ? (
                  <Stack spacing={2}>
                    {detailHistoryGroups.map((group) => (
                      <Box
                        key={group.detailSetNo}
                        sx={{
                          border: `1px solid ${BRAND_COLORS.sand}`,
                          borderRadius: 3,
                          overflow: 'hidden',
                          backgroundColor: BRAND_COLORS.ivory
                        }}>
                        <Box
                          sx={{
                            px: 2,
                            py: 1.5,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 2,
                            backgroundColor: BRAND_UI.sandTint,
                            borderBottom: `1px solid ${BRAND_COLORS.sand}`
                          }}>
                          <Box>
                            <Typography variant="subtitle2" fontWeight={700}>
                              ชุด history #{group.detailSetNo}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {group.records.length} detail
                            </Typography>
                          </Box>
                          <IconButton
                            size="small"
                            onClick={() => toggleDetailHistoryGroup(group.detailSetNo)}
                            aria-label={
                              collapsedDetailHistoryGroupIds[group.detailSetNo]
                                ? 'ขยาย history'
                                : 'ย่อ history'
                            }>
                            {collapsedDetailHistoryGroupIds[group.detailSetNo] ? (
                              <ExpandMore fontSize="small" />
                            ) : (
                              <ExpandLess fontSize="small" />
                            )}
                          </IconButton>
                        </Box>
                        <Collapse
                          in={!collapsedDetailHistoryGroupIds[group.detailSetNo]}
                          timeout="auto"
                          unmountOnExit>
                          <Stack spacing={2} sx={{ p: 2 }}>
                            {group.records.map((record) => {
                              const snapshot = record.snapshot;
                              const tiers = snapshot?.tiers || [];
                              const tierSplits = snapshot?.tierSplits || [];
                              return (
                                <Box
                                  key={record.id}
                                  sx={{
                                    border: `1px solid ${BRAND_COLORS.sand}`,
                                    borderRadius: 2,
                                    p: 2,
                                    backgroundColor: BRAND_COLORS.ivory
                                  }}>
                                  <Stack spacing={1.5}>
                                    <Stack
                                      direction="row"
                                      justifyContent="space-between"
                                      spacing={2}
                                      flexWrap="wrap">
                                      <Box>
                                        <Typography variant="body1" fontWeight={700}>
                                          {formatOptionNameWithPlan(
                                            snapshot?.optionName || record.optionName || '-',
                                            snapshot?.plan || record.plan
                                          )}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                          {snapshot?.archivedBy || record.archivedBy || '-'}{' '}
                                          {snapshot?.archivedAt || record.archivedAt
                                            ? `• ${dayjs(
                                              snapshot?.archivedAt || record.archivedAt
                                            ).format('DD/MM/YYYY HH:mm')}`
                                            : ''}
                                        </Typography>
                                      </Box>
                                      <Typography variant="caption" color="text.secondary">
                                        Spec ล่าสุด: {snapshot?.spec || record.spec || '-'}
                                      </Typography>
                                    </Stack>
                                    <Typography variant="body2" color="text.secondary">
                                      {snapshot?.remark || record.remark || '-'}
                                    </Typography>
                                    {(snapshot?.internalRemark || record.internalRemark) ? (
                                      <Typography variant="body2" color="text.secondary">
                                        Internal Remark: {snapshot?.internalRemark || record.internalRemark}
                                      </Typography>
                                    ) : null}
                                    {tiers.length ? (
                                      <Table size="small">
                                        <TableHead>
                                          <TableRow
                                            sx={{
                                              '& th': {
                                                fontWeight: 700,
                                                backgroundColor: BRAND_UI.sandTint,
                                                whiteSpace: 'nowrap'
                                              }
                                            }}>
                                            <TableCell>MOQ</TableCell>
                                            <TableCell>ราคาสินค้า</TableCell>
                                            <TableCell>ค่าคอม</TableCell>
                                            <TableCell>รวมทางรถ</TableCell>
                                            <TableCell>รวมทางเรือ</TableCell>
                                          </TableRow>
                                        </TableHead>
                                        <TableBody>
                                          {tiers.map((tier) => (
                                            <TableRow key={tier.sourceTierId ?? tier.sortOrder}>
                                              <TableCell>{tier.quantity ?? '-'}</TableCell>
                                              <TableCell>{tier.productPrice ?? '-'}</TableCell>
                                              <TableCell>{tier.commission ?? '-'}</TableCell>
                                              <TableCell>{tier.landTotalPrice ?? '-'}</TableCell>
                                              <TableCell>{tier.seaTotalPrice ?? '-'}</TableCell>
                                            </TableRow>
                                          ))}
                                        </TableBody>
                                      </Table>
                                    ) : null}
                                    {tierSplits.length ? (
                                      <Table size="small">
                                        <TableHead>
                                          <TableRow
                                            sx={{
                                              '& th': {
                                                fontWeight: 700,
                                                backgroundColor: BRAND_UI.sandTint,
                                                whiteSpace: 'nowrap'
                                              }
                                            }}>
                                            <TableCell>MOQ Split</TableCell>
                                            <TableCell>ราคาสินค้า</TableCell>
                                            <TableCell>ราคาขาย</TableCell>
                                            <TableCell>ค่าคอม</TableCell>
                                            <TableCell>ค่าส่งทางรถ</TableCell>
                                            <TableCell>ค่าส่งทางเรือ</TableCell>
                                          </TableRow>
                                        </TableHead>
                                        <TableBody>
                                          {tierSplits.map((tierSplit) => (
                                            <TableRow
                                              key={
                                                tierSplit.sourceTierSplitId ?? tierSplit.quantity
                                              }>
                                              <TableCell>{tierSplit.quantity ?? '-'}</TableCell>
                                              <TableCell>{tierSplit.productPrice ?? '-'}</TableCell>
                                              <TableCell>{tierSplit.sellPrice ?? '-'}</TableCell>
                                              <TableCell>{tierSplit.commission ?? '-'}</TableCell>
                                              <TableCell>
                                                {tierSplit.landFreightCost ?? '-'}
                                              </TableCell>
                                              <TableCell>
                                                {tierSplit.seaFreightCost ?? '-'}
                                              </TableCell>
                                            </TableRow>
                                          ))}
                                        </TableBody>
                                      </Table>
                                    ) : null}
                                  </Stack>
                                </Box>
                              );
                            })}
                          </Stack>
                        </Collapse>
                      </Box>
                    ))}
                  </Stack>
                ) : (
                  <Box
                    sx={{
                      border: `1px dashed ${BRAND_COLORS.sand}`,
                      borderRadius: 3,
                      py: 4,
                      px: 2,
                      textAlign: 'center',
                      backgroundColor: BRAND_UI.sandTint
                    }}>
                    <Typography variant="body1" fontWeight={600}>
                      ยังไม่มีประวัติชุดตัวเลือกราคา
                    </Typography>
                  </Box>
                )}
              </CollapsibleWrapper>
            </>
          </TabPanel>

          <TabPanel value="history" currentTab={tab}>
            <Wrapper>
              <ActivityHistoryTimeline records={activityHistory} />
            </Wrapper>
          </TabPanel>
        </Stack>
      </Wrapper>
      <Dialog
        open={visibleDetailEditDialog}
        onClose={handleCloseDetailEditDialog}
        fullWidth
        maxWidth="md">
        <DialogTitle>แก้ไข Option</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Option Name"
                value={detailEditDraft?.optionName || ''}
                onChange={(event) =>
                  handleDetailEditDraftChange('optionName', event.target.value)
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Plan"
                value={detailEditDraft?.plan || ''}
                onChange={(event) => handleDetailEditDraftChange('plan', event.target.value)}
              />
            </Grid>
            <TextField
              fullWidth
              multiline
              minRows={3}
              label="Spec"
              value={detailEditDraft?.spec || ''}
              onChange={(event) => handleDetailEditDraftChange('spec', event.target.value)}
              required
            />
            <TextField
              fullWidth
              multiline
              minRows={3}
              label="Remark"
              value={detailEditDraft?.remark || ''}
              onChange={(event) => handleDetailEditDraftChange('remark', event.target.value)}
            />
            <TextField
              fullWidth
              multiline
              minRows={3}
              label="หมายเหตุสำหรับภายในองค์กร"
              value={detailEditDraft?.internalRemark || ''}
              onChange={(event) =>
                handleDetailEditDraftChange('internalRemark', event.target.value)
              }
            />
            <TextField
              fullWidth
              multiline
              minRows={4}
              label="Recommend"
              value={detailEditDraft?.recommend || ''}
              onChange={(event) => handleDetailEditDraftChange('recommend', event.target.value)}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDetailEditDialog}>{t('button.cancel')}</Button>
          <Button className="btn-indigo-blue" onClick={handleRequestSaveDetailEdit}>
            {t('button.save')}
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={visibleTierEditDialog}
        onClose={handleCloseTierEditDialog}
        fullWidth
        maxWidth="md">
        <DialogTitle>แก้ไขตัวเลือกราคา</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Typography variant="body2" color="text.secondary">
              {formatOptionNameWithPlan(
                selectedTierForEdit?.detail.optionName ||
                selectedTierSplitForEdit?.detail.optionName ||
                '-',
                selectedTierForEdit?.detail.plan || selectedTierSplitForEdit?.detail.plan
              )}
            </Typography>
            <Grid container spacing={2}>
              <GridTextField item xs={12} sm={4}>
                <TextField
                  fullWidth
                  type="text"
                  label="MOQ"
                  value={tierEditDraft?.quantity || ''}
                  inputProps={{ inputMode: 'numeric' }}
                  onChange={(event) => handleTierEditDraftChange('quantity', event.target.value)}
                />
              </GridTextField>
              <GridTextField item xs={12} sm={4}>
                <TextField
                  fullWidth
                  type="text"
                  required
                  label="ราคาสินค้า"
                  value={tierEditDraft?.productPrice || ''}
                  onChange={(event) =>
                    handleTierEditDraftChange('productPrice', event.target.value)
                  }
                />
              </GridTextField>
              {selectedTierSplitForEdit ? (
                <GridTextField item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    type="text"
                    required
                    label="ราคาขาย"
                    value={tierEditDraft?.sellPrice || ''}
                    onChange={(event) =>
                      handleTierEditDraftChange('sellPrice', event.target.value)
                    }
                  />
                </GridTextField>
              ) : null}
              <GridTextField item xs={12} sm={4}>
                <TextField
                  fullWidth
                  type="text"
                  label="Commission"
                  value={tierEditDraft?.commission || ''}
                  onChange={(event) => handleTierEditDraftChange('commission', event.target.value)}
                />
              </GridTextField>
              <GridTextField item xs={12} sm={4}>
                <TextField
                  select
                  fullWidth
                  label="Currency"
                  value={tierEditDraft?.currency || ''}
                  onChange={(event) => handleTierEditDraftChange('currency', event.target.value)}
                  sx={{
                    '& .MuiSelect-select': {
                      fontSize: '0.875rem'
                    }
                  }}>
                  {currencyOptions.map((option: SystemConfig) => (
                    <MenuItem key={option.code} value={option.code}>
                      {getNamedCodeValueLabel(option)}
                    </MenuItem>
                  ))}
                </TextField>
              </GridTextField>
              <GridTextField item xs={12} sm={4}>
                {selectedTierSplitForEdit ? (
                  <TextField
                    fullWidth
                    label="วิธีการขนส่ง"
                    value={getShippingMethodLabel(tierEditDraft?.shippingMethod)}
                    InputProps={{ readOnly: true }}
                  />
                ) : (
                  <TextField
                    fullWidth
                    select
                    label="วิธีการขนส่ง"
                    value={tierEditDraft?.shippingMethod || 'LAND'}
                    onChange={(event) =>
                      handleTierEditDraftChange('shippingMethod', event.target.value)
                    }>
                    <MenuItem value="LAND">{getShippingMethodLabel('LAND')}</MenuItem>
                    <MenuItem value="SEA">{getShippingMethodLabel('SEA')}</MenuItem>
                  </TextField>
                )}
              </GridTextField>
              <GridTextField item xs={12} sm={4}>
                <TextField
                  fullWidth
                  type="text"
                  label="ค่าขนส่ง"
                  value={tierEditDraft?.shippingCost || ''}
                  onChange={(event) =>
                    handleTierEditDraftChange('shippingCost', event.target.value)
                  }
                />
              </GridTextField>
              <GridTextField item xs={12} sm={4}>
                <TextField
                  fullWidth
                  type="text"
                  label="ราคารวม"
                  value={tierEditDraft?.totalPrice || ''}
                  InputProps={{ readOnly: Boolean(selectedTierSplitForEdit) }}
                  onChange={(event) =>
                    handleTierEditDraftChange('totalPrice', event.target.value)
                  }
                />
              </GridTextField>
            </Grid>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseTierEditDialog}>{t('button.cancel')}</Button>
          <Button className="btn-indigo-blue" onClick={handleRequestSaveTierEdit}>
            {t('button.save')}
          </Button>
        </DialogActions>
      </Dialog>
      <ConfirmDialog
        open={visibleDetailEditConfirmDialog}
        title="ยืนยันแก้ไข Option"
        message={`คุณยืนยันแก้ไข Option ${selectedDetailForEdit?.optionName || ''} ใช่หรือไม่`}
        confirmText={t('button.confirm')}
        cancelText={t('button.cancel')}
        isShowCancelButton
        isShowConfirmButton
        onConfirm={handleConfirmSaveDetailEdit}
        onCancel={() => setVisibleDetailEditConfirmDialog(false)}
      />
      <ConfirmDialog
        open={visibleTierEditConfirmDialog}
        title="ยืนยันแก้ไขตัวเลือกราคา"
        message={`คุณยืนยันแก้ไข MOQ ${formatQuantity(
          selectedTierForEdit?.tier.quantity || selectedTierSplitForEdit?.tierSplit.quantity
        )} ของ ${selectedTierForEdit?.detail.optionName || selectedTierSplitForEdit?.detail.optionName || 'option นี้'
          } ใช่หรือไม่`}
        confirmText={t('button.confirm')}
        cancelText={t('button.cancel')}
        isShowCancelButton
        isShowConfirmButton
        onConfirm={handleConfirmSaveTierEdit}
        onCancel={() => setVisibleTierEditConfirmDialog(false)}
      />
      <ConfirmDialog
        open={visibleAcceptWorkConfirmationDialog}
        title="ยืนยันรับงาน"
        message="คุณยืนยันการรับงาน RFQ นี้ใช่หรือไม่"
        confirmText={t('button.confirm')}
        cancelText={t('button.cancel')}
        isShowCancelButton
        isShowConfirmButton
        onConfirm={handleConfirmAcceptWork}
        onCancel={() => setVisibleAcceptWorkConfirmationDialog(false)}
      />
      <ConfirmDialog
        open={visibleConfirmationDialog}
        title={t('rfqManagement.message.confirmUpdateTitle')}
        message={t('rfqManagement.message.confirmUpdateMsg')}
        confirmText={t('button.confirm')}
        cancelText={t('button.cancel')}
        isShowCancelButton
        isShowConfirmButton
        onConfirm={handleConfirmSave}
        onCancel={() => setVisibleConfirmationDialog(false)}
      />
      <ConfirmDialog
        open={visibleRfqNotFoundDialog}
        title="ไม่พบข้อมูล RFQ"
        message="ไม่พบข้อมูล RFQ"
        confirmText={t('button.close')}
        isShowCancelButton={false}
        isShowConfirmButton
        onConfirm={() => history.push(ROUTE_PATHS.RFQ_MANAGEMENT)}
      />
      <Dialog
        open={visibleUrgentDetailDialog}
        onClose={() => {
          setVisibleUrgentDetailDialog(false);
          setUrgentRejectReason('');
        }}
        fullWidth
        maxWidth="sm">
        <DialogTitle>รายละเอียดคำขอเร่งด่วน</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <TextField
              fullWidth
              label="สถานะคำขอเร่งด่วน"
              value={
                rfq?.urgentApproval?.status === 'APPROVED'
                  ? 'เร่งด่วนอนุมัติแล้ว'
                  : rfq?.urgentApproval?.status === 'REJECTED'
                    ? 'คำขอเร่งด่วนไม่อนุมัติ'
                    : 'เร่งด่วนรออนุมัติ'
              }
              InputLabelProps={{ shrink: true }}
              InputProps={{ readOnly: true }}
            />
            <TextField
              fullWidth
              multiline
              minRows={3}
              label="เหตุผลที่ขอ"
              value={rfq?.urgentApproval?.requestReason || '-'}
              InputLabelProps={{ shrink: true }}
              InputProps={{ readOnly: true }}
            />
            <TextField
              fullWidth
              multiline
              minRows={3}
              label="เหตุผลที่ถูกปฏิเสธ"
              value={
                hasRole(ROLES.SUPER_ADMIN) && rfq?.urgentApproval?.status === 'PENDING'
                  ? urgentRejectReason
                  : rfq?.urgentApproval?.rejectReason || '-'
              }
              onChange={(event) => setUrgentRejectReason(event.target.value)}
              InputLabelProps={{ shrink: true }}
              InputProps={{
                readOnly: !(
                  hasRole(ROLES.SUPER_ADMIN) && rfq?.urgentApproval?.status === 'PENDING'
                )
              }}
              helperText={
                hasRole(ROLES.SUPER_ADMIN) && rfq?.urgentApproval?.status === 'PENDING'
                  ? 'จำเป็นต้องกรอกเมื่อกดไม่อนุมัติ'
                  : undefined
              }
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          {hasRole(ROLES.SUPER_ADMIN) && rfq?.urgentApproval?.status === 'PENDING' ? (
            <>
              <Button className="btn-crimson-red" onClick={() => void handleRejectUrgent()}>
                ไม่อนุมัติเร่งด่วน
              </Button>
              <Button className="btn-indigo-blue" onClick={() => void handleApproveUrgent()}>
                อนุมัติเร่งด่วน
              </Button>
            </>
          ) : null}
          <Button onClick={() => setVisibleUrgentDetailDialog(false)}>{t('button.close')}</Button>
        </DialogActions>
      </Dialog>
      <ConfirmDialog
        open={visibleDetailSaveConfirmationDialog}
        title="ยืนยันบันทึกตัวเลือกราคา"
        message="คุณยืนยันบันทึกตัวเลือกราคาที่เพิ่มใหม่ทั้งหมดใช่หรือไม่"
        confirmText={t('button.confirm')}
        cancelText={t('button.cancel')}
        isShowCancelButton
        isShowConfirmButton
        onConfirm={handleConfirmSaveAllDraftDetails}
        onCancel={() => setVisibleDetailSaveConfirmationDialog(false)}
      />
      <ConfirmDialog
        open={Boolean(selectedDetailToDelete)}
        title="ยืนยันลบตัวเลือกราคา"
        message={`คุณยืนยันลบ ${selectedDetailToDelete?.optionName || 'ตัวเลือกราคา'} ใช่หรือไม่`}
        confirmText={t('button.confirm')}
        cancelText={t('button.cancel')}
        isShowCancelButton
        isShowConfirmButton
        onConfirm={handleDeleteDetail}
        onCancel={() => setSelectedDetailToDelete(null)}
      />
      <ConfirmDialog
        open={Boolean(selectedAdditionalCostToDelete)}
        title="ยืนยันลบรายละเอียดเพิ่มเติม"
        message={`คุณยืนยันลบ ${selectedAdditionalCostToDelete?.description || 'รายละเอียดเพิ่มเติม'
          } ใช่หรือไม่`}
        confirmText={t('button.confirm')}
        cancelText={t('button.cancel')}
        isShowCancelButton
        isShowConfirmButton
        onConfirm={handleDeleteAdditionalCost}
        onCancel={() => setSelectedAdditionalCostToDelete(null)}
      />
      <ConfirmDialog
        open={visibleInquiryUpdateConfirmationDialog}
        title={t('priceInquiryManagement.generateInquiry.confirmUpdateTitle')}
        message={t('priceInquiryManagement.generateInquiry.confirmUpdateMsg')}
        confirmText={t('button.confirm')}
        cancelText={t('button.cancel')}
        isShowCancelButton
        isShowConfirmButton
        onConfirm={handleConfirmUpdateInquiry}
        onCancel={() => setVisibleInquiryUpdateConfirmationDialog(false)}
      />
      <FinalPriceQuoteDialog
        open={Boolean(finalPriceQuote)}
        finalPriceQuote={finalPriceQuote}
        rfqId={params.id}
        rfqDetails={rfq?.details || []}
        rfqTypeCode={rfq?.rfqType?.code}
        referenceRfqId={rfq?.referenceRfqId}
        procurementRemarks={rfq?.procurementRemarks || []}
        procurementRemark={finalPriceProcurementRemark}
        finalPriceDraft={finalPriceDraft}
        finalPriceErrors={finalPriceErrors}
        isSubmitting={isFinalPriceSubmitting || isGenerateFinalInquirySubmitting}
        onClose={handleCloseFinalPriceDialog}
        onProcurementRemarkChange={setFinalPriceProcurementRemark}
        onRemarkChange={handleFinalPriceRemarkChange}
        onRecommendChange={handleFinalPriceRecommendChange}
        onCommissionChange={handleFinalPriceCommissionChange}
        onDuplicateSpecialDetail={handleDuplicateSpecialFinalPriceDetail}
        onAddSpecialTier={handleAddSpecialFinalPriceTier}
        onTierChange={handleFinalPriceTierChange}
        onTierCurrencyChange={handleFinalPriceTierCurrencyChange}
        onTierFclChange={handleFinalPriceTierFclChange}
        onTierShareFclChange={handleFinalPriceTierShareFclChange}
        onDetailChange={handleFinalPriceDetailChange}
        onDuplicateDetail={handleDuplicateFinalPriceDetail}
        onDeleteDetail={handleRequestDeleteFinalPriceDetail}
        onDeleteTier={handleDeleteFinalPriceTier}
        onAddAdditionalCost={handleAddFinalPriceAdditionalCost}
        onAdditionalCostChange={handleFinalPriceAdditionalCostChange}
        onDeleteAdditionalCost={handleDeleteFinalPriceAdditionalCost}
        onRequestSave={handleRequestSaveFinalPrice}
        onGenerateMessage={handleGenerateFinalInquiryMessage}
        onTranslateMessage={handleOpenFinalExtractDialog}
        formatPrice={formatPrice}
        currencyOptions={currencyOptions}
        formatSupplierQuoteAdditionalCost={formatSupplierQuoteAdditionalCost}
        getSupplierDisplayName={getSupplierDisplayName}
        t={t}
      />
      <ExtractSupplierQuoteDialog
        open={visibleFinalExtractDialog}
        supplierName={getSupplierDisplayName(finalPriceQuote?.supplier)}
        supplierMessage={finalExtractMessage}
        onSupplierMessageChange={setFinalExtractMessage}
        onClose={handleCloseFinalExtractDialog}
        onExtract={handleFinalExtractSupplierQuote}
        isSubmitting={isFinalExtractSubmitting}
        title={t('priceInquiryManagement.finalExtract.title')}
        helperText={t('priceInquiryManagement.finalExtract.helperText', {
          supplierName: getSupplierDisplayName(finalPriceQuote?.supplier)
        })}
        inputLabel={t('priceInquiryManagement.finalExtract.inputLabel')}
        inputPlaceholder={t('priceInquiryManagement.finalExtract.inputPlaceholder')}
        extractButtonText={t('priceInquiryManagement.finalExtract.button')}
      />
      <ConfirmDialog
        open={visibleFinalPriceConfirmationDialog}
        title="ยืนยัน Final ราคา"
        message={`คุณยืนยัน Final ราคา RFQ นี้ด้วยราคาจาก ${getSupplierDisplayName(
          finalPriceQuote?.supplier
        )} ใช่หรือไม่`}
        confirmText={t('button.confirm')}
        cancelText={t('button.cancel')}
        isShowCancelButton
        isShowConfirmButton
        onConfirm={handleConfirmSaveFinalPrice}
        onCancel={() => setVisibleFinalPriceConfirmationDialog(false)}
      />
      <ConfirmDialog
        open={Boolean(selectedFinalPriceDetailToDelete)}
        title="ยืนยันลบ option"
        message={`คุณยืนยันลบ ${selectedFinalPriceDetailToDelete?.optionName || 'option นี้'
          } ใช่หรือไม่`}
        confirmText={t('button.confirm')}
        cancelText={t('button.cancel')}
        isShowCancelButton
        isShowConfirmButton
        onConfirm={handleConfirmDeleteFinalPriceDetail}
        onCancel={() => setSelectedFinalPriceDetailToDelete(null)}
      />
      <RequestInformationDialog
        open={visibleRequestInformationDialog}
        requestInformation={requestInformationText}
        requestTo={requestInformationTo}
        requestToSales={rfq?.sales || null}
        requestToProcurement={rfq?.procurement || null}
        onRequestInformationChange={setRequestInformationText}
        onRequestToChange={setRequestInformationTo}
        onClose={handleCloseRequestInformationDialog}
        onConfirm={handleConfirmRequestInformation}
        isSubmitting={isRequestInformationSubmitting}
      />
      <AddNoteDialog
        open={visibleAddNoteDialog}
        note={noteText}
        onNoteChange={setNoteText}
        onClose={handleCloseAddNoteDialog}
        onConfirm={handleConfirmAddNote}
        isSubmitting={isAddNoteSubmitting}
      />
      <ViewNoteDialog
        open={visibleViewNoteDialog}
        note={rfq?.note}
        onClose={handleCloseViewNoteDialog}
      />
      <RfqCloseReasonDialog
        open={visibleCloseReasonDetailDialog}
        closeReason={rfq?.closeReason}
        closeRemark={rfq?.closeRemark}
        onClose={() => setVisibleCloseReasonDetailDialog(false)}
      />
      <AddSupplierDialog
        open={visibleAddSupplierDialog}
        supplierSearchInput={supplierSearchInput}
        onSupplierSearchInputChange={setSupplierSearchInput}
        onSearchEnter={() => setSupplierSearchKeyword(supplierSearchInput.trim())}
        onSearch={() => setSupplierSearchKeyword(supplierSearchInput.trim())}
        isSupplierSearchFetching={isSupplierSearchFetching}
        supplierSearchResult={supplierSearchResult}
        suggestedSupplierIds={suggestedSupplierIds}
        onSelectSupplier={(supplier) => {
          const supplierId = supplier.supplierId || supplier.id;
          const isAlreadySuggested = supplierId ? suggestedSupplierIds.has(supplierId) : false;
          if (!isAlreadySuggested) {
            setManuallyAddedSuggestSuppliers((previous) => {
              const nextSupplierId = supplier.supplierId || supplier.id;
              if (
                previous.some((existing) => (existing.supplierId || existing.id) === nextSupplierId)
              ) {
                return previous;
              }

              return [supplier, ...previous];
            });
          }
          handleCloseAddSupplierDialog();
        }}
        onClose={handleCloseAddSupplierDialog}
      />
      <SupplierQuoteDialog
        open={visibleSupplierQuoteDialog}
        supplier={quoteDialogSupplier}
        quote={quoteDialogQuote}
        sampleRefund={quoteDraftSampleRefund}
        onSampleRefundChange={setQuoteDraftSampleRefund}
        quoteSupplierSearchInput={quoteSupplierSearchInput}
        onQuoteSupplierSearchInputChange={setQuoteSupplierSearchInput}
        onQuoteSupplierSearchEnter={() => {
          setQuoteSupplierSearchPage(1);
          setQuoteSupplierSearchKeyword(quoteSupplierSearchInput.trim());
        }}
        onQuoteSupplierSearch={() => {
          setQuoteSupplierSearchPage(1);
          setQuoteSupplierSearchKeyword(quoteSupplierSearchInput.trim());
        }}
        isQuoteSupplierSearchFetching={
          isQuoteSupplierSearchFetching || isSuggestedQuoteSuppliersFetching
        }
        quoteSupplierSearchResult={quoteSupplierSearchResultWithoutSuggestions}
        suggestedSuppliers={suggestedQuoteSuppliers}
        quoteSupplierOptions={quoteSupplierOptions}
        quoteSupplierSearchPagination={quoteSupplierSearchPagination}
        quoteSupplierSearchPage={quoteSupplierSearchPage}
        quoteSupplierSearchPageSize={quoteSupplierSearchPageSize}
        onQuoteSupplierSearchPageChange={setQuoteSupplierSearchPage}
        onQuoteSupplierSearchPageSizeChange={(pageSize) => {
          setQuoteSupplierSearchPage(1);
          setQuoteSupplierSearchPageSize(pageSize);
        }}
        onQuoteSupplierSearchRefetch={refetchQuoteSupplierSearch}
        onOpenNewSupplierDialog={() => setVisibleNewSupplierDialog(true)}
        onOpenExtractSupplierQuoteDialog={handleOpenExtractSupplierQuoteDialog}
        currencyOptions={currencyOptions}
        leadTimeOptions={leadTimeOptions}
        latestSupplierQuoteBySupplierId={latestSupplierQuoteBySupplierId}
        supplierQuoteRevisionCountBySupplierId={supplierQuoteRevisionCountBySupplierId}
        onSelectSupplier={handleSelectQuoteSupplier}
        onChangeSupplier={() => {
          setQuoteDialogSupplier(null);
          setQuoteDialogQuote(null);
          setQuoteDraftDetails([]);
          setQuoteDraftPackages([]);
          setQuoteDraftAdditionalCosts([]);
          setQuoteDraftLeadTimes([]);
          setQuoteDraftErrors({});
          setQuoteDraftLeadTimeErrors({});
          setQuoteDraftPackageError(null);
        }}
        quoteDraftDetails={quoteDraftDetails}
        quoteDraftPackages={quoteDraftPackages}
        quoteDraftAdditionalCosts={quoteDraftAdditionalCosts}
        quoteDraftLeadTimes={quoteDraftLeadTimes}
        procurementRemark={procurementRemark}
        procurementRemarks={rfq?.procurementRemarks || []}
        onProcurementRemarkChange={setProcurementRemark}
        quoteDraftPackageError={quoteDraftPackageError}
        quoteDraftErrors={quoteDraftErrors}
        quoteDraftLeadTimeErrors={quoteDraftLeadTimeErrors}
        onAddDetail={handleAddQuoteDetail}
        onCopyDetail={handleCopyQuoteDetail}
        onDeleteDetail={handleRequestDeleteQuoteDetail}
        onDetailChange={handleQuoteDetailChange}
        onDetailSupplierChange={handleQuoteDetailSupplierChange}
        onAddPackage={handleAddQuotePackage}
        onPackageChange={handleQuotePackageChange}
        onDeletePackage={handleDeleteQuotePackage}
        onAddTier={handleAddQuoteTier}
        onTierChange={handleQuoteTierChange}
        onDeleteTier={handleDeleteQuoteTier}
        onAddAdditionalCost={handleAddQuoteAdditionalCost}
        onAdditionalCostChange={handleQuoteAdditionalCostChange}
        onDeleteAdditionalCost={handleDeleteAdditionalCost}
        onAddLeadTime={handleAddQuoteLeadTime}
        onLeadTimeChange={handleQuoteLeadTimeChange}
        onDeleteLeadTime={handleDeleteQuoteLeadTime}
        onSave={handleRequestSaveSupplierQuote}
        onClose={handleCloseSupplierQuoteDialog}
        isSubmitting={isSupplierQuoteSubmitting}
        t={t}
      />
      <NewSupplierDialog
        open={visibleNewSupplierDialog}
        onClose={() => setVisibleNewSupplierDialog(false)}
        onCreated={handleCreateSupplierFromDialog}
      />
      <ExtractSupplierQuoteDialog
        open={visibleExtractSupplierQuoteDialog}
        supplierName={quoteDialogSupplier?.supplierName}
        supplierMessage={extractSupplierQuoteMessage}
        onSupplierMessageChange={setExtractSupplierQuoteMessage}
        onClose={handleCloseExtractSupplierQuoteDialog}
        onExtract={handleExtractSupplierQuote}
        isSubmitting={isExtractSupplierQuoteSubmitting}
      />
      <ConfirmDialog
        open={visibleSupplierQuoteSaveConfirmationDialog}
        title={
          quoteDialogQuote?.id
            ? 'ยืนยันแก้ไขราคาที่ supplier ตอบกลับ'
            : 'ยืนยันบันทึกราคาที่ supplier ตอบกลับ'
        }
        message={
          quoteDialogQuote?.id
            ? `คุณยืนยันแก้ไขราคาที่ supplier ตอบกลับของ ${getSupplierDisplayName(
              quoteDialogSupplier
            )} ใช่หรือไม่`
            : `คุณยืนยันบันทึกราคาที่ supplier ตอบกลับของ ${getSupplierDisplayName(
              quoteDialogSupplier
            )} ใช่หรือไม่`
        }
        confirmText={t('button.confirm')}
        cancelText={t('button.cancel')}
        isShowCancelButton
        isShowConfirmButton
        onConfirm={handleConfirmSaveSupplierQuote}
        onCancel={() => setVisibleSupplierQuoteSaveConfirmationDialog(false)}
      />
      <ConfirmDialog
        open={Boolean(selectedSupplierQuoteDetailToDelete)}
        title="ยืนยันลบ option"
        message={`คุณยืนยันลบ ${selectedSupplierQuoteDetailToDelete?.optionName || 'option นี้'
          } ใช่หรือไม่`}
        confirmText={t('button.confirm')}
        cancelText={t('button.cancel')}
        isShowCancelButton
        isShowConfirmButton
        onConfirm={handleConfirmDeleteQuoteDetail}
        onCancel={() => setSelectedSupplierQuoteDetailToDelete(null)}
      />
      <ConfirmDialog
        open={Boolean(selectedSupplierQuoteToDelete)}
        title="ยืนยันลบราคา"
        message={`คุณยืนยันลบราคาของ ${getSupplierDisplayName(
          selectedSupplierQuoteToDelete?.supplier
        )} ใช่หรือไม่`}
        confirmText={t('button.confirm')}
        cancelText={t('button.cancel')}
        isShowCancelButton
        isShowConfirmButton
        onConfirm={handleConfirmDeleteSupplierQuote}
        onCancel={() => setSelectedSupplierQuoteToDelete(null)}
      />
      <GeneratedInquiryMessageDialog
        open={Boolean(generatedInquiryMessage)}
        generatedInquiryMessage={generatedInquiryMessage}
        thaiMessage={editableInquiryMessage.thaiMessage}
        chineseMessage={editableInquiryMessage.chineseMessage}
        isEdited={isInquiryMessageEdited}
        onThaiMessageChange={(value) =>
          setEditableInquiryMessage((previous) => ({
            ...previous,
            thaiMessage: value
          }))
        }
        onChineseMessageChange={(value) =>
          setEditableInquiryMessage((previous) => ({
            ...previous,
            chineseMessage: value
          }))
        }
        onRequestUpdate={() => setVisibleInquiryUpdateConfirmationDialog(true)}
        onClose={handleCloseInquiryDialog}
        t={t}
      />
      <GeneratedFinalInquiryDialog
        open={Boolean(generatedFinalInquiryMessage)}
        message={generatedFinalInquiryMessage}
        onClose={() => setGeneratedFinalInquiryMessage('')}
        t={t}
      />
      <RequestedInformationDialog
        open={visibleRequestedInformationDialog}
        requestInformation={rfq?.requestInformation}
        onClose={handleCloseRequestedInformationDialog}
      />
    </Page>
  );
}
