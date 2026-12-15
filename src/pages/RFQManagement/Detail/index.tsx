import { BRAND_COLORS, BRAND_UI } from 'theme/brandTokens';
import {
  Add,
  AddComment,
  ArrowDropDown,
  ArrowBackIos,
  CheckCircle,
  CommentOutlined,
  InfoOutlined,
  ContentCopy,
  DeleteOutline,
  DirectionsBoat,
  Download,
  ExpandLess,
  ExpandMore,
  FilePresent,
  LocalShipping,
  Menu as MenuIcon,
  PersonAdd,
  OpenInNew,
  Save,
  DisabledByDefault,
  Cancel,
  Calculate,
  ErrorOutline,
  GetApp,
  PriceChange
} from '@mui/icons-material';
import {
  Box,
  Button,
  Checkbox,
  Chip,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  Grid,
  InputAdornment,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Radio,
  RadioGroup,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme
} from '@mui/material';
import { useAuth } from 'auth/AuthContext';
import { PERMISSIONS } from 'auth/permissions';
import { useFormik } from 'formik';
import ActivityHistoryTimeline from 'components/ActivityHistoryTimeline';
import AddNoteDialog from 'components/AddNoteDialog';
import CollapsibleWrapper from 'components/CollapsibleWrapper';
import ConfirmDialog from 'components/ConfirmDialog';
import DocumentLanguageDialog from 'components/DocumentLanguageDialog';
import FileUploader from 'components/FileUploader';
import ImageFileUploaderWrapper from 'components/ImageFileUploaderWrapper';
import { GridTextField, Wrapper } from 'components/Styled';
import LoadingDialog from 'components/LoadingDialog';
import PageTitle from 'components/PageTitle';
import QuotationRfqGroupedRows from 'components/QuotationRfqGroupedRows';
import ViewNoteDialog from 'components/ViewNoteDialog';
import RfqCloseReasonDialog from 'components/RfqCloseReasonDialog';
import dayjs from 'dayjs';
import { Page } from 'layout/LayoutRoute';
import {
  ChangeEvent,
  Fragment,
  MouseEvent as ReactMouseEvent,
  ReactElement,
  SyntheticEvent,
  useEffect,
  useMemo,
  useState
} from 'react';
import toast from 'react-hot-toast';
import { ROUTE_PATHS } from 'routes';
import { openDocumentPreview } from 'utils/documentPreview';
import { useTranslation } from 'react-i18next';
import { useQuery } from 'react-query';
import { useHistory, useLocation, useParams } from 'react-router-dom';
import * as Yup from 'yup';
import { copyTextSilent } from 'utils/copyContent';
import { getShippingMethodLabel, isSeaShippingMethod } from 'utils/shipping';
import { downloadRfqPdf } from 'utils/rfq-pdf';
import { getActivityHistory } from 'services/ActivityHistory/activity-history-api';
import { getSystemConfig } from 'services/Config/config-api';
import { SystemConfig } from 'services/Config/config-type';
import { getRFQDetailHistory } from 'services/RFQ/rfq-api';
import { getQuotation, viewQuotation } from 'services/Document/document-api';
import { QuotationItem, TemplateLanguage } from 'services/Document/document-type';
import { DownloadDocumentResponse } from 'services/general-type';
import { getProductFamilies } from 'services/Product/product-api';
import {
  ProductFamily,
  ProductMaterial,
  ProductSubtype1,
  ProductSubtype2
} from 'services/Product/product-type';
import { downloadSaleOrder } from 'services/SaleOrder/sale-order-api';
import { getProcurementEmployees, getSales } from 'services/Sales/sales-api';
import { SalesRecord } from 'services/Sales/sales-type';
import {
  createRFQAdditionalCosts,
  addRFQAttachments,
  addRFQPictures,
  createRFQDetails,
  deleteRFQAdditionalCost,
  deleteRFQDetail,
  deleteRFQPicture,
  closeRFQ,
  getRFQ,
  addRFQNote,
  getCustomerQuoted,
  getRFQSupplierQuotes,
  requestSpecialPriceRFQ,
  requestUrgentApprove,
  requestQuotationForAdmin,
  approveRFQCustomerTransfer,
  rejectRFQCustomerTransfer,
  rejectRFQ,
  updateRFQCustomer,
  updateRFQ
} from 'services/RFQ/rfq-api';
import {
  RFQAdditionalCost,
  CreateRFQAdditionalCostRequest,
  CreateRFQDetailRequest,
  RFQDetailOption,
  RFQDetailTier,
  RFQDetailHistory,
  RFQEmployee,
  RFQFileResource,
  RFQProductMaterial,
  RFQProductSubtype1,
  RFQProductSubtype2,
  RFQSupplierQuoteLeadTime,
  RFQRecord
} from 'services/RFQ/rfq-type';
import { base64ToBlob } from 'utils';
import { formatNumber } from 'utils/utils';
import { getDocumentStatusChipSx, getDocumentStatusLabel } from 'utils/documentStatus';
import CreateRFQCustomerDialog from 'dialogs/RFQManagement/Detail/CreateRFQCustomerDialog';
import LinkRFQCustomerDialog from 'dialogs/RFQManagement/Detail/LinkRFQCustomerDialog';
import RequestRFQCustomerTransferDialog from 'dialogs/RFQManagement/Detail/RequestRFQCustomerTransferDialog';
import { RequestedInformationDialog } from 'dialogs/RFQManagement/Detail/RequestedInformationDialog';
import config from 'config';

interface RFQDetailParam {
  id: string;
}

interface RFQManagementLocationState {
  returnToList?: {
    page: number;
    pageSize: number;
    filter: {
      id: string;
      customerId: string;
      salesId: string;
      procurementId: string;
      rfqTypeCode: string;
      orderTypeCode: string;
      productFamily: string;
      productSubtype1: string;
      productMaterial: string;
      status: string;
      isAccept: string;
      keyword: string;
      requestedDateStart: string;
      requestedDateEnd: string;
    };
    customerKeyword: string;
  };
}

interface RFQEditableFormValues {
  contactName: string;
  contactPhone: string;
  contactChannel: string;
  salesId: string;
  procurementId: string;
  referenceRfqId?: string;
  rfqTypeCode: string;
  orderTypeCode: string;
  shippingMethod: 'ALL' | 'LAND' | 'SEA' | string;
  productFamily: string;
  productUsage: string;
  systemMechanic: string;
  material: string;
  capacity: string;
  project: string;
  requestedMoqs: { moq: string; targetPrice: string }[];
  requestSample: boolean;
  requestSampleProduction: boolean;
  description: string;
}

interface DraftDetailTierError {
  quantity?: string;
  productPrice?: string;
  currency?: string;
  exchangeRate?: string;
  landFreightCost?: string;
  seaFreightCost?: string;
}

interface DraftDetailValidationError {
  optionName?: string;
  spec?: string;
  tiers?: string;
  tierErrors?: Record<number, DraftDetailTierError>;
}

interface DraftAdditionalCost {
  id: number;
  description: string;
  value: string;
  unit: string;
}

interface ConfirmQuotationRow {
  key: string;
  detail: RFQDetailOption | null;
  tier: RFQDetailTier | null;
  optionIndex: number;
  shippingMethod: ConfirmRfqShippingMethod | null;
  quotationItem: QuotationItem;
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

function getNamedCodeValueCode<T extends { code?: string }>(value?: T | string | null): string {
  if (!value) {
    return '';
  }

  if (typeof value === 'string') {
    return value;
  }

  return value.code || '';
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

function getProductMaterialDisplayName(productMaterial: ProductMaterial): string {
  if (productMaterial.nameTh && productMaterial.nameEn) {
    return `${productMaterial.nameTh} (${productMaterial.nameEn})`;
  }

  return productMaterial.nameTh || productMaterial.nameEn || productMaterial.code;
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

function isVideoFile(file?: RFQFileResource | null): boolean {
  const mimeType = (file?.mimeType || '').toLowerCase();
  const fileName = `${getRFQFileName(file)} ${getRFQFileUrl(file)}`.toLowerCase();

  return (
    mimeType.startsWith('video/') || /\.(mp4|webm|mov|m4v|ogv|ogg|avi|mkv)(?:$|[?#])/.test(fileName)
  );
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

function formatSupplierQuoteLeadTime(leadTime: RFQSupplierQuoteLeadTime): string {
  const codeLabel =
    leadTime.leadTimeConfig?.nameTh ||
    leadTime.leadTimeConfig?.nameEn ||
    leadTime.leadTimeCode ||
    '-';
  const dayLabel =
    leadTime.leadTimeDayMin === leadTime.leadTimeDayMax
      ? `${leadTime.leadTimeDayMin} วัน`
      : `${leadTime.leadTimeDayMin}-${leadTime.leadTimeDayMax} วัน`;

  return codeLabel;
}

function getInitialValues(rfq?: RFQRecord): RFQEditableFormValues {
  return {
    contactName: rfq?.contactName || rfq?.customer?.customerName || '',
    contactPhone: rfq?.contactPhone || '',
    contactChannel: rfq?.contactChannel || '',
    salesId: rfq?.sales?.employeeId || rfq?.sales?.salesId || '',
    procurementId: rfq?.procurement?.employeeId || rfq?.procurement?.salesId || '',
    referenceRfqId: rfq?.referenceRfqId || rfq?.referenceRfq?.id || '',
    rfqTypeCode: rfq?.rfqType?.code || '',
    orderTypeCode: rfq?.orderType?.code || '',
    shippingMethod: rfq?.shippingMethod || 'ALL',
    productFamily: getProductFamilyCode(rfq?.productFamily),
    productUsage:
      getNamedCodeValueCode<RFQProductSubtype1>(rfq?.productSubtype1) || rfq?.productUsage || '',
    systemMechanic:
      getNamedCodeValueCode<RFQProductSubtype2>(rfq?.productSubType2) || rfq?.systemMechanic || '',
    material: getNamedCodeValueCode<RFQProductMaterial>(rfq?.material),
    capacity: rfq?.capacity || '',
    project: rfq?.project || '',
    requestedMoqs: rfq?.requestedMoqs?.length
      ? rfq.requestedMoqs.map((item) => ({
        moq: `${item.moq}`,
        targetPrice: item.targetPrice == null ? '' : formatTargetPrice(item.targetPrice)
      }))
      : [{ moq: '', targetPrice: '' }],
    requestSample: rfq?.requestSample ?? false,
    requestSampleProduction: rfq?.requestSampleProduction ?? false,
    description: rfq?.description || ''
  };
}

const quantityFormatter = new Intl.NumberFormat('th-TH');
const priceFormatter = new Intl.NumberFormat('th-TH', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 4
});
const rfqStatusTimelineSteps = [
  'NEW',
  'IN_PROGRESS',
  'SUPPLIER_QUOTED',
  'QUOTED',
  'CONFIRMED_PRICE'
] as const;

function getRfqDisplayedStatusTimelineSteps(
  rfq?: RFQRecord
): readonly ['NEW', 'IN_PROGRESS', 'SUPPLIER_QUOTED', 'QUOTED', string] {
  const lastStatus =
    rfq?.status === 'REJECTED' || rfq?.status === 'CLOSED' || rfq?.status === 'CONFIRMED_PRICE'
      ? rfq.status
      : 'CONFIRMED_PRICE';

  return ['NEW', 'IN_PROGRESS', 'SUPPLIER_QUOTED', 'QUOTED', lastStatus];
}

function getRfqStatusTimelineStepIndex(rfq?: RFQRecord): number {
  if (!rfq) {
    return -1;
  }

  const displayedSteps = getRfqDisplayedStatusTimelineSteps(rfq);

  if (rfq.status === 'REJECTED' || rfq.status === 'CLOSED') {
    return displayedSteps.length - 1;
  }

  const timelineStatuses = new Set(
    (rfq.rfqStatusTimeline || [])
      .map((timeline) => timeline.status)
      .filter((status): status is string => Boolean(status))
  );

  const timelineReachedIndex = displayedSteps.reduce((maxIndex, status, index) => {
    if (timelineStatuses.has(status)) {
      return Math.max(maxIndex, index);
    }

    return maxIndex;
  }, -1);

  const currentStatusIndex = displayedSteps.indexOf(rfq.status);

  return Math.max(timelineReachedIndex, currentStatusIndex);
}

function getRfqCurrentStatusDurationDays(rfq?: RFQRecord): number | null {
  if (!rfq) {
    return null;
  }

  const currentStepIndex = getRfqStatusTimelineStepIndex(rfq);
  if (currentStepIndex < 0) {
    return null;
  }

  const currentStepStatus = getRfqDisplayedStatusTimelineSteps(rfq)[currentStepIndex];
  const currentStepTimeline = (rfq.rfqStatusTimeline || [])
    .filter((timeline) => timeline.status === currentStepStatus && timeline.statusDatetime)
    .sort(
      (left, right) => dayjs(right.statusDatetime).valueOf() - dayjs(left.statusDatetime).valueOf()
    )
    .at(0);

  const referenceDate =
    currentStepTimeline?.statusDatetime || rfq.updatedDate || rfq.requestedDate || null;

  if (!referenceDate) {
    return null;
  }

  const startDate = dayjs(referenceDate).startOf('day');
  const today = dayjs().startOf('day');

  return Math.max(0, today.diff(startDate, 'day'));
}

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

const confirmPriceButtonSx = {
  ...actionButtonSx,
  backgroundColor: BRAND_COLORS.green,
  color: BRAND_COLORS.ivory,
  '&:hover': {
    backgroundColor: '#15803D',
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

  if ((currency || '').toUpperCase() === 'CNY') {
    return `¥${priceFormatter.format(value)}`;
  }

  return `${priceFormatter.format(value)} บาท`;
}

function formatPercent(value?: number | null): string {
  if (value === null || value === undefined) {
    return '-';
  }

  return `${priceFormatter.format(value)}%`;
}

function formatTargetPrice(value?: number | null): string {
  if (value === null || value === undefined) {
    return '';
  }

  return priceFormatter.format(value);
}

function formatAdditionalCostValue(value?: string | null, unit?: string | null): string {
  if (value === null || value === undefined) {
    return unit || '-';
  }

  return unit ? `${value} ${unit}` : `${value}`;
}

function getSortedDetailOptions(details?: RFQDetailOption[]): RFQDetailOption[] {
  return [...(details || [])].sort((left, right) => left.sortOrder - right.sortOrder);
}

type ConfirmRfqShippingMethod = string;

const isSampleProductionQuotationItem = (item: QuotationItem): boolean =>
  (item.name || '').includes('ค่าตัวอย่าง');

function inferQuotationItemShippingMethod(name?: string | null): ConfirmRfqShippingMethod | null {
  if (!name) {
    return null;
  }

  if (name.includes('ทางเรือ')) {
    return 'SEA';
  }

  if (name.includes('ทางรถ')) {
    return 'LAND';
  }

  return null;
}

function getShippingMethodPrefix(shippingMethod?: string | null): string {
  const normalized = shippingMethod?.trim().toUpperCase();
  return normalized ? normalized.split('_')[0] : 'OTHER';
}

function matchesShippingMethod(
  shippingMethod: string,
  inferredShippingMethod?: ConfirmRfqShippingMethod | null
): boolean {
  return (
    !inferredShippingMethod ||
    (isSeaShippingMethod(shippingMethod) ? 'SEA' : shippingMethod) === inferredShippingMethod
  );
}

function getTierShippingMethod(tier: RFQDetailTier): ConfirmRfqShippingMethod {
  if (tier.shippingMethod) {
    return tier.shippingMethod.trim().toUpperCase();
  }

  return Number(tier.seaTotalPrice || 0) > 0 && Number(tier.landTotalPrice || 0) <= 0
    ? 'SEA'
    : 'LAND';
}

function getConfirmRfqTierKey(
  detailId: number,
  tierId: number,
  shippingMethod: ConfirmRfqShippingMethod
): string {
  return `${detailId}:${tierId}:${shippingMethod}`;
}

function getSortedAdditionalCosts(additionalCosts?: RFQAdditionalCost[]): RFQAdditionalCost[] {
  return [...(additionalCosts || [])].sort((left, right) => left.sortOrder - right.sortOrder);
}

function createDraftAdditionalCost(): DraftAdditionalCost {
  return {
    id: -Date.now(),
    description: '',
    value: '',
    unit: ''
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
    commission: 0,
    currency: 'THB',
    exchangeRate: 1,
    shippingMethod: 'LAND',
    shippingCost: 0,
    totalPrice: 0,
    landFreightCost: 0,
    seaFreightCost: 0,
    isFcl: false,
    landTotalPrice: 0,
    seaTotalPrice: 0,
    sortOrder,
    createdDate: '',
    updatedDate: ''
  };
}

function isPositiveNumber(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}

function isNonNegativeNumber(value: number): boolean {
  return Number.isFinite(value) && value >= 0;
}

function formatOptionNameWithPlan(optionName?: string | null, plan?: string | null): string {
  const trimmedOptionName = optionName?.trim();
  const trimmedPlan = plan?.trim();

  if (!trimmedOptionName) {
    return trimmedPlan || '-';
  }

  return trimmedPlan ? `${trimmedOptionName} (${trimmedPlan})` : trimmedOptionName;
}

function buildDraftDetailPayload(detail: RFQDetailOption): CreateRFQDetailRequest {
  return {
    optionName: detail.optionName.trim(),
    plan: detail.plan?.trim() || null,
    spec: detail.spec.trim(),
    sortOrder: detail.sortOrder,
    remark: detail.remark?.trim() || null,
    tiers: detail.tiers.map((tier, index) => ({
      quantity: tier.quantity,
      productPrice: tier.productPrice,
      commission: tier.commission ?? null,
      currency: tier.currency || 'THB',
      exchangeRate: tier.exchangeRate ?? 1,
      shippingMethod: tier.shippingMethod || 'LAND',
      landFreightCost: tier.shippingMethod?.startsWith('SEA') ? null : tier.shippingCost,
      seaFreightCost: tier.shippingMethod?.startsWith('SEA') ? tier.shippingCost : null,
      isFcl: Boolean(tier.isFcl),
      landTotalPrice: tier.shippingMethod?.startsWith('SEA') ? null : tier.totalPrice,
      seaTotalPrice: tier.shippingMethod?.startsWith('SEA') ? tier.totalPrice : null,
      sortOrder: index + 1
    }))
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

  const nextTierErrors: Record<number, DraftDetailTierError> = {};

  for (const [index, tier] of detail.tiers.entries()) {
    const tierError: DraftDetailTierError = {};

    if (!isPositiveNumber(tier.quantity)) {
      tierError.quantity = `Tier ${index + 1}: กรุณาระบุ MOQ มากกว่า 0`;
    }

    if (!isPositiveNumber(tier.productPrice)) {
      tierError.productPrice = `Tier ${index + 1}: กรุณาระบุราคาสินค้ามากกว่า 0`;
    }

    if (!tier.currency) {
      tierError.currency = `Tier ${index + 1}: กรุณาเลือกสกุลเงิน`;
    }

    if (!isPositiveNumber(tier.exchangeRate ?? 0)) {
      tierError.exchangeRate = `Tier ${index + 1}: กรุณาระบุอัตราแลกเปลี่ยนมากกว่า 0`;
    }

    if (!isNonNegativeNumber(tier.shippingCost ?? 0)) {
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
  const theme = useTheme();
  const isDownSm = useMediaQuery(theme.breakpoints.down('sm'));
  const params = useParams<RFQDetailParam>();
  const { t } = useTranslation();
  const history = useHistory();
  const location = useLocation<RFQManagementLocationState>();
  const returnToListState = location.state?.returnToList;
  const { hasPermission } = useAuth();
  const [tab, setTab] = useState<'detail' | 'history'>('detail');
  const [visibleConfirmationDialog, setVisibleConfirmationDialog] = useState(false);
  const [visibleDetailSaveConfirmationDialog, setVisibleDetailSaveConfirmationDialog] =
    useState(false);
  const [visibleMissingCustomerConfirmationDialog, setVisibleMissingCustomerConfirmationDialog] =
    useState(false);
  const [visibleCreateCustomerDialog, setVisibleCreateCustomerDialog] = useState(false);
  const [visibleLinkCustomerDialog, setVisibleLinkCustomerDialog] = useState(false);
  const [visibleCustomerTransferDialog, setVisibleCustomerTransferDialog] = useState(false);
  const [visibleConfirmRfqDialog, setVisibleConfirmRfqDialog] = useState(false);
  const [visibleRequestedInformationDialog, setVisibleRequestedInformationDialog] = useState(false);
  const [visibleUrgentDetailDialog, setVisibleUrgentDetailDialog] = useState(false);
  const [visibleCustomerTransferDetailDialog, setVisibleCustomerTransferDetailDialog] = useState(false);
  const [customerTransferRejectReason, setCustomerTransferRejectReason] = useState('');
  const [isCustomerTransferActionSubmitting, setIsCustomerTransferActionSubmitting] = useState(false);
  const [visibleRejectRfqDialog, setVisibleRejectRfqDialog] = useState(false);
  const [visibleCopyRfqConfirmDialog, setVisibleCopyRfqConfirmDialog] = useState(false);
  const [visibleRequestQuotationChoiceDialog, setVisibleRequestQuotationChoiceDialog] =
    useState(false);
  const [visibleCloseRfqConfirmDialog, setVisibleCloseRfqConfirmDialog] = useState(false);
  const [visibleCloseRfqDialog, setVisibleCloseRfqDialog] = useState(false);
  const [visibleRequestSpecialPriceDialog, setVisibleRequestSpecialPriceDialog] = useState(false);
  const [visibleAddNoteDialog, setVisibleAddNoteDialog] = useState(false);
  const [visibleViewNoteDialog, setVisibleViewNoteDialog] = useState(false);
  const [visibleCloseReasonDetailDialog, setVisibleCloseReasonDetailDialog] = useState(false);
  const [visibleRfqNotFoundDialog, setVisibleRfqNotFoundDialog] = useState(false);
  const [urgentReasonDialogOpen, setUrgentReasonDialogOpen] = useState(false);
  const [urgentReason, setUrgentReason] = useState('');
  const [noteText, setNoteText] = useState('');
  const [isAddNoteSubmitting, setIsAddNoteSubmitting] = useState(false);
  const [requestSpecialPriceTargetPrices, setRequestSpecialPriceTargetPrices] = useState<
    Record<number, string>
  >({});
  const [requestSpecialPriceTargetPriceErrors, setRequestSpecialPriceTargetPriceErrors] = useState<
    Record<number, string>
  >({});
  const [requestSpecialPriceNote, setRequestSpecialPriceNote] = useState('');
  const [requestSpecialPriceShippingMethods, setRequestSpecialPriceShippingMethods] = useState<
    Record<number, 'LAND' | 'SEA'>
  >({});
  const [closeRfqRemark, setCloseRfqRemark] = useState('');
  const [closeRfqReason, setCloseRfqReason] = useState('');
  const [lastShownRequestedInformationKey, setLastShownRequestedInformationKey] = useState<
    string | null
  >(null);
  const [selectedConfirmRfqTierKeys, setSelectedConfirmRfqTierKeys] = useState<string[]>([]);
  const [draftDetailOptions, setDraftDetailOptions] = useState<RFQDetailOption[]>([]);
  const [draftDetailErrors, setDraftDetailErrors] = useState<
    Record<number, DraftDetailValidationError>
  >({});
  const [draftAdditionalCosts, setDraftAdditionalCosts] = useState<DraftAdditionalCost[]>([]);
  const [collapsedDetailOptionIds, setCollapsedDetailOptionIds] = useState<number[]>([]);
  const [selectedDetailToDelete, setSelectedDetailToDelete] = useState<RFQDetailOption | null>(
    null
  );
  const [selectedAdditionalCostToDelete, setSelectedAdditionalCostToDelete] =
    useState<RFQAdditionalCost | null>(null);
  const [isPictureSubmitting, setIsPictureSubmitting] = useState(false);
  const [isQuotationDocumentLoading, setIsQuotationDocumentLoading] = useState(false);
  const [visibleQuotationLanguageDialog, setVisibleQuotationLanguageDialog] = useState(false);
  const [visibleSalesOrderLanguageDialog, setVisibleSalesOrderLanguageDialog] = useState(false);
  const [isSalesOrderDocumentLoading, setIsSalesOrderDocumentLoading] = useState(false);
  const [isCustomerQuotedCopying, setIsCustomerQuotedCopying] = useState(false);
  const [isRfqPdfPreparing, setIsRfqPdfPreparing] = useState(false);
  const [downloadMenuAnchorEl, setDownloadMenuAnchorEl] = useState<null | HTMLElement>(null);
  const isSalesPermission = hasPermission(PERMISSIONS.RFQ_EDIT);
  const canTransferRfqCustomer = hasPermission(PERMISSIONS.RFQ_CUSTOMER_TRANSFER);
  const canActOnCustomerTransfer = hasPermission(PERMISSIONS.RFQ_CUSTOMER_TRANSFER_APPROVE);
  const isAllowUploadAttachment = hasPermission(PERMISSIONS.RFQ_UPLOAD_FILE);
  const isDownloadMenuOpen = Boolean(downloadMenuAnchorEl);

  const handleCloseRequestedInformationDialog = () => {
    setVisibleRequestedInformationDialog(false);
  };

  const handleOpenRequestedInformationDialog = () => {
    setVisibleRequestedInformationDialog(true);
  };

  const handleOpenRequestSpecialPriceDialog = () => {
    const targetPrices = (rfq?.details || []).reduce<Record<number, string>>((prices, detail) => {
      detail.tiers.forEach((tier) => {
        const targetPrice = tier.targetPrice;
        prices[tier.id] =
          targetPrice === null || targetPrice === undefined ? '' : formatTargetPrice(targetPrice);
      });
      return prices;
    }, {});
    setRequestSpecialPriceTargetPrices(targetPrices);
    setRequestSpecialPriceShippingMethods(
      requestSpecialPriceTiers.reduce<Record<number, 'LAND' | 'SEA'>>((methods, tier) => {
        methods[tier.id] = tier.shippingMethods.includes('LAND') ? 'LAND' : 'SEA';
        return methods;
      }, {})
    );
    setRequestSpecialPriceTargetPriceErrors({});
    setRequestSpecialPriceNote('');
    setVisibleRequestSpecialPriceDialog(true);
  };

  const handleCloseRequestSpecialPriceDialog = () => {
    setVisibleRequestSpecialPriceDialog(false);
    setRequestSpecialPriceTargetPriceErrors({});
    setRequestSpecialPriceShippingMethods({});
    setRequestSpecialPriceNote('');
  };

  const handleCopyCustomerQuoted = async () => {
    if (!params.id) {
      return;
    }

    try {
      setIsCustomerQuotedCopying(true);
      await toast.promise(
        (async () => {
          const quotedText = await getCustomerQuoted(params.id);

          if (!quotedText) {
            throw new Error('ไม่พบข้อความคัดลอกราคา');
          }

          const copied = await copyTextSilent(quotedText);

          if (!copied) {
            throw new Error('ไม่สามารถคัดลอกข้อความได้');
          }
        })(),
        {
          loading: t('toast.loading'),
          success: 'คัดลอกราคาแล้ว',
          error: 'คัดลอกราคาไม่สำเร็จ'
        }
      );
    } catch (error) {
      toast.error('คัดลอกราคาไม่สำเร็จ');
    } finally {
      setIsCustomerQuotedCopying(false);
    }
  };

  const handleDownloadRfqPdf = async () => {
    if (!params.id) {
      return;
    }

    setIsRfqPdfPreparing(true);
    handleCloseDownloadMenu();

    try {
      await toast.promise(
        (async () => {
          const quotedText = await getCustomerQuoted(params.id);
          if (!quotedText) {
            throw new Error('ไม่พบข้อมูล RFQ');
          }

          downloadRfqPdf(params.id, quotedText);
        })(),
        {
          loading: 'กำลังสร้าง PDF',
          success: 'ดาวน์โหลด PDF เรียบร้อย',
          error: 'สร้าง PDF ไม่สำเร็จ'
        }
      );
    } finally {
      setIsRfqPdfPreparing(false);
    }
  };

  const handleOpenAddNoteDialog = () => {
    handleCloseDownloadMenu();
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

  const handleOpenCopyRfqConfirmDialog = () => {
    setVisibleCopyRfqConfirmDialog(true);
  };

  const handleCopyRfq = () => {
    if (!rfq) {
      setVisibleCopyRfqConfirmDialog(false);
      return;
    }

    setVisibleCopyRfqConfirmDialog(false);
    history.push(ROUTE_PATHS.RFQ_CREATE, { copiedRfq: rfq });
  };

  const handleRejectRfq = async () => {
    if (!params.id) {
      return;
    }

    setVisibleRejectRfqDialog(false);

    await toast.promise(rejectRFQ(params.id), {
      loading: t('toast.loading'),
      success: t('toast.success'),
      error: t('toast.failed')
    });

    await refetchRFQ();
  };

  const handleOpenCloseRfqDialog = () => {
    setVisibleCloseRfqConfirmDialog(false);
    setCloseRfqReason('');
    setCloseRfqRemark('');
    setVisibleCloseRfqDialog(true);
  };

  const handleCloseCloseRfqDialog = () => {
    setVisibleCloseRfqDialog(false);
    setCloseRfqReason('');
    setCloseRfqRemark('');
  };

  const handleSubmitCloseRfq = async () => {
    if (!params.id) {
      return;
    }

    await toast.promise(
      closeRFQ(params.id, {
        closeReason: closeRfqReason,
        closeRemark: closeRfqRemark.trim() || null
      }),
      {
        loading: t('toast.loading'),
        success: t('toast.success'),
        error: t('toast.failed')
      }
    );

    handleCloseCloseRfqDialog();
    await refetchRFQ();
  };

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
    if (searchParams.get('openCustomerTransferApproval') !== '1' || !rfq?.customerTransferApproval) {
      return;
    }

    setCustomerTransferRejectReason(rfq.customerTransferApproval.rejectReason || '');
    setVisibleCustomerTransferDetailDialog(true);
    searchParams.delete('openCustomerTransferApproval');
    const nextSearch = searchParams.toString();
    history.replace(`${location.pathname}${nextSearch ? `?${nextSearch}` : ''}`);
  }, [history, location.pathname, location.search, rfq?.customerTransferApproval]);
  const requestSpecialPriceTiers = useMemo(() => {
    const tiersByMoq = new Map<
      number,
      {
        id: number;
        quantity: number;
        tierIds: number[];
        shippingMethods: Array<'LAND' | 'SEA'>;
      }
    >();

    (rfq?.details || [])
      .flatMap((detail) => detail.tiers)
      .forEach((tier) => {
        const moq = Number(tier.quantity);
        const shippingMethod = tier.shippingMethod?.startsWith('SEA') ? 'SEA' : 'LAND';
        const existing = tiersByMoq.get(moq);
        if (existing) {
          existing.tierIds.push(tier.id);
          if (!existing.shippingMethods.includes(shippingMethod)) {
            existing.shippingMethods.push(shippingMethod);
          }
          return;
        }

        tiersByMoq.set(moq, {
          id: tier.id,
          quantity: tier.quantity,
          tierIds: [tier.id],
          shippingMethods: [shippingMethod]
        });
      });

    return Array.from(tiersByMoq.values());
  }, [rfq?.details]);
  const quotationOptions = useMemo(() => rfq?.quotations || [], [rfq?.quotations]);
  const latestQuotationNo = useMemo(() => {
    if (!quotationOptions.length) {
      return '';
    }

    return (
      quotationOptions.find((quotation) => quotation.isLatest)?.quotationNo ||
      quotationOptions[0]?.quotationNo ||
      ''
    );
  }, [quotationOptions]);
  const [selectedQuotationNo, setSelectedQuotationNo] = useState('');

  useEffect(() => {
    if (!quotationOptions.length) {
      setSelectedQuotationNo('');
      return;
    }

    const selectedExists = quotationOptions.some(
      (quotation) => quotation.quotationNo === selectedQuotationNo
    );

    if (!selectedExists) {
      setSelectedQuotationNo(latestQuotationNo);
    }
  }, [latestQuotationNo, quotationOptions, selectedQuotationNo]);

  const {
    data: quotation,
    isFetching: isQuotationFetching,
    refetch: refetchQuotation
  } = useQuery(
    ['rfq-detail-quotation', selectedQuotationNo],
    () => getQuotation(selectedQuotationNo || ''),
    {
      refetchOnWindowFocus: false,
      enabled: Boolean(selectedQuotationNo)
    }
  );
  const { data: supplierQuotes = [], isFetching: isSupplierQuotesFetching } = useQuery(
    ['rfq-detail-supplier-quotes', params.id],
    () => getRFQSupplierQuotes(params.id),
    {
      refetchOnWindowFocus: false,
      enabled: !!params.id
    }
  );
  const latestSupplierQuote = useMemo(() => {
    if (!supplierQuotes.length) {
      return null;
    }

    return [...supplierQuotes].sort((left, right) => {
      const leftUpdated = dayjs(left.updatedDate || left.createdDate || '');
      const rightUpdated = dayjs(right.updatedDate || right.createdDate || '');

      if (leftUpdated.isBefore(rightUpdated)) {
        return 1;
      }

      if (leftUpdated.isAfter(rightUpdated)) {
        return -1;
      }

      return (right.revisionNo || 0) - (left.revisionNo || 0);
    })[0];
  }, [supplierQuotes]);
  const latestSupplierQuoteLeadTimes = useMemo(
    () =>
      [...(latestSupplierQuote?.leadTimes || [])].sort(
        (left, right) => left.sortOrder - right.sortOrder
      ),
    [latestSupplierQuote]
  );
  const isAttachmentUploadVisible = !['QUOTED', 'QUOTATION_ISSUED', 'CANCELED', 'CLOSED', 'CONFIRMED_PRICE'].includes(
    rfq?.status || ''
  );
  const isRejectRfqVisible = !['CANCELED', 'CLOSED', 'CONFIRMED_PRICE', 'ACCEPTED', 'REJECTED'].includes(
    rfq?.status || ''
  );
  const isQuotedStatus = rfq?.status === 'QUOTED';
  const canCopyCustomerQuoted = ['QUOTED', 'QUOTATION_ISSUED', 'CONFIRMED_PRICE'].includes(rfq?.status || '');
  const activeQuotationNo = selectedQuotationNo || latestQuotationNo;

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

  const requestedInformationAlertKey = useMemo(() => {
    if (!rfq?.id || !rfq?.requestInformation) {
      return null;
    }

    return `${rfq.id}:${rfq.updatedDate || ''}:${rfq.requestInformation}`;
  }, [rfq?.id, rfq?.requestInformation, rfq?.updatedDate]);

  const rfqStatusTimelineReachedIndex = useMemo(() => getRfqStatusTimelineStepIndex(rfq), [rfq]);
  const rfqCurrentStatusDurationDays = useMemo(() => getRfqCurrentStatusDurationDays(rfq), [rfq]);
  const rfqDisplayedStatusTimelineSteps = useMemo(
    () => getRfqDisplayedStatusTimelineSteps(rfq),
    [rfq]
  );
  const isRejectedOrClosedTimeline = rfq?.status === 'REJECTED' || rfq?.status === 'CLOSED';
  const toggleDetailHistoryGroup = (detailSetNo: number) => {
    setCollapsedDetailHistoryGroupIds((prev) => ({
      ...prev,
      [detailSetNo]: !prev[detailSetNo]
    }));
  };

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
    lastShownRequestedInformationKey,
    requestedInformationAlertKey,
    rfq?.requestInformation,
    rfq?.status
  ]);

  const { data: orderTypeList = [] } = useQuery(
    'rfq-detail-order-type-list',
    () => getSystemConfig('ORDER_TYPE'),
    {
      refetchOnWindowFocus: false
    }
  );

  const { data: rfqTypeList = [] } = useQuery(
    'rfq-detail-rfq-type-list',
    () => getSystemConfig('RFQ_TYPE'),
    {
      refetchOnWindowFocus: false
    }
  );

  const { data: contactChannelOptions = [] } = useQuery(
    'rfq-detail-contact-channel-options',
    () => getSystemConfig('CONTACT_CHANNEL'),
    {
      refetchOnWindowFocus: false
    }
  );

  const { data: closeReasonOptions = [] } = useQuery(
    'rfq-detail-close-reason-options',
    () => getSystemConfig('RFQ_CLOSE_REASON'),
    { refetchOnWindowFocus: false }
  );

  const { data: productFamilyList = [], isFetching: isProductFamilyFetching } = useQuery(
    'rfq-detail-product-family-list',
    () => getProductFamilies(),
    {
      refetchOnWindowFocus: false
    }
  );

  const { data: salesOptions = [], isFetching: isSalesFetching } = useQuery(
    'rfq-detail-sales-options',
    () => getSales(1, 100),
    {
      refetchOnWindowFocus: false
    }
  );

  const formik = useFormik<RFQEditableFormValues>({
    initialValues: getInitialValues(rfq),
    enableReinitialize: true,
    validationSchema: Yup.object().shape({
      contactName: Yup.string().max(255).required(t('rfqManagement.validation.contactName')),
      contactPhone: Yup.string().max(255),
      contactChannel: Yup.string().max(255),
      salesId: Yup.string().required(t('rfqManagement.validation.salesId')),
      procurementId: Yup.string().required('กรุณาเลือกจัดซื้อที่ดูแล'),
      rfqTypeCode: Yup.string().required(t('rfqManagement.validation.rfqTypeCode')),
      orderTypeCode: Yup.string().required(t('rfqManagement.validation.orderTypeCode')),
      shippingMethod: Yup.string().oneOf(['ALL', 'LAND', 'SEA']).required(),
      productFamily: Yup.string().required(t('rfqManagement.validation.productFamily')),
      productUsage: Yup.string().max(255).required(t('rfqManagement.validation.productUsage')),
      systemMechanic: Yup.string().max(255),
      material: Yup.string().max(255),
      capacity: Yup.string().max(255).required(t('rfqManagement.validation.capacity')),
      requestedMoqs: Yup.array()
        .of(
          Yup.object().shape({
            moq: Yup.string().test(
              'is-valid-requested-moq',
              t('rfqManagement.validation.requestedMoqs'),
              (value) => !value || (!Number.isNaN(Number(value)) && Number(value) > 0)
            ),
            targetPrice: Yup.string().test(
              'is-valid-requested-moq-target-price',
              t('rfqManagement.validation.targetPrice'),
              (value) => !value || (!Number.isNaN(Number(value)) && Number(value) > 0)
            )
          })
        )
        .min(1, t('rfqManagement.validation.requestedMoqsRequired')),
      description: Yup.string().required(t('rfqManagement.validation.description'))
    }),
    onSubmit: async (values, actions) => {
      if (!params.id) {
        return;
      }

      try {
        await toast.promise(
          updateRFQ(params.id, {
            contactName: values.contactName,
            contactPhone: values.contactPhone,
            contactChannel: values.contactChannel || undefined,
            salesId: values.salesId,
            procurementId: values.procurementId || undefined,
            referenceRfqId: values.referenceRfqId || undefined,
            rfqTypeCode: values.rfqTypeCode,
            orderTypeCode: values.orderTypeCode,
            shippingMethod: values.shippingMethod as 'ALL' | 'LAND' | 'SEA',
            productFamily: values.productFamily,
            productUsage: values.productUsage,
            systemMechanic: values.systemMechanic,
            material: values.material,
            capacity: values.capacity,
            requestedMoqs: values.requestedMoqs.map((value) => ({
              moq: Number(value.moq),
              targetPrice: value.targetPrice.trim() ? Number(value.targetPrice) : null
            })),
            requestSample: values.requestSample,
            requestSampleProduction: values.requestSampleProduction,
            description: values.description
          }),
          {
            loading: t('toast.loading'),
            success: t('toast.success'),
            error: t('toast.failed')
          }
        );

        await refetchRFQ();
      } finally {
        actions.setSubmitting(false);
      }
    }
  });

  const { data: procurementOptions = [], isFetching: isProcurementFetching } = useQuery(
    ['rfq-detail-procurement-options', formik.values.salesId],
    () => getProcurementEmployees(formik.values.salesId),
    {
      refetchOnWindowFocus: false,
      enabled: Boolean(formik.values.salesId)
    }
  );

  const orderTypeLabel = useMemo(() => {
    return orderTypeList.find((item: SystemConfig) => item.code === formik.values.orderTypeCode)
      ?.nameTh;
  }, [formik.values.orderTypeCode, orderTypeList]);

  const requestedMoqDisplayValues = useMemo(() => {
    return formik.values.requestedMoqs.length
      ? formik.values.requestedMoqs
      : [{ moq: '', targetPrice: '' }];
  }, [formik.values.requestedMoqs]);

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

  const productFamilyLabel = useMemo(() => {
    if (selectedProductFamily) {
      return getProductFamilyDisplayName(selectedProductFamily);
    }

    return getProductFamilyLabel(rfq?.productFamily) || undefined;
  }, [selectedProductFamily, rfq?.productFamily]);

  const hasProductFamilyOption = useMemo(() => {
    return productFamilyList.some(
      (productFamily: ProductFamily) => productFamily.code === formik.values.productFamily
    );
  }, [formik.values.productFamily, productFamilyList]);

  const productUsageLabel = useMemo(() => {
    const selectedProductUsage = productUsageOptions.find(
      (item: ProductSubtype1) => item.code === formik.values.productUsage
    );

    if (selectedProductUsage) {
      return getProductSubtype1DisplayName(selectedProductUsage);
    }

    return getNamedCodeValueLabel<RFQProductSubtype1>(rfq?.productSubtype1) || undefined;
  }, [formik.values.productUsage, productUsageOptions, rfq?.productSubtype1]);

  const systemMechanicLabel = useMemo(() => {
    const selectedSystemMechanic = systemMechanicOptions.find(
      (item: ProductSubtype2) => item.code === formik.values.systemMechanic
    );

    if (selectedSystemMechanic) {
      return getProductSubtype2DisplayName(selectedSystemMechanic);
    }

    return getNamedCodeValueLabel<RFQProductSubtype2>(rfq?.productSubType2) || undefined;
  }, [formik.values.systemMechanic, systemMechanicOptions, rfq?.productSubType2]);

  const materialLabel = useMemo(() => {
    const selectedMaterial = materialOptions.find(
      (item: ProductMaterial) => item.code === formik.values.material
    );

    if (selectedMaterial) {
      return getProductMaterialDisplayName(selectedMaterial);
    }

    return getNamedCodeValueLabel<RFQProductMaterial>(rfq?.material) || undefined;
  }, [formik.values.material, materialOptions, rfq?.material]);

  const hasMaterialOption = useMemo(() => {
    return materialOptions.some(
      (productMaterial: ProductMaterial) => productMaterial.code === formik.values.material
    );
  }, [formik.values.material, materialOptions]);

  const handleProductFamilyChange = (event: ChangeEvent<HTMLInputElement>) => {
    formik.handleChange(event);
    formik.setFieldValue('productUsage', '');
    formik.setFieldValue('systemMechanic', '');
  };

  const handleProductUsageChange = (event: ChangeEvent<HTMLInputElement>) => {
    formik.handleChange(event);
    formik.setFieldValue('systemMechanic', '');
  };

  const handleOpenRequestQuotationChoiceDialog = () => {
    if (!rfq?.customer) {
      setVisibleMissingCustomerConfirmationDialog(true);
      return;
    }

    setVisibleRequestQuotationChoiceDialog(true);
  };

  const handleRequestQuotationSelf = () => {
    setVisibleRequestQuotationChoiceDialog(false);
    handleRequestQuotation();
  };

  const handleRequestQuotationAdmin = async () => {
    if (!rfq?.id) {
      return;
    }

    setVisibleRequestQuotationChoiceDialog(false);

    await toast.promise(requestQuotationForAdmin(rfq.id), {
      loading: t('toast.loading'),
      success: 'ส่งคำขอให้แอดมินออกใบเสนอราคาแล้ว',
      error: t('toast.failed')
    });
  };

  const handleRequestQuotation = () => {
    history.push(ROUTE_PATHS.QUOTATION_CREATE_FROM_RFQ.replace(':rfqId', params.id));
  };

  const handleOpenConfirmRfqDialog = async () => {
    if (rfq?.saleOrderId) {
      history.push(ROUTE_PATHS.SALE_ORDER_DETAIL.replace(':id', rfq.saleOrderId));
      return;
    }

    if (!activeQuotationNo) {
      toast.error('ยังไม่มีใบเสนอราคาสำหรับคอนเฟิร์มราคา');
      return;
    }

    if (!confirmQuotationRows.length && !isQuotationFetching) {
      const quotationResponse = await refetchQuotation();
      const refetchedItems = quotationResponse.data?.data.items || [];

      if (!refetchedItems.length) {
        toast.error('ยังไม่มีรายการใบเสนอราคาสำหรับคอนเฟิร์มราคา');
        return;
      }

      setSelectedConfirmRfqTierKeys([]);
      setVisibleConfirmRfqDialog(true);
      return;
    }
    if (!confirmQuotationRows.length && isQuotationFetching) {
      setVisibleConfirmRfqDialog(true);
      return;
    }

    if (!confirmQuotationRows.length) {
      toast.error('ยังไม่มีรายการใบเสนอราคาสำหรับคอนเฟิร์มราคา');
      return;
    }

    setSelectedConfirmRfqTierKeys([]);
    setVisibleConfirmRfqDialog(true);
  };

  const toggleConfirmRfqTierKey = (rowKey: string) => {
    setSelectedConfirmRfqTierKeys((currentKeys) =>
      currentKeys.includes(rowKey)
        ? currentKeys.filter((key) => key !== rowKey)
        : [...currentKeys, rowKey]
    );
  };

  const handleConfirmRfqPrice = () => {
    if (!selectedConfirmRfqTierKeys.length) {
      toast.error('กรุณาเลือกรายการใบเสนอราคาที่ต้องการใช้สำหรับคอนเฟิร์มราคา');
      return;
    }

    const selectedRows = selectedConfirmRfqTierKeys
      .map((rowKey) => confirmQuotationRows.find((row) => row.key === rowKey))
      .filter((row): row is ConfirmQuotationRow => Boolean(row));

    if (!selectedRows.length) {
      toast.error('ไม่พบข้อมูลรายการใบเสนอราคาที่เลือก');
      return;
    }

    const hasInvalidSelection = selectedRows.some(
      (row) =>
        !isSampleProductionQuotationItem(row.quotationItem) &&
        (!row.detail || !row.tier || !row.shippingMethod)
    );

    if (hasInvalidSelection) {
      toast.error('ข้อมูลรายการใบเสนอราคาไม่ครบถ้วน');
      return;
    }

    const serializedSelections = encodeURIComponent(
      JSON.stringify(
        selectedRows.map((row) => ({
          detailId: row.detail?.id ?? null,
          quotationDetailId: row.quotationItem.id,
          tierId: row.tier?.id ?? null,
          shippingMethod: row.shippingMethod
        }))
      )
    );

    const firstSelectedRow = selectedRows[0];
    const selectedDetail = firstSelectedRow.detail;
    const selectedDetailIndex = selectedDetail
      ? detailOptions.findIndex((detail) => detail.id === selectedDetail.id)
      : -1;
    const selectedShippingMethod = firstSelectedRow.shippingMethod;
    const optionLabel =
      firstSelectedRow.quotationItem.name ||
      selectedDetail?.optionName ||
      `Option ${selectedDetailIndex + 1}`;
    const shippingLabel = selectedShippingMethod
      ? ` ${getShippingMethodLabel(selectedShippingMethod)}`
      : '';
    const selectedPrice = firstSelectedRow.quotationItem.unitPrice;

    setVisibleConfirmRfqDialog(false);
    toast.success(
      selectedRows.length === 1
        ? `เลือก ${optionLabel} จำนวน ${formatQuantity(
          firstSelectedRow.quotationItem.quantity
        )}${shippingLabel} ราคา ${formatPrice(selectedPrice)}`
        : `เลือกรายการสำหรับคอนเฟิร์มราคาแล้ว ${selectedRows.length} รายการ`
    );
    history.push(
      `${ROUTE_PATHS.SALE_ORDER_CREATE_FROM_RFQ.replace(
        ':rfqId',
        params.id
      )}?selectedItems=${serializedSelections}&quotationNo=${encodeURIComponent(activeQuotationNo)}`
    );
  };

  const handleOpenDownloadMenu = (event: ReactMouseEvent<HTMLElement>) => {
    setDownloadMenuAnchorEl(event.currentTarget);
  };

  const handleCloseDownloadMenu = () => {
    setDownloadMenuAnchorEl(null);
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
          noteTo: 'PROCUREMENT'
        }),
        {
          loading: t('toast.loading'),
          success: t('toast.success'),
          error: t('toast.failed')
        }
      );

      await refetchRFQ();
      await refetchActivityHistory();
      handleCloseAddNoteDialog();
    } finally {
      setIsAddNoteSubmitting(false);
    }
  };

  const downloadDocumentFiles = (data: DownloadDocumentResponse, emptyMessage: string) => {
    if (!data.files?.length) {
      throw new Error(emptyMessage);
    }

    data.files.forEach((file) => {
      const blob = base64ToBlob(file.base64, file.contentType || 'application/pdf');
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = file.fileName;
      link.click();
      window.URL.revokeObjectURL(url);
    });
  };

  const handleDownloadQuotationByNo = async (
    quotationNo: string,
    language: TemplateLanguage = 'TH'
  ) => {
    if (!quotationNo) {
      return;
    }

    setIsQuotationDocumentLoading(true);

    try {
      await toast.promise(viewQuotation(quotationNo, true, false, language), {
        loading: t('toast.loading'),
        success: (response) => {
          const data = response.data as DownloadDocumentResponse;

          downloadDocumentFiles(data, 'No quotation file');

          return t('toast.success');
        },
        error: () => t('toast.failed')
      });
    } finally {
      setIsQuotationDocumentLoading(false);
    }
  };

  const handleDownloadQuotation = async () => {
    handleCloseDownloadMenu();

    if (!activeQuotationNo) {
      return;
    }

    await handleDownloadQuotationByNo(activeQuotationNo);
  };

  const handleViewQuotationByNo = (quotationNo: string) => {
    if (!quotationNo) {
      return;
    }

    history.push(ROUTE_PATHS.QUOTATION_DETAIL.replace(':id', quotationNo));
  };

  const handleViewQuotation = () => {
    handleCloseDownloadMenu();

    if (!activeQuotationNo) {
      return;
    }

    setVisibleQuotationLanguageDialog(true);
  };

  const handleCloseQuotationLanguageDialog = () => {
    setVisibleQuotationLanguageDialog(false);
  };

  const handleSelectQuotationLanguage = async (language: TemplateLanguage) => {
    handleCloseQuotationLanguageDialog();

    if (!activeQuotationNo) {
      return;
    }

    if (isDownSm) {
      await handleDownloadQuotationByNo(activeQuotationNo, language);
    } else {
      openDocumentPreview('quotation', activeQuotationNo, language);
    }
  };

  const handleOpenSalesOrderLanguageDialog = () => {
    handleCloseDownloadMenu();
    setVisibleSalesOrderLanguageDialog(true);
  };

  const handleCloseSalesOrderLanguageDialog = () => {
    setVisibleSalesOrderLanguageDialog(false);
  };

  const handleSelectSalesOrderLanguage = async (language: TemplateLanguage) => {
    handleCloseSalesOrderLanguageDialog();

    if (!rfq?.saleOrderId) {
      return;
    }

    setIsSalesOrderDocumentLoading(true);

    try {
      await toast.promise(downloadSaleOrder(rfq.saleOrderId, 'PDF', true, false, language), {
        loading: t('toast.loading'),
        success: (response) => {
          const data = response.data as DownloadDocumentResponse;

          downloadDocumentFiles(data, 'No sales order file');

          return t('toast.success');
        },
        error: () => t('toast.failed')
      });
    } finally {
      setIsSalesOrderDocumentLoading(false);
    }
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
  const confirmQuotationRows = useMemo<ConfirmQuotationRow[]>(() => {
    const rfqRows = detailOptions.flatMap((detail, optionIndex) => {
      const sortedTiers = [...(detail.tiers || [])].sort(
        (left, right) => left.sortOrder - right.sortOrder
      );

      return sortedTiers.map((tier) => {
        const shippingMethod = getTierShippingMethod(tier);
        return {
          key: getConfirmRfqTierKey(detail.id, tier.id, shippingMethod),
          detail,
          tier,
          optionIndex,
          shippingMethod,
          quotationItem: null
        };
      });
    });

    const availableRfqRows = [...rfqRows];
    const quotationItems = quotation?.data.items || [];

    return quotationItems.map((quotationItem, index) => {
      if (isSampleProductionQuotationItem(quotationItem)) {
        return {
          key: `quotation:${quotationItem.id}:${index}:NO_SHIPPING`,
          detail: null,
          tier: null,
          optionIndex: index,
          shippingMethod: null,
          quotationItem
        };
      }

      const inferredShippingMethod = inferQuotationItemShippingMethod(quotationItem.name);
      const rfqDetailId = quotationItem.rfqDetailId;
      const quantity = Number(quotationItem.quantity || 0);
      const unitPrice = Number(quotationItem.unitPrice || 0);
      const exactMatchIndex = availableRfqRows.findIndex((row) => {
        if (rfqDetailId !== undefined && rfqDetailId !== null && row.detail.id !== rfqDetailId) {
          return false;
        }
        if (!matchesShippingMethod(row.shippingMethod, inferredShippingMethod)) {
          return false;
        }

        if (Number(row.tier?.quantity || 0) !== quantity) {
          return false;
        }

        const expectedPrice = Number(row.tier?.totalPrice || 0);

        return Math.abs(expectedPrice - unitPrice) < 0.0001;
      });
      const quantityMatchIndex =
        exactMatchIndex >= 0
          ? exactMatchIndex
          : availableRfqRows.findIndex((row) => {
            if (
              rfqDetailId !== undefined &&
              rfqDetailId !== null &&
              row.detail.id !== rfqDetailId
            ) {
              return false;
            }
            if (!matchesShippingMethod(row.shippingMethod, inferredShippingMethod)) {
              return false;
            }

            return Number(row.tier?.quantity || 0) === quantity;
          });
      const fallbackIndex =
        quantityMatchIndex >= 0
          ? quantityMatchIndex
          : availableRfqRows.findIndex(
            (row) =>
              (rfqDetailId === undefined ||
                rfqDetailId === null ||
                row.detail.id === rfqDetailId) &&
              matchesShippingMethod(row.shippingMethod, inferredShippingMethod)
          );
      const resolvedIndex = fallbackIndex >= 0 ? fallbackIndex : -1;
      const mappedRow =
        resolvedIndex >= 0 ? availableRfqRows.splice(resolvedIndex, 1)[0] : undefined;

      return {
        key: mappedRow?.key || `quotation:${quotationItem.id}:${index}`,
        detail: mappedRow?.detail || null,
        tier: mappedRow?.tier || null,
        optionIndex: mappedRow?.optionIndex ?? index,
        shippingMethod: mappedRow?.shippingMethod || inferredShippingMethod || 'LAND',
        quotationItem
      };
    });
  }, [detailOptions, quotation?.data.items]);
  const quotationItems = quotation?.data.items || [];
  const additionalCosts = useMemo(
    () => getSortedAdditionalCosts(rfq?.additionalCosts),
    [rfq?.additionalCosts]
  );
  const slaDayLeft = useMemo(
    () => getSLADayLeft(rfq?.requestedDate, rfq?.slaDate),
    [rfq?.requestedDate, rfq?.slaDate]
  );
  const slaPresentation = useMemo(
    () => getSLAStatusPresentation(slaDayLeft, rfq?.serviceLevelAgreement?.dayType, rfq?.status),
    [rfq?.serviceLevelAgreement?.dayType, rfq?.status, slaDayLeft]
  );
  const pictureResources = useMemo(() => getRFQPictureResources(rfq), [rfq]);
  const canEditPictures =
    isAllowUploadAttachment && pictureResources.length < config.maxRfqPictures;
  const attachmentResources = useMemo(() => getRFQAttachmentResources(rfq), [rfq]);
  const canRejectAction = isRejectRfqVisible && hasPermission(PERMISSIONS.RFQ_EDIT);
  const canCopyRfqAction = hasPermission(PERMISSIONS.RFQ_CREATE);
  const canCloseRfqAction =
    !['CLOSED', 'CONFIRMED_PRICE', 'REJECTED', 'CANCELED'].includes(rfq?.status || '') &&
    hasPermission(PERMISSIONS.RFQ_EDIT);
  const canRequestSpecialPriceAction = hasPermission(PERMISSIONS.RFQ_EDIT) && rfq?.status === 'NEW';
  const canConfirmPriceAction = rfq?.status === 'QUOTED' && hasPermission(PERMISSIONS.RFQ_CONFIRM);
  // const canRequestQuotationAction =
  //   rfq?.status === 'QUOTED' && !rfq?.saleOrderId && quotationOptions.length === 0;
  const canReviewSpecialPriceAction = rfq?.status === 'QUOTED';
  const canViewQuotationAction = quotationOptions.length > 0;
  const canDownloadQuotationAction = quotationOptions.length > 0;
  const canDownloadSalesOrderAction = Boolean(rfq?.saleOrderId);
  const hasActionMenu =
    canCloseRfqAction ||
    canRejectAction ||
    canCopyRfqAction ||
    canConfirmPriceAction ||
    // canRequestQuotationAction ||
    canViewQuotationAction ||
    canDownloadQuotationAction ||
    canDownloadSalesOrderAction;
  const hasDraftDetailOptions = draftDetailOptions.length > 0;

  const handleChangeTab = (_event: SyntheticEvent, value: 'detail' | 'history') => {
    setTab(value);
  };

  const handleAddAdditionalCost = () => {
    setDraftAdditionalCosts((prev) => [...prev, createDraftAdditionalCost()]);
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

  const handleDeleteDraftAdditionalCost = (additionalCostId: number) => {
    setDraftAdditionalCosts((prev) => prev.filter((item) => item.id !== additionalCostId));
  };

  const handleSaveAdditionalCosts = async () => {
    if (!params.id || !draftAdditionalCosts.length) {
      return;
    }

    const invalidDraft = draftAdditionalCosts.some((item) => !item.description.trim());

    if (invalidDraft) {
      toast.error('กรุณากรอก Name ให้ครบทุกแถว');
      return;
    }

    const payload: CreateRFQAdditionalCostRequest[] = draftAdditionalCosts.map((item, index) => ({
      costTypeCode: '',
      description: item.description.trim(),
      unit: item.unit,
      value: item.value,
      sortOrder: additionalCosts.length + index + 1
    }));

    try {
      setIsPictureSubmitting(true);
      await toast.promise(createRFQAdditionalCosts(params.id, payload), {
        loading: t('toast.loading'),
        success: t('toast.success'),
        error: t('toast.failed')
      });
      setDraftAdditionalCosts([]);
      await refetchRFQ();
    } finally {
      setIsPictureSubmitting(false);
    }
  };

  const handleCancelEdit = () => {
    formik.resetForm({ values: getInitialValues(rfq) });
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
      await refetchRFQ();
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
      await refetchRFQ();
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

  const handleRequestSpecialPrice = async () => {
    if (!params.id) {
      return;
    }

    const targetPriceErrors: Record<number, string> = {};
    const tiers = requestSpecialPriceTiers.reduce<
      {
        tierId: number;
        targetPrice: number;
        shippingMethod: 'LAND' | 'SEA';
      }[]
    >((items, tier) => {
      const value = requestSpecialPriceTargetPrices[tier.id]?.trim() || '';
      if (!value) {
        targetPriceErrors[tier.id] = 'กรุณากรอกราคาที่ต้องการ';
        return items;
      }
      if (Number.isNaN(Number(value))) {
        targetPriceErrors[tier.id] = t('rfqManagement.validation.targetPrice');
        return items;
      }
      const shippingMethod = requestSpecialPriceShippingMethods[tier.id];
      if (!shippingMethod) {
        targetPriceErrors[tier.id] = 'กรุณาเลือกวิธีขนส่ง';
        return items;
      }
      tier.tierIds.forEach((tierId) => {
        items.push({ tierId, targetPrice: Number(value), shippingMethod });
      });
      return items;
    }, []);

    if (Object.keys(targetPriceErrors).length) {
      setRequestSpecialPriceTargetPriceErrors(targetPriceErrors);
      return;
    }

    try {
      setIsPictureSubmitting(true);
      await toast.promise(
        requestSpecialPriceRFQ(params.id, {
          tiers,
          note: requestSpecialPriceNote.trim() || undefined
        }),
        {
          loading: t('toast.loading'),
          success: t('toast.success'),
          error: t('toast.failed')
        }
      );
      await refetchRFQ();
      setVisibleRequestSpecialPriceDialog(false);
      setRequestSpecialPriceTargetPriceErrors({});
      setRequestSpecialPriceNote('');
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
    field:
      | 'quantity'
      | 'productPrice'
      | 'commission'
      | 'currency'
      | 'exchangeRate'
      | 'shippingMethod'
      | 'shippingCost',
    value: string
  ) => {
    const numericField = field !== 'currency' && field !== 'shippingMethod';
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
            [field]: numericField ? (Number.isNaN(nextValue) ? 0 : nextValue) : value
          };
          const shippingCost = Number(updatedTier.shippingCost || 0);
          const totalPrice = Number(updatedTier.productPrice || 0) + shippingCost;
          const seaShipping = updatedTier.shippingMethod?.startsWith('SEA');

          return {
            ...updatedTier,
            shippingCost,
            totalPrice,
            landFreightCost: seaShipping ? 0 : shippingCost,
            seaFreightCost: seaShipping ? shippingCost : 0,
            landTotalPrice: seaShipping ? 0 : totalPrice,
            seaTotalPrice: seaShipping ? totalPrice : 0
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

  const handleOpenUrgentReasonDialog = async () => {
    const touchedFields = {
      customerMode: true,
      customerId: true,
      parentRfqId: true,
      requestSample: true,
      requestSampleProduction: true,
      contactName: true,
      contactPhone: true,
      contactChannel: true,
      salesId: true,
      purchaseAccount: true,
      rfqTypeCode: true,
      orderTypeCode: true,
      shippingMethod: true,
      productFamily: true,
      productUsage: true,
      systemMechanic: true,
      material: true,
      capacity: true,
      capacityUnit: true,
      requestedMoqs: formik.values.requestedMoqs.map(() => true),
      description: true
    } as const;

    formik.setTouched(touchedFields, true);
    const validationErrors = await formik.validateForm();

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setUrgentReasonDialogOpen(true);
  };

  const handleDraftTierFclChange = (detailId: number, tierId: number, checked: boolean) => {
    setDraftDetailOptions((prev) =>
      prev.map((detail) => {
        if (detail.id !== detailId) {
          return detail;
        }

        return {
          ...detail,
          tiers: detail.tiers.map((tier) =>
            tier.id === tierId
              ? {
                ...tier,
                isFcl: checked
              }
              : tier
          )
        };
      })
    );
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

    // try {
    //   setIsPictureSubmitting(true);
    //   await toast.promise(createRFQDetails(params.id, payload), {
    //     loading: t('toast.loading'),
    //     success: t('toast.success'),
    //     error: t('toast.failed')
    //   });
    //   setDraftDetailErrors({});
    //   setDraftDetailOptions([]);
    //   setCollapsedDetailOptionIds([]);
    //   await refetchRFQ();
    // } finally {
    //   setIsPictureSubmitting(false);
    // }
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
          formik.isSubmitting ||
          isPictureSubmitting ||
          isQuotationDocumentLoading
        }
      />
      <PageTitle title={'คำขอราคาเลขที่ ' + rfq?.id || 'คำขอราคาเลขที่'}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1}
          alignItems={{ xs: 'stretch', sm: 'center' }}
          useFlexGap>
          {rfq?.status ? (
            <Stack direction="row" spacing={1} alignItems="center" useFlexGap flexWrap="wrap">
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
                  label={rfq?.closeReason.nameTh}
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
              {rfq.status === 'REQUESTED_INFO' ? (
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
              {rfq.urgentApproval ? (
                <Chip
                  label={
                    rfq.urgentApproval.status === 'APPROVED'
                      ? 'เร่งด่วนอนุมัติแล้ว'
                      : rfq.urgentApproval.status === 'REJECTED'
                        ? 'คำขอเร่งด่วนไม่อนุมัติ'
                        : 'เร่งด่วนรออนุมัติ'
                  }
                  size="small"
                  clickable
                  onClick={() => setVisibleUrgentDetailDialog(true)}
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
              {rfq.customerTransferApproval ? (
                <Chip
                  label={
                    rfq.customerTransferApproval.status === 'APPROVED'
                      ? 'เปลี่ยนลูกค้าอนุมัติแล้ว'
                      : rfq.customerTransferApproval.status === 'REJECTED'
                        ? 'คำขอเปลี่ยนลูกค้าไม่อนุมัติ'
                        : 'เปลี่ยนลูกค้ารออนุมัติ'
                  }
                  size="small"
                  clickable
                  onClick={() => setVisibleCustomerTransferDetailDialog(true)}
                  sx={{
                    height: 28,
                    backgroundColor: rfq.customerTransferApproval.status === 'APPROVED' ? '#dcfce7' : rfq.customerTransferApproval.status === 'REJECTED' ? '#e2e8f0' : '#fff7ed',
                    color: rfq.customerTransferApproval.status === 'APPROVED' ? '#15803d' : rfq.customerTransferApproval.status === 'REJECTED' ? '#475569' : '#c2410c',
                    border: rfq.customerTransferApproval.status === 'APPROVED' ? '1px solid #22c55e33' : rfq.customerTransferApproval.status === 'REJECTED' ? '1px solid #94a3b833' : '1px solid #fb923c33',
                    fontWeight: 700,
                    alignSelf: 'center',
                    '& .MuiChip-label': { px: 1.25 }
                  }}
                />
              ) : null}
            </Stack>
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
      <RequestedInformationDialog
        open={visibleRequestedInformationDialog}
        requestInformation={rfq?.requestInformation}
        onClose={handleCloseRequestedInformationDialog}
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
      <DocumentLanguageDialog
        open={visibleQuotationLanguageDialog}
        title={t('documentManagement.quotation.viewQuotation')}
        onClose={handleCloseQuotationLanguageDialog}
        onSelect={handleSelectQuotationLanguage}
      />
      <DocumentLanguageDialog
        open={visibleSalesOrderLanguageDialog}
        title="ดูใบยืนยันสั่งซื้อ"
        onClose={handleCloseSalesOrderLanguageDialog}
        onSelect={handleSelectSalesOrderLanguage}
      />
      <Wrapper>
        <Stack spacing={{ xs: 1.5, sm: 2 }}>
          <Stack
            direction={{ xs: 'column-reverse', sm: 'row' }}
            justifyContent="flex-end"
            spacing={1}
            flexWrap="wrap"
            useFlexGap>
            {canRequestSpecialPriceAction ? (
              <Button
                variant="contained"
                className="btn-amber-orange"
                startIcon={<InfoOutlined />}
                fullWidth={isDownSm}
                onClick={handleOpenUrgentReasonDialog}>
                ขอราคาแบบเร่งด่วน
              </Button>
            ) : null}
            {hasActionMenu ? (
              <>
                <Button
                  variant="contained"
                  className="btn-indigo-blue"
                  startIcon={<MenuIcon />}
                  endIcon={<ArrowDropDown />}
                  fullWidth={isDownSm}
                  disabled={isQuotationDocumentLoading}
                  onClick={handleOpenDownloadMenu}
                  aria-controls={isDownloadMenuOpen ? 'rfq-action-menu' : undefined}
                  aria-haspopup="true"
                  aria-expanded={isDownloadMenuOpen ? 'true' : undefined}>
                  ตัวเลือก
                </Button>
                <Menu
                  id="rfq-action-menu"
                  anchorEl={downloadMenuAnchorEl}
                  open={isDownloadMenuOpen}
                  onClose={handleCloseDownloadMenu}
                  anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                  transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                  PaperProps={{
                    sx: {
                      minWidth: downloadMenuAnchorEl?.offsetWidth || undefined
                    }
                  }}
                  keepMounted>
                  {canReviewSpecialPriceAction ? (
                    <MenuItem onClick={handleOpenRequestSpecialPriceDialog} sx={{ width: '100%' }}>
                      <ListItemIcon>
                        <Calculate fontSize="small" />
                      </ListItemIcon>
                      <ListItemText
                        primary={t('rfqManagement.detail.actions.requestSpecialPrice')}
                      />
                    </MenuItem>
                  ) : null}
                  {canConfirmPriceAction ? (
                    <MenuItem
                      onClick={() => {
                        handleCloseDownloadMenu();
                        handleOpenConfirmRfqDialog();
                      }}
                      sx={{ width: '100%' }}>
                      <ListItemIcon>
                        <CheckCircle fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary={t('rfqManagement.detail.actions.confirmPrice')} />
                    </MenuItem>
                  ) : null}
                  <MenuItem
                    onClick={() => {
                      handleCloseDownloadMenu();
                      handleOpenRequestQuotationChoiceDialog();
                    }}
                    sx={{ width: '100%' }}>
                    <ListItemIcon>
                      <FilePresent fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary={t('rfqManagement.detail.actions.requestQuotation')} />
                  </MenuItem>
                  <MenuItem
                    disabled={isRfqPdfPreparing}
                    onClick={() => {
                      void handleDownloadRfqPdf();
                    }}
                    sx={{ width: '100%' }}>
                    <ListItemIcon>
                      <GetApp fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary="ดึงข้อมูล RFQ (PDF)" />
                  </MenuItem>
                  {canCopyRfqAction ? (
                    <MenuItem
                      onClick={() => {
                        handleCloseDownloadMenu();
                        handleOpenCopyRfqConfirmDialog();
                      }}
                      sx={{ width: '100%' }}>
                      <ListItemIcon>
                        <ContentCopy fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="คัดลอก RFQ" />
                    </MenuItem>
                  ) : null}
                  {isSalesPermission ? (
                    rfq?.customer ? (
                      canTransferRfqCustomer ? (
                        <MenuItem
                          disabled={rfq.customerTransferApproval?.status === 'PENDING'}
                          onClick={() => setVisibleCustomerTransferDialog(true)}
                          sx={{ width: '100%' }}>
                          <ListItemIcon>
                            <PersonAdd fontSize="small" />
                          </ListItemIcon>
                          <ListItemText primary="เปลี่ยนลูกค้า" />
                        </MenuItem>
                      ) : null
                    ) : (
                      <MenuItem
                        onClick={() => setVisibleLinkCustomerDialog(true)}
                        sx={{ width: '100%' }}>
                        <ListItemIcon>
                          <PersonAdd fontSize="small" />
                        </ListItemIcon>
                        <ListItemText primary="เชื่อมลูกค้า" />
                      </MenuItem>
                    )
                  ) : null}
                  <MenuItem onClick={handleOpenAddNoteDialog} disabled={isAddNoteSubmitting}>
                    <ListItemIcon>
                      <AddComment fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary="เพิ่มโน้ต" />
                  </MenuItem>
                  {/* {canDownloadQuotationAction ? (
                    <MenuItem onClick={handleViewQuotation} sx={{ width: '100%' }}>
                      <ListItemIcon>
                        <OpenInNew fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="ดูใบเสนอราคา" />
                    </MenuItem>
                  ) : null} */}
                  {/* {canDownloadQuotationAction ? (
                    <MenuItem onClick={handleDownloadQuotation} sx={{ width: '100%' }}>
                      <ListItemIcon>
                        <Download fontSize="small" />
                      </ListItemIcon>
                      <ListItemText
                        primary={t('rfqManagement.detail.actions.downloadQuotation')}
                      />
                    </MenuItem>
                  ) : null} */}
                  {/* {canDownloadSalesOrderAction ? (
                    <MenuItem
                      onClick={handleOpenSalesOrderLanguageDialog}
                      disabled={isSalesOrderDocumentLoading}
                      sx={{ width: '100%' }}>
                      <ListItemIcon>
                        <Download fontSize="small" />
                      </ListItemIcon>
                      <ListItemText
                        primary={t('rfqManagement.detail.actions.downloadSalesOrder')}
                      />
                    </MenuItem>
                  ) : null} */}
                  {canCloseRfqAction ? (
                    <MenuItem
                      onClick={() => {
                        handleCloseDownloadMenu();
                        setVisibleCloseRfqConfirmDialog(true);
                      }}
                      sx={{ width: '100%' }}>
                      <ListItemIcon>
                        <Cancel fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary={t('rfqManagement.detail.actions.close')} />
                    </MenuItem>
                  ) : null}
                </Menu>
              </>
            ) : null}
            <Button
              variant="contained"
              className="btn-cool-grey"
              startIcon={<ArrowBackIos />}
              fullWidth={isDownSm}
              onClick={() =>
                history.push(
                  ROUTE_PATHS.RFQ_MANAGEMENT,
                  returnToListState ? { returnToList: returnToListState } : undefined
                )
              }>
              {t('button.back')}
            </Button>
          </Stack>
          <Box
            sx={{
              mt: { xs: 2.5, sm: 1.5 },
              mb: { xs: 2.75, sm: 2 },
              px: { xs: 0, sm: 0.5 },
              py: { xs: 1.25, sm: 0 },
              overflowX: 'auto'
            }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                minWidth: { xs: 520, sm: 620 },
                gap: { xs: 1, sm: 1 }
              }}>
              {rfqDisplayedStatusTimelineSteps.map((status, index) => {
                const isReached = rfqStatusTimelineReachedIndex >= index;
                const isLast = index === rfqDisplayedStatusTimelineSteps.length - 1;
                const reachedColor = isRejectedOrClosedTimeline ? '#DC2626' : '#16A34A';
                const pendingColor = isRejectedOrClosedTimeline ? '#FCA5A5' : '#CBD5E1';
                const textColor = isRejectedOrClosedTimeline
                  ? isReached
                    ? '#DC2626'
                    : '#FCA5A5'
                  : isReached
                    ? '#16A34A'
                    : '#94A3B8';

                return (
                  <Fragment key={status}>
                    <Stack
                      alignItems="center"
                      spacing={{ xs: 1.35, sm: 0.75 }}
                      sx={{
                        flex: '0 0 auto',
                        minWidth: { xs: 88, sm: 112 }
                      }}>
                      <Box
                        sx={{
                          width: 30,
                          height: 30,
                          borderRadius: '50%',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: isReached ? reachedColor : pendingColor,
                          color: BRAND_COLORS.ivory,
                          fontSize: 12,
                          fontWeight: 700,
                          lineHeight: 1
                        }}>
                        {isReached ? <CheckCircle sx={{ fontSize: 18 }} /> : index + 1}
                      </Box>
                      <Stack
                        direction="row"
                        spacing={0.75}
                        alignItems="center"
                        justifyContent="center"
                        sx={{ minHeight: { xs: 34, sm: 'auto' } }}>
                        <Typography
                          variant="caption"
                          sx={{
                            fontWeight: 700,
                            color: textColor,
                            textAlign: 'center',
                            lineHeight: 1.35
                          }}>
                          {t(`rfqManagement.rfqsStatus.${status}`, status)}
                        </Typography>
                        {/* {isReached &&
                        index === rfqStatusTimelineReachedIndex &&
                        rfqCurrentStatusDurationDays !== null ? (
                          <Chip
                            label={`ค้าง ${rfqCurrentStatusDurationDays} วัน`}
                            size="small"
                            sx={{
                              height: 20,
                              borderRadius: 999,
                              fontSize: 11,
                              fontWeight: 700,
                              color: '#166534',
                              backgroundColor: '#DCFCE7',
                              border: '1px solid #86EFAC',
                              '& .MuiChip-label': {
                                px: 1
                              }
                            }}
                          />
                        ) : null} */}
                      </Stack>
                    </Stack>
                    {!isLast ? (
                      <Box
                        sx={{
                          flex: '1 1 56px',
                          minWidth: 28,
                          height: 2,
                          borderRadius: 999,
                          backgroundColor:
                            rfqStatusTimelineReachedIndex >= index + 1
                              ? reachedColor
                              : pendingColor,
                          mb: { xs: 4.6, sm: 3.4 }
                        }}
                      />
                    ) : null}
                  </Fragment>
                );
              })}
            </Box>
          </Box>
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
              variant={isDownSm ? 'fullWidth' : 'standard'}
              sx={{
                px: { xs: 0.5, sm: 2 },
                '& .MuiTab-root': {
                  minHeight: 56,
                  textTransform: 'none',
                  fontWeight: 600
                }
              }}>
              <Tab value="detail" label={t('rfqManagement.detail.tabs.detail')} />
              <Tab value="history" label={t('rfqManagement.detail.tabs.history')} />
            </Tabs>
          </Box>

          <TabPanel value="detail" currentTab={tab}>
            <>
              {quotationOptions.length > 0 ? (
                <Box
                  sx={{
                    mb: 2,
                    backgroundColor: BRAND_COLORS.ivory,
                    border: `1px solid ${BRAND_COLORS.sand}`,
                    borderRadius: 3,
                    overflow: 'hidden',
                    boxShadow: '0 12px 30px rgba(15, 23, 42, 0.05)'
                  }}>
                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={1}
                    alignItems={{ xs: 'flex-start', sm: 'center' }}
                    justifyContent="space-between"
                    sx={{ px: 2, py: 1.5, borderBottom: `1px solid ${BRAND_COLORS.sand}` }}>
                    <Stack spacing={0.25}>
                      <Typography variant="h6">รายการใบเสนอราคา</Typography>
                      <Typography variant="body2" color="text.secondary">
                        RFQ นี้มีใบเสนอราคา {quotationOptions.length} ใบ
                      </Typography>
                    </Stack>
                    {activeQuotationNo ? (
                      <Chip size="small" label={`ใช้งาน: ${activeQuotationNo}`} />
                    ) : null}
                  </Stack>
                  <Stack spacing={1.25} sx={{ p: 2 }}>
                    {quotationOptions.map((quotationItem) => {
                      const isActive = quotationItem.quotationNo === activeQuotationNo;
                      const isLatest = Boolean(quotationItem.isLatest);

                      return (
                        <Box
                          key={quotationItem.quotationNo}
                          sx={{
                            border: isActive ? '1px solid #93c5fd' : '1px solid #e2e8f0',
                            borderRadius: 2,
                            p: 1.5,
                            backgroundColor: isActive ? '#eff6ff' : '#fff'
                          }}>
                          <Stack
                            direction={{ xs: 'column', md: 'row' }}
                            spacing={1}
                            alignItems={{ xs: 'flex-start', md: 'center' }}
                            justifyContent="space-between">
                            <Stack spacing={0.75}>
                              <Stack
                                direction="row"
                                spacing={1}
                                alignItems="center"
                                flexWrap="wrap">
                                <Typography variant="subtitle2" fontWeight={700}>
                                  {quotationItem.quotationNo}
                                </Typography>
                                {isLatest ? (
                                  <Chip size="small" color="success" label="ล่าสุด" />
                                ) : null}
                                {isActive ? (
                                  <Chip size="small" color="primary" label="ใช้งาน" />
                                ) : null}
                              </Stack>
                              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                                {quotationItem.docDate ? (
                                  <Typography variant="body2" color="text.secondary">
                                    วันที่เอกสาร: {quotationItem.docDate}
                                  </Typography>
                                ) : null}
                                {quotationItem.revNo !== null &&
                                  quotationItem.revNo !== undefined ? (
                                  <Typography variant="body2" color="text.secondary">
                                    Rev: {quotationItem.revNo}
                                  </Typography>
                                ) : null}
                                {quotationItem.grandTotal !== null &&
                                  quotationItem.grandTotal !== undefined ? (
                                  <Typography variant="body2" color="text.secondary">
                                    รวมเป็นเงิน: {formatNumber(quotationItem.grandTotal)}
                                  </Typography>
                                ) : null}
                              </Stack>
                              {quotationItem.status ? (
                                <Chip
                                  size="small"
                                  label={getDocumentStatusLabel(
                                    quotationItem.status,
                                    quotationItem.statusProfile
                                  )}
                                  sx={getDocumentStatusChipSx(
                                    quotationItem.status,
                                    quotationItem.statusProfile
                                  )}
                                />
                              ) : null}
                            </Stack>
                            <Stack
                              direction={{ xs: 'column', sm: 'row' }}
                              spacing={1}
                              useFlexGap
                              sx={{ width: { xs: '100%', md: 'auto' } }}>
                              <Button
                                variant={isActive ? 'contained' : 'outlined'}
                                onClick={() => setSelectedQuotationNo(quotationItem.quotationNo)}
                                sx={{ minWidth: 120 }}>
                                เลือก
                              </Button>
                              <Button
                                variant="outlined"
                                onClick={() => handleViewQuotationByNo(quotationItem.quotationNo)}
                                sx={{ minWidth: 120 }}>
                                ดูรายละเอียด
                              </Button>
                              <Button
                                variant="outlined"
                                onClick={() => {
                                  void handleDownloadQuotationByNo(quotationItem.quotationNo);
                                }}
                                sx={{ minWidth: 120 }}>
                                ดาวน์โหลด
                              </Button>
                            </Stack>
                          </Stack>
                        </Box>
                      );
                    })}
                  </Stack>
                </Box>
              ) : null}
              <CollapsibleWrapper
                title={t('rfqManagement.detail.sections.general')}
                defaultExpanded
                action={
                  isSalesPermission &&
                    !['QUOTED', 'QUOTATION_ISSUED', 'CANCELED', 'REJECTED', 'CLOSED', 'CONFIRMED_PRICE'].includes(
                      rfq?.status || ''
                    ) ? (
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} useFlexGap>
                      <Button
                        variant="contained"
                        className="btn-amber-orange"
                        startIcon={<DisabledByDefault />}
                        fullWidth={isDownSm}
                        onClick={handleCancelEdit}
                        disabled={formik.isSubmitting || isPictureSubmitting}>
                        {t('button.clear')}
                      </Button>
                      <Button
                        variant="contained"
                        className="btn-emerald-green"
                        startIcon={<Save />}
                        fullWidth={isDownSm}
                        onClick={() => setVisibleConfirmationDialog(true)}
                        disabled={formik.isSubmitting || isPictureSubmitting}>
                        {t('button.save')}
                      </Button>
                    </Stack>
                  ) : null
                }>
                <Grid container spacing={1}>
                  <GridTextField item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label={t('rfqManagement.column.id')}
                      value={rfq?.id || ''}
                      InputLabelProps={{ shrink: true }}
                      InputProps={{ readOnly: true }}
                    />
                  </GridTextField>
                  <GridTextField item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label={t('rfqManagement.column.requestedDate')}
                      value={
                        rfq?.requestedDate
                          ? dayjs(rfq.requestedDate).format('DD/MM/YYYY HH:mm')
                          : ''
                      }
                      InputLabelProps={{ shrink: true }}
                      InputProps={{ readOnly: true }}
                    />
                  </GridTextField>

                  <GridTextField item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label={t('rfqManagement.form.contactName')}
                      name="contactName"
                      value={formik.values.contactName}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={Boolean(formik.touched.contactName && formik.errors.contactName)}
                      helperText={formik.touched.contactName && formik.errors.contactName}
                      InputLabelProps={{ shrink: true }}
                      InputProps={{
                        readOnly: !isSalesPermission,
                        endAdornment: rfq?.customer?.id ? (
                          <InputAdornment position="end">
                            <Chip size="small" label={rfq.customer.id} variant="outlined" />
                          </InputAdornment>
                        ) : undefined
                      }}
                    />
                  </GridTextField>

                  <GridTextField item xs={12} sm={3}>
                    <TextField
                      fullWidth
                      label={t('rfqManagement.form.contactPhone')}
                      name="contactPhone"
                      value={formik.values.contactPhone}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={Boolean(formik.touched.contactPhone && formik.errors.contactPhone)}
                      helperText={formik.touched.contactPhone && formik.errors.contactPhone}
                      InputLabelProps={{ shrink: true }}
                      InputProps={{ readOnly: !isSalesPermission }}
                    />
                  </GridTextField>

                  <GridTextField item xs={12} sm={3}>
                    <TextField
                      select
                      fullWidth
                      label={t('rfqManagement.form.contactChannel')}
                      name="contactChannel"
                      value={formik.values.contactChannel}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={Boolean(formik.touched.contactChannel && formik.errors.contactChannel)}
                      helperText={formik.touched.contactChannel && formik.errors.contactChannel}
                      InputLabelProps={{ shrink: true }}
                      disabled={!isSalesPermission}>
                      <MenuItem value="">-</MenuItem>
                      {formik.values.contactChannel &&
                        !contactChannelOptions.some(
                          (item: SystemConfig) => item.code === formik.values.contactChannel
                        ) ? (
                        <MenuItem value={formik.values.contactChannel}>
                          {formik.values.contactChannel}
                        </MenuItem>
                      ) : null}
                      {contactChannelOptions.map((item: SystemConfig) => (
                        <MenuItem key={item.code} value={item.code}>
                          {item.nameTh || item.nameEn || item.code}
                        </MenuItem>
                      ))}
                    </TextField>
                  </GridTextField>

                  <GridTextField item xs={12} sm={3}>
                    <TextField
                      select
                      fullWidth
                      label={t('rfqManagement.form.rfqTypeCode')}
                      name="rfqTypeCode"
                      value={formik.values.rfqTypeCode}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={Boolean(formik.touched.rfqTypeCode && formik.errors.rfqTypeCode)}
                      helperText={formik.touched.rfqTypeCode && formik.errors.rfqTypeCode}
                      InputLabelProps={{ shrink: true }}
                      disabled={!isSalesPermission}>
                      {(rfqTypeList || []).map((item: SystemConfig) => (
                        <MenuItem key={item.code} value={item.code}>
                          {item.nameTh || item.code}
                        </MenuItem>
                      ))}
                    </TextField>
                  </GridTextField>

                  <GridTextField item xs={12} sm={3}>
                    <TextField
                      fullWidth
                      label={t('rfqManagement.detail.fields.referenceRfqId')}
                      name="referenceRfqId"
                      value={formik.values.referenceRfqId || ''}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      InputLabelProps={{ shrink: true }}
                      InputProps={{
                        readOnly: !isSalesPermission,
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

                  <GridTextField item xs={12} sm={2}>
                    <TextField
                      select
                      fullWidth
                      label={t('rfqManagement.form.orderTypeCode')}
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
                      disabled={!isSalesPermission}>
                      {(orderTypeList || []).map((item: SystemConfig) => (
                        <MenuItem key={item.code} value={item.code}>
                          {item.nameTh || item.code}
                        </MenuItem>
                      ))}
                    </TextField>
                  </GridTextField>
                  <GridTextField item xs={12} sm={2}>
                    <FormControlLabel
                      sx={{ m: 0 }}
                      control={
                        <Checkbox
                          name="requestSample"
                          checked={formik.values.requestSample}
                          onChange={formik.handleChange}
                          disabled={!isSalesPermission}
                        />
                      }
                      label="ขอราคาค่าตีตัวอย่าง"
                    />
                  </GridTextField>
                  <GridTextField item xs={12} sm={2}>
                    <FormControlLabel
                      sx={{ m: 0 }}
                      control={
                        <Checkbox
                          name="requestSampleProduction"
                          checked={formik.values.requestSampleProduction}
                          onChange={formik.handleChange}
                          disabled={!isSalesPermission}
                        />
                      }
                      label="ขอตีตัวอย่าง"
                    />
                  </GridTextField>

                  <GridTextField item xs={12} sm={6}>
                    <TextField
                      select
                      fullWidth
                      label={t('rfqManagement.form.salesId')}
                      name="salesId"
                      value={formik.values.salesId}
                      onChange={(event) => {
                        formik.handleChange(event);
                        formik.setFieldValue('procurementId', '');
                      }}
                      onBlur={formik.handleBlur}
                      error={Boolean(formik.touched.salesId && formik.errors.salesId)}
                      helperText={formik.touched.salesId && formik.errors.salesId}
                      InputLabelProps={{ shrink: true }}
                      disabled={!isSalesPermission || isSalesFetching}>
                      {(salesOptions as SalesRecord[]).map((sales) => (
                        <MenuItem key={sales.salesId} value={sales.salesId}>
                          {`${sales.salesId} - ${sales.nickname || sales.name}`}
                        </MenuItem>
                      ))}
                    </TextField>
                  </GridTextField>

                  <GridTextField item xs={12} sm={6}>
                    <TextField
                      select
                      fullWidth
                      label={t('rfqManagement.detail.fields.procurementId')}
                      name="procurementId"
                      value={formik.values.procurementId}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={Boolean(formik.touched.procurementId && formik.errors.procurementId)}
                      helperText={formik.touched.procurementId && formik.errors.procurementId}
                      InputLabelProps={{ shrink: true }}
                      disabled={
                        !isSalesPermission || !formik.values.salesId || isProcurementFetching
                      }>
                      {!formik.values.salesId ? (
                        <MenuItem disabled value="">
                          กรุณาเลือกเซลล์ที่ดูแลก่อน
                        </MenuItem>
                      ) : null}
                      {procurementOptions.map((procurement: SalesRecord) => (
                        <MenuItem key={procurement.salesId} value={procurement.salesId}>
                          {`${procurement.salesId} - ${procurement.nickname || procurement.name}`}
                        </MenuItem>
                      ))}
                    </TextField>
                  </GridTextField>

                  <GridTextField item xs={12} sm={6}>
                    <TextField
                      select
                      fullWidth
                      label={t('rfqManagement.form.productFamily')}
                      name="productFamily"
                      value={formik.values.productFamily}
                      onChange={handleProductFamilyChange}
                      onBlur={formik.handleBlur}
                      error={Boolean(formik.touched.productFamily && formik.errors.productFamily)}
                      helperText={formik.touched.productFamily && formik.errors.productFamily}
                      InputLabelProps={{ shrink: true }}
                      disabled={!isSalesPermission || isProductFamilyFetching}>
                      {isProductFamilyFetching ? (
                        <MenuItem disabled value="">
                          กำลังโหลดข้อมูล
                        </MenuItem>
                      ) : null}
                      {formik.values.productFamily && !hasProductFamilyOption ? (
                        <MenuItem value={formik.values.productFamily}>
                          {productFamilyLabel || formik.values.productFamily}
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
                      label={t('rfqManagement.form.productUsage')}
                      name="productUsage"
                      value={formik.values.productUsage}
                      onChange={handleProductUsageChange}
                      onBlur={formik.handleBlur}
                      error={Boolean(formik.touched.productUsage && formik.errors.productUsage)}
                      helperText={formik.touched.productUsage && formik.errors.productUsage}
                      InputLabelProps={{ shrink: true }}
                      disabled={
                        !isSalesPermission ||
                        !formik.values.productFamily ||
                        isProductFamilyFetching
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
                      label={t('rfqManagement.form.systemMechanic')}
                      name="systemMechanic"
                      value={formik.values.systemMechanic}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={Boolean(formik.touched.systemMechanic && formik.errors.systemMechanic)}
                      helperText={formik.touched.systemMechanic && formik.errors.systemMechanic}
                      InputLabelProps={{ shrink: true }}
                      disabled={
                        !isSalesPermission || !formik.values.productUsage || isProductFamilyFetching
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
                      select
                      fullWidth
                      label={t('rfqManagement.form.material')}
                      name="material"
                      value={formik.values.material}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={Boolean(formik.touched.material && formik.errors.material)}
                      helperText={formik.touched.material && formik.errors.material}
                      InputLabelProps={{ shrink: true }}
                      disabled={
                        !isSalesPermission ||
                        !formik.values.productFamily ||
                        isProductFamilyFetching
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
                      {materialOptions.map((productMaterial: ProductMaterial) => (
                        <MenuItem key={productMaterial.code} value={productMaterial.code}>
                          {getProductMaterialDisplayName(productMaterial)}
                        </MenuItem>
                      ))}
                    </TextField>
                  </GridTextField>

                  <GridTextField item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label={t('rfqManagement.form.capacity')}
                      name="capacity"
                      value={formik.values.capacity}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={Boolean(formik.touched.capacity && formik.errors.capacity)}
                      helperText={formik.touched.capacity && formik.errors.capacity}
                      InputLabelProps={{ shrink: true }}
                      InputProps={{ readOnly: !isSalesPermission }}
                    />
                  </GridTextField>

                  <GridTextField item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="โครงการ/แบรนด์"
                      InputLabelProps={{ shrink: true }}
                      name="project"
                      value={formik.values.project}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={formik.touched.project && Boolean(formik.errors.project)}
                      helperText={formik.touched.project && formik.errors.project}
                    />
                  </GridTextField>

                  <Grid item xs={12} md={6}>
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
                            : [{ moq: '', targetPrice: '' }]
                          ).map((requestedMoq, index) => {
                            const requestedMoqErrors = formik.errors.requestedMoqs;
                            const itemErrors =
                              Array.isArray(requestedMoqErrors) &&
                                typeof requestedMoqErrors[index] === 'object'
                                ? requestedMoqErrors[index]
                                : undefined;
                            const itemError = itemErrors?.moq;
                            const targetPriceError = itemErrors?.targetPrice;

                            return (
                              <Stack
                                key={`requested-moq-display-${index}`}
                                direction={{ xs: 'column', sm: 'row' }}
                                spacing={1}
                                alignItems={{ xs: 'stretch', sm: 'flex-start' }}>
                                <Stack
                                  direction={{ xs: 'column', sm: 'row' }}
                                  spacing={1}
                                  sx={{ flex: 1 }}>
                                  <TextField
                                    fullWidth
                                    size={isDownSm ? 'small' : 'medium'}
                                    type="number"
                                    label={`${t('rfqManagement.form.requestedMoq')} ${index + 1}`}
                                    value={requestedMoq.moq}
                                    onChange={(event) => {
                                      const nextValues = [...formik.values.requestedMoqs];
                                      nextValues[index] = {
                                        ...nextValues[index],
                                        moq: event.target.value
                                      };
                                      formik.setFieldValue('requestedMoqs', nextValues);
                                    }}
                                    onBlur={() =>
                                      formik.setFieldTouched(`requestedMoqs.${index}.moq`, true)
                                    }
                                    error={Boolean(itemError)}
                                    helperText={itemError}
                                    InputLabelProps={{ shrink: true }}
                                    InputProps={{ readOnly: !isSalesPermission }}
                                    inputProps={{ min: 0, step: '1' }}
                                  />
                                  <TextField
                                    fullWidth
                                    size={isDownSm ? 'small' : 'medium'}
                                    type="number"
                                    label={t('rfqManagement.form.targetPrice')}
                                    value={requestedMoq.targetPrice}
                                    onChange={(event) => {
                                      const nextValues = [...formik.values.requestedMoqs];
                                      nextValues[index] = {
                                        ...nextValues[index],
                                        targetPrice: event.target.value
                                      };
                                      formik.setFieldValue('requestedMoqs', nextValues);
                                    }}
                                    onBlur={() =>
                                      formik.setFieldTouched(
                                        `requestedMoqs.${index}.targetPrice`,
                                        true
                                      )
                                    }
                                    error={Boolean(targetPriceError)}
                                    helperText={targetPriceError}
                                    InputLabelProps={{ shrink: true }}
                                    InputProps={{ readOnly: !isSalesPermission }}
                                    inputProps={{ min: 0, step: '0.0001' }}
                                  />
                                </Stack>
                                {isSalesPermission ? (
                                  <Stack direction="row" spacing={1}>
                                    <IconButton
                                      color="primary"
                                      onClick={() =>
                                        formik.setFieldValue('requestedMoqs', [
                                          ...formik.values.requestedMoqs,
                                          { moq: '', targetPrice: '' }
                                        ])
                                      }>
                                      <Add />
                                    </IconButton>
                                    <IconButton
                                      color="error"
                                      disabled={formik.values.requestedMoqs.length === 1}
                                      onClick={() =>
                                        formik.setFieldValue(
                                          'requestedMoqs',
                                          formik.values.requestedMoqs.filter(
                                            (_, itemIndex) => itemIndex !== index
                                          ).length
                                            ? formik.values.requestedMoqs.filter(
                                              (_, itemIndex) => itemIndex !== index
                                            )
                                            : [{ moq: '', targetPrice: '' }]
                                        )
                                      }>
                                      <DeleteOutline />
                                    </IconButton>
                                  </Stack>
                                ) : null}
                              </Stack>
                            );
                          })}
                        </Stack>
                      </Box>
                    </Stack>
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <TextField
                      select
                      fullWidth
                      label={t('rfqManagement.detail.fields.shippingMethod')}
                      name="shippingMethod"
                      value={formik.values.shippingMethod}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={Boolean(formik.touched.shippingMethod && formik.errors.shippingMethod)}
                      helperText={formik.touched.shippingMethod && formik.errors.shippingMethod}
                      InputLabelProps={{ shrink: true }}
                      disabled={!isSalesPermission}>
                      <MenuItem value="ALL">ทางรถ, ทางเรือ</MenuItem>
                      <MenuItem value="LAND">ทางรถ</MenuItem>
                      <MenuItem value="SEA">ทางเรือ</MenuItem>
                    </TextField>
                  </Grid>
                  <Grid item xs={false} md={9} />
                  <GridTextField item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label={t('rfqManagement.detail.fields.createdDate')}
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
                      label={t('rfqManagement.detail.fields.updatedDate')}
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

                  <GridTextField item xs={12}>
                    <TextField
                      fullWidth
                      multiline
                      minRows={4}
                      label={t('rfqManagement.form.description')}
                      name="description"
                      value={formik.values.description}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={Boolean(formik.touched.description && formik.errors.description)}
                      helperText={formik.touched.description && formik.errors.description}
                      InputLabelProps={{ shrink: true }}
                      InputProps={{ readOnly: !isSalesPermission }}
                    />
                  </GridTextField>

                  <GridTextField item xs={12}>
                    <Typography variant="subtitle1" fontWeight={600}>
                      {t('rfqManagement.form.pictures')}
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
                      {t('rfqManagement.form.attachments')}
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
                            spacing={1.25}
                            justifyContent="space-between"
                            sx={{
                              px: 1.5,
                              py: 1.25,
                              border: `1px solid ${BRAND_COLORS.sand}`,
                              borderRadius: 2,
                              backgroundColor: BRAND_COLORS.ivory
                            }}>
                            <Stack
                              direction={{ xs: 'column', sm: 'row' }}
                              spacing={1}
                              alignItems={{ xs: 'stretch', sm: 'center' }}
                              justifyContent="space-between">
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
                                fullWidth={isDownSm}
                                sx={outlinedActionButtonSx}>
                                {t('rfqManagement.detail.actions.openFile')}
                              </Button>
                            </Stack>
                            {isVideoFile(attachment) ? (
                              <Box
                                component="video"
                                controls
                                preload="metadata"
                                src={getRFQFileUrl(attachment)}
                                sx={{
                                  display: 'block',
                                  width: '100%',
                                  maxWidth: 720,
                                  maxHeight: 420,
                                  borderRadius: 1,
                                  backgroundColor: '#000'
                                }}>
                                เบราว์เซอร์นี้ไม่รองรับการเล่นวิดีโอ
                              </Box>
                            ) : null}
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
                          {t('rfqManagement.form.noAttachments')}
                        </Typography>
                      </Box>
                    )}
                  </GridTextField>
                </Grid>
              </CollapsibleWrapper>
              <CollapsibleWrapper
                title={t('rfqManagement.detail.sections.options')}
                defaultExpanded
                action={
                  canCopyCustomerQuoted ? (
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<ContentCopy fontSize="small" />}
                      sx={outlinedActionButtonSx}
                      onClick={(event) => {
                        event.stopPropagation();
                        void handleCopyCustomerQuoted();
                      }}
                      disabled={isCustomerQuotedCopying}>
                      คัดลอกราคา
                    </Button>
                  ) : null
                }>
                <Stack spacing={2}>
                  {detailOptions.length ? (
                    detailOptions.map((detail, index) => {
                      const sortedTiers = [...(detail.tiers || [])].sort(
                        (left, right) =>
                          getShippingMethodPrefix(left.shippingMethod).localeCompare(
                            getShippingMethodPrefix(right.shippingMethod)
                          ) || left.sortOrder - right.sortOrder
                      );
                      const tierGroups = sortedTiers.reduce<Record<string, RFQDetailTier[]>>(
                        (groups, tier) => {
                          const prefix = getShippingMethodPrefix(tier.shippingMethod);
                          groups[prefix] = [...(groups[prefix] || []), tier];
                          return groups;
                        },
                        {}
                      );
                      const sortedTierSplits = [...(detail.tierSplits || [])].sort(
                        (left, right) => left.quantity - right.quantity || left.id - right.id
                      );
                      const isDraftDetail = detail.id < 0;
                      const detailError = draftDetailErrors[detail.id] || {};
                      const isCollapsed = collapsedDetailOptionIds.includes(detail.id);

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
                                {isDraftDetail ? (
                                  <Grid container spacing={1.5} sx={{ mt: 0.5, maxWidth: 860 }}>
                                    <Grid item xs={12} md={6}>
                                      <TextField
                                        fullWidth
                                        size="small"
                                        label={t('rfqManagement.detail.fields.optionName')}
                                        value={detail.optionName}
                                        InputLabelProps={{ shrink: true }}
                                        error={Boolean(detailError.optionName)}
                                        helperText={detailError.optionName}
                                        onChange={(event) =>
                                          handleDraftDetailChange(
                                            detail.id,
                                            'optionName',
                                            event.target.value
                                          )
                                        }
                                      />
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                      <TextField
                                        fullWidth
                                        size="small"
                                        label="Plan"
                                        value={detail.plan || ''}
                                        InputLabelProps={{ shrink: true }}
                                        onChange={(event) =>
                                          handleDraftDetailChange(
                                            detail.id,
                                            'plan',
                                            event.target.value
                                          )
                                        }
                                      />
                                    </Grid>
                                  </Grid>
                                ) : (
                                  <Typography>
                                    {formatOptionNameWithPlan(
                                      detail.optionName || `Option ${index + 1}`,
                                      detail.plan
                                    )}
                                  </Typography>
                                )}
                              </Stack>
                              {isDraftDetail ? (
                                <Grid container spacing={1.5} sx={{ mt: 0.5, maxWidth: 860 }}>
                                  <Grid item xs={12} md={12}>
                                    <TextField
                                      fullWidth
                                      size="small"
                                      label={t('rfqManagement.detail.fields.spec')}
                                      value={detail.spec}
                                      InputLabelProps={{ shrink: true }}
                                      error={Boolean(detailError.spec)}
                                      helperText={detailError.spec}
                                      onChange={(event) =>
                                        handleDraftDetailChange(
                                          detail.id,
                                          'spec',
                                          event.target.value
                                        )
                                      }
                                    />
                                  </Grid>
                                  <Grid item xs={12} md={12}>
                                    <TextField
                                      fullWidth
                                      size="small"
                                      label={t('rfqManagement.detail.fields.remark')}
                                      value={detail.remark || ''}
                                      InputLabelProps={{ shrink: true }}
                                      onChange={(event) =>
                                        handleDraftDetailChange(
                                          detail.id,
                                          'remark',
                                          event.target.value
                                        )
                                      }
                                    />
                                  </Grid>
                                </Grid>
                              ) : (
                                <>
                                  <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    sx={{ mt: 1, whiteSpace: 'pre-line' }}>
                                    {detail.spec || '-'}
                                  </Typography>
                                  {detail.remark ? (
                                    <Box
                                      sx={{
                                        mt: 1.5,
                                        px: 1.5,
                                        py: 1,
                                        borderRadius: 2,
                                        backgroundColor: '#fff8e1'
                                      }}>
                                      <Typography variant="caption" color="text.secondary">
                                        หมายเหตุ (สำหรับภายในบริษัท)
                                      </Typography>
                                      <Typography variant="body2" fontWeight={600}>
                                        {detail.remark}
                                      </Typography>
                                    </Box>
                                  ) : null}
                                  {detail.recommend ? (
                                    <Box
                                      sx={{
                                        mt: 1.5,
                                        px: 1.5,
                                        py: 1,
                                        borderRadius: 2,
                                        backgroundColor: BRAND_UI.greenTint
                                      }}>
                                      <Typography variant="caption" color="text.secondary">
                                        คำแนะนำ (สำหรับลูกค้า)
                                      </Typography>
                                      <Typography variant="body2" fontWeight={600}>
                                        {detail.recommend}
                                      </Typography>
                                    </Box>
                                  ) : null}
                                  <Box
                                    sx={{
                                      mt: 1.5,
                                      px: 1.5,
                                      py: 1,
                                      borderRadius: 2,
                                      backgroundColor: '#ccebffff'
                                    }}>
                                    <Typography variant="body2">
                                      ราคา ณ วันที่{' '}
                                      {detail.createdDate
                                        ? dayjs(detail.createdDate).format('DD/MM/YYYY HH:mm')
                                        : ''}
                                    </Typography>
                                  </Box>
                                </>
                              )}
                            </Box>
                            <Stack
                              direction="row"
                              spacing={1}
                              sx={{ alignSelf: { xs: 'flex-end', md: 'flex-start' } }}>
                              <IconButton
                                size="small"
                                onClick={() => handleToggleDetailOption(detail.id)}
                                sx={{
                                  color: BRAND_UI.mutedText,
                                  backgroundColor: BRAND_UI.sandTint,
                                  border: '1px solid #dbe3ec',
                                  '&:hover': {
                                    backgroundColor: '#eef2f7'
                                  }
                                }}>
                                {isCollapsed ? (
                                  <ExpandMore fontSize="small" />
                                ) : (
                                  <ExpandLess fontSize="small" />
                                )}
                              </IconButton>
                            </Stack>
                          </Box>

                          <Collapse in={!isCollapsed} timeout="auto" unmountOnExit>
                            <Divider />

                            <Box sx={{ display: { xs: 'none', md: 'block' }, overflowX: 'auto' }}>
                              {isDraftDetail ? (
                                <Box sx={{ p: 2 }}>
                                  <Stack
                                    direction={{ xs: 'column', sm: 'row' }}
                                    justifyContent="space-between"
                                    alignItems={{ xs: 'stretch', sm: 'center' }}
                                    spacing={1.5}
                                    sx={{ mb: 2 }}>
                                    <Typography variant="subtitle1" fontWeight={700}></Typography>
                                    <Button
                                      variant="outlined"
                                      size="small"
                                      startIcon={<Add />}
                                      sx={outlinedActionButtonSx}
                                      onClick={() => handleAddTier(detail.id)}>
                                      เพิ่ม Tier
                                    </Button>
                                  </Stack>
                                  {detailError.tiers ? (
                                    <Typography variant="body2" color="error" sx={{ mb: 1.5 }}>
                                      {detailError.tiers}
                                    </Typography>
                                  ) : null}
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
                                        <TableCell>วิธีการขนส่ง</TableCell>
                                        <TableCell>ค่าขนส่ง</TableCell>
                                        <TableCell align="center">FCL</TableCell>
                                        <TableCell align="center">ขนาดตู้</TableCell>
                                        <TableCell align="right">ราคารวม</TableCell>
                                        <TableCell align="center">จัดการ</TableCell>
                                        <TableCell align="right">ค่าคอม</TableCell>
                                      </TableRow>
                                    </TableHead>
                                    <TableBody>
                                      {sortedTiers.length ? (
                                        sortedTiers.map((tier) => (
                                          <TableRow key={tier.id}>
                                            <TableCell sx={{ minWidth: 140 }}>
                                              <TextField
                                                fullWidth
                                                size="small"
                                                type="number"
                                                value={tier.quantity}
                                                error={Boolean(
                                                  detailError.tierErrors?.[tier.id]?.quantity
                                                )}
                                                helperText={
                                                  detailError.tierErrors?.[tier.id]?.quantity
                                                }
                                                onChange={(event) =>
                                                  handleDraftTierChange(
                                                    detail.id,
                                                    tier.id,
                                                    'quantity',
                                                    event.target.value
                                                  )
                                                }
                                              />
                                            </TableCell>
                                            <TableCell sx={{ minWidth: 140 }}>
                                              <TextField
                                                fullWidth
                                                size="small"
                                                type="number"
                                                value={tier.productPrice}
                                                error={Boolean(
                                                  detailError.tierErrors?.[tier.id]?.productPrice
                                                )}
                                                helperText={
                                                  detailError.tierErrors?.[tier.id]?.productPrice
                                                }
                                                onChange={(event) =>
                                                  handleDraftTierChange(
                                                    detail.id,
                                                    tier.id,
                                                    'productPrice',
                                                    event.target.value
                                                  )
                                                }
                                              />
                                            </TableCell>
                                            <TableCell sx={{ minWidth: 150 }}>
                                              <TextField
                                                fullWidth
                                                size="small"
                                                select
                                                value={tier.shippingMethod || 'LAND'}
                                                onChange={(event) =>
                                                  handleDraftTierChange(
                                                    detail.id,
                                                    tier.id,
                                                    'shippingMethod',
                                                    event.target.value
                                                  )
                                                }>
                                                <MenuItem value="LAND">
                                                  {getShippingMethodLabel('LAND')}
                                                </MenuItem>
                                                <MenuItem value="SEA">
                                                  {getShippingMethodLabel('SEA')}
                                                </MenuItem>
                                              </TextField>
                                            </TableCell>
                                            <TableCell sx={{ minWidth: 150 }}>
                                              <TextField
                                                fullWidth
                                                size="small"
                                                type="number"
                                                value={tier.shippingCost ?? 0}
                                                error={Boolean(
                                                  detailError.tierErrors?.[tier.id]?.shippingCost
                                                )}
                                                helperText={
                                                  detailError.tierErrors?.[tier.id]?.shippingCost
                                                }
                                                onChange={(event) =>
                                                  handleDraftTierChange(
                                                    detail.id,
                                                    tier.id,
                                                    'shippingCost',
                                                    event.target.value
                                                  )
                                                }
                                              />
                                            </TableCell>
                                            <TableCell align="center" sx={{ minWidth: 120 }}>
                                              <FormControlLabel
                                                control={
                                                  <Checkbox
                                                    checked={Boolean(tier.isFcl)}
                                                    onChange={(event) =>
                                                      handleDraftTierFclChange(
                                                        detail.id,
                                                        tier.id,
                                                        event.target.checked
                                                      )
                                                    }
                                                  />
                                                }
                                                label="FCL"
                                              />
                                            </TableCell>
                                            <TableCell align="center">
                                              {formatContainerSizeLabel(tier.containerSize)}
                                            </TableCell>
                                            <TableCell
                                              align="right"
                                              sx={{ fontWeight: 700, color: BRAND_COLORS.green }}>
                                              {formatPrice(tier.totalPrice, tier.currency)}
                                            </TableCell>
                                            <TableCell align="center">
                                              <IconButton
                                                size="small"
                                                onClick={() => handleDeleteTier(detail.id, tier.id)}
                                                sx={{ color: '#c62828' }}>
                                                <DeleteOutline fontSize="small" />
                                              </IconButton>
                                            </TableCell>
                                            <TableCell align="right" sx={{ minWidth: 120 }}>
                                              <TextField
                                                fullWidth
                                                size="small"
                                                type="number"
                                                value={tier.commission ?? ''}
                                                onChange={(event) =>
                                                  handleDraftTierChange(
                                                    detail.id,
                                                    tier.id,
                                                    'commission',
                                                    event.target.value
                                                  )
                                                }
                                              />
                                            </TableCell>
                                          </TableRow>
                                        ))
                                      ) : (
                                        <TableRow>
                                          <TableCell
                                            colSpan={9}
                                            align="center"
                                            sx={{ py: 3, color: 'text.secondary' }}>
                                            ยังไม่มี tier กรุณากด "เพิ่ม Tier"
                                          </TableCell>
                                        </TableRow>
                                      )}
                                    </TableBody>
                                  </Table>
                                </Box>
                              ) : sortedTiers.length ? (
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
                                      <TableCell align="right">ราคาสินค้า</TableCell>
                                      <TableCell align="center">วิธีการขนส่ง</TableCell>
                                      <TableCell align="right">ค่าขนส่ง</TableCell>
                                      <TableCell align="right">ราคารวม</TableCell>
                                      {/* <TableCell align="center">ปิดตู้</TableCell>
                                      <TableCell align="center">ปิดตู้ (Share)</TableCell>
                                      <TableCell align="center">ขนาดตู้</TableCell> */}
                                      <TableCell align="right">ค่าคอม</TableCell>
                                    </TableRow>
                                  </TableHead>
                                  <TableBody>
                                    {Object.entries(tierGroups).flatMap(([prefix, tiers]) => [
                                      <TableRow key={`shipping-group-${prefix}`}>
                                        <TableCell
                                          colSpan={6}
                                          sx={{
                                            py: 0.75,
                                            fontWeight: 700,
                                            color: 'primary.main',
                                            backgroundColor: '#f1f5f9'
                                          }}>
                                          {getShippingMethodLabel(prefix, prefix)}
                                        </TableCell>
                                      </TableRow>,
                                      ...tiers.map((tier) => (
                                        <TableRow
                                          key={tier.id}
                                          sx={{
                                            '&:last-child td': { borderBottom: 0 }
                                          }}>
                                          <TableCell sx={{ fontWeight: 600 }}>
                                            <Stack
                                              direction="row"
                                              spacing={0.5}
                                              alignItems="center">
                                              <span>{formatQuantity(tier.quantity)}</span>
                                              {tier.targetPrice !== null &&
                                                tier.targetPrice !== undefined &&
                                                Number(tier.targetPrice) > 0 ? (
                                                <Tooltip
                                                  title={`Target Price: ${formatPrice(
                                                    tier.targetPrice,
                                                    tier.currency
                                                  )}`}>
                                                  <PriceChange color="error" />
                                                </Tooltip>
                                              ) : null}
                                            </Stack>
                                          </TableCell>
                                          <TableCell align="right">
                                            {formatPrice(tier.productPrice, tier.currency)}
                                          </TableCell>
                                          <TableCell align="center">
                                            {getShippingMethodLabel(tier.shippingMethod)}
                                          </TableCell>
                                          <TableCell
                                            align="right"
                                            sx={{ fontWeight: 700, color: BRAND_COLORS.green }}>
                                            {formatPrice(tier.shippingCost, tier.currency)}
                                          </TableCell>
                                          <TableCell
                                            align="right"
                                            sx={{ fontWeight: 700, color: '#00897b' }}>
                                            {formatPrice(tier.totalPrice, tier.currency)}
                                          </TableCell>
                                          {/* <TableCell align="center">
                                          {tier.isFcl ? 'ใช่' : '-'}
                                        </TableCell>
                                        <TableCell align="center">
                                          {tier.isShareFCL ? 'ใช่' : '-'}
                                        </TableCell>
                                        <TableCell align="center">
                                          {formatContainerSizeLabel(tier.containerSize)}
                                        </TableCell> */}
                                          <TableCell align="right">
                                            {formatPercent(tier.commission)}
                                          </TableCell>
                                        </TableRow>
                                      ))
                                    ])}
                                  </TableBody>
                                </Table>
                              ) : sortedTierSplits.length ? (
                                <Box sx={{ mt: 3 }}>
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
                                        <TableCell align="right">ราคาสินค้า</TableCell>
                                        <TableCell align="right">ราคาขายเฉลี่ยรวมส่ง</TableCell>
                                        <TableCell align="center">วิธีการขนส่ง</TableCell>
                                        <TableCell align="right">ค่าขนส่ง</TableCell>
                                        <TableCell align="right">ราคารวมขนส่ง</TableCell>
                                        <TableCell align="right">ค่าคอม</TableCell>
                                      </TableRow>
                                    </TableHead>
                                    <TableBody>
                                      {sortedTierSplits.map((tierSplit) => (
                                        <TableRow
                                          key={tierSplit.id}
                                          sx={{
                                            '&:last-child td': { borderBottom: 0 }
                                          }}>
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
                                          <TableCell align="right" sx={{ fontWeight: 700 }}>
                                            {formatPrice(tierSplit.totalPrice, tierSplit.currency)}
                                          </TableCell>
                                          <TableCell align="right">
                                            {formatPercent(tierSplit.commission)}
                                          </TableCell>
                                        </TableRow>
                                      ))}
                                    </TableBody>
                                  </Table>
                                </Box>
                              ) : (
                                <Box
                                  sx={{
                                    px: 3,
                                    py: 2.5,
                                    color: 'text.secondary',
                                    fontSize: 14
                                  }}>
                                  ยังไม่มีช่วงราคาในตัวเลือกนี้
                                </Box>
                              )}
                            </Box>

                            <Stack spacing={1.5} sx={{ display: { xs: 'flex', md: 'none' }, p: 2 }}>
                              {isDraftDetail ? (
                                <>
                                  <Stack
                                    direction="row"
                                    justifyContent="space-between"
                                    alignItems="center">
                                    <Typography variant="subtitle1" fontWeight={700}>
                                      Price Tier
                                    </Typography>
                                    <Button
                                      variant="outlined"
                                      size="small"
                                      startIcon={<Add />}
                                      sx={outlinedActionButtonSx}
                                      onClick={() => handleAddTier(detail.id)}>
                                      เพิ่ม Tier
                                    </Button>
                                  </Stack>
                                  {detailError.tiers ? (
                                    <Typography variant="body2" color="error">
                                      {detailError.tiers}
                                    </Typography>
                                  ) : null}
                                  {sortedTiers.length ? (
                                    sortedTiers.map((tier) => (
                                      <Box
                                        key={tier.id}
                                        sx={{
                                          p: 1.5,
                                          border: '1px solid #e5e7eb',
                                          borderRadius: 2,
                                          backgroundColor: BRAND_COLORS.ivory
                                        }}>
                                        <Grid container spacing={1}>
                                          <Grid item xs={12}>
                                            <TextField
                                              fullWidth
                                              size="small"
                                              type="number"
                                              label={t('rfqManagement.form.requestedMoq')}
                                              value={tier.quantity}
                                              error={Boolean(
                                                detailError.tierErrors?.[tier.id]?.quantity
                                              )}
                                              helperText={
                                                detailError.tierErrors?.[tier.id]?.quantity
                                              }
                                              onChange={(event) =>
                                                handleDraftTierChange(
                                                  detail.id,
                                                  tier.id,
                                                  'quantity',
                                                  event.target.value
                                                )
                                              }
                                            />
                                          </Grid>
                                          <Grid item xs={12}>
                                            <TextField
                                              fullWidth
                                              size="small"
                                              type="number"
                                              label={t('rfqManagement.detail.fields.productPrice')}
                                              value={tier.productPrice}
                                              error={Boolean(
                                                detailError.tierErrors?.[tier.id]?.productPrice
                                              )}
                                              helperText={
                                                detailError.tierErrors?.[tier.id]?.productPrice
                                              }
                                              onChange={(event) =>
                                                handleDraftTierChange(
                                                  detail.id,
                                                  tier.id,
                                                  'productPrice',
                                                  event.target.value
                                                )
                                              }
                                            />
                                          </Grid>
                                          <Grid item xs={12}>
                                            <TextField
                                              fullWidth
                                              size="small"
                                              select
                                              label="วิธีการขนส่ง"
                                              value={tier.shippingMethod || 'LAND'}
                                              onChange={(event) =>
                                                handleDraftTierChange(
                                                  detail.id,
                                                  tier.id,
                                                  'shippingMethod',
                                                  event.target.value
                                                )
                                              }>
                                              <MenuItem value="LAND">
                                                {getShippingMethodLabel('LAND')}
                                              </MenuItem>
                                              <MenuItem value="SEA">
                                                {getShippingMethodLabel('SEA')}
                                              </MenuItem>
                                            </TextField>
                                          </Grid>
                                          <Grid item xs={12}>
                                            <TextField
                                              fullWidth
                                              size="small"
                                              type="number"
                                              label="ค่าขนส่ง"
                                              value={tier.shippingCost ?? 0}
                                              error={Boolean(
                                                detailError.tierErrors?.[tier.id]?.shippingCost
                                              )}
                                              helperText={
                                                detailError.tierErrors?.[tier.id]?.shippingCost
                                              }
                                              onChange={(event) =>
                                                handleDraftTierChange(
                                                  detail.id,
                                                  tier.id,
                                                  'shippingCost',
                                                  event.target.value
                                                )
                                              }
                                            />
                                          </Grid>
                                          <Grid item xs={12}>
                                            <TextField
                                              fullWidth
                                              size="small"
                                              type="number"
                                              label="ค่าคอม (%)"
                                              value={tier.commission ?? ''}
                                              onChange={(event) =>
                                                handleDraftTierChange(
                                                  detail.id,
                                                  tier.id,
                                                  'commission',
                                                  event.target.value
                                                )
                                              }
                                            />
                                          </Grid>
                                          <Grid item xs={12}>
                                            <FormControlLabel
                                              control={
                                                <Checkbox
                                                  checked={Boolean(tier.isFcl)}
                                                  onChange={(event) =>
                                                    handleDraftTierFclChange(
                                                      detail.id,
                                                      tier.id,
                                                      event.target.checked
                                                    )
                                                  }
                                                />
                                              }
                                              label="FCL (ส่งเรือแบบปิดตู้)"
                                            />
                                          </Grid>
                                          <Grid item xs={6}>
                                            <Typography variant="caption" color="text.secondary">
                                              ราคารวม
                                            </Typography>
                                            <Typography
                                              variant="body2"
                                              fontWeight={700}
                                              color="#1565c0">
                                              {formatPrice(tier.totalPrice, tier.currency)}
                                            </Typography>
                                          </Grid>
                                          <Grid item xs={6}>
                                            <Typography variant="caption" color="text.secondary">
                                              ค่าคอม
                                            </Typography>
                                            <Typography variant="body2" fontWeight={600}>
                                              {formatPercent(tier.commission)}
                                            </Typography>
                                          </Grid>
                                          <Grid item xs={12}>
                                            <Button
                                              fullWidth
                                              variant="outlined"
                                              color="error"
                                              startIcon={<DeleteOutline />}
                                              sx={outlinedActionButtonSx}
                                              onClick={() => handleDeleteTier(detail.id, tier.id)}>
                                              ลบแถว
                                            </Button>
                                          </Grid>
                                        </Grid>
                                      </Box>
                                    ))
                                  ) : (
                                    <Box
                                      sx={{
                                        p: 1.5,
                                        border: `1px dashed ${BRAND_COLORS.sand}`,
                                        borderRadius: 2,
                                        backgroundColor: BRAND_COLORS.ivory,
                                        color: 'text.secondary'
                                      }}>
                                      ยังไม่มี tier กรุณากด "เพิ่ม Tier"
                                    </Box>
                                  )}
                                </>
                              ) : sortedTiers.length ? (
                                sortedTiers.map((tier) => (
                                  <Box
                                    key={tier.id}
                                    sx={{
                                      p: 1.5,
                                      border: '1px solid #e5e7eb',
                                      borderRadius: 2,
                                      backgroundColor: BRAND_COLORS.ivory
                                    }}>
                                    <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
                                      {formatQuantity(tier.quantity)}
                                    </Typography>
                                    <Grid container spacing={1}>
                                      <Grid item xs={6}>
                                        <Typography variant="caption" color="text.secondary">
                                          ราคาสินค้า
                                        </Typography>
                                        <Typography variant="body2" fontWeight={600}>
                                          {formatPrice(tier.productPrice, tier.currency)}
                                        </Typography>
                                      </Grid>
                                      <Grid item xs={6}>
                                        <Typography variant="caption" color="text.secondary">
                                          วิธีการขนส่ง
                                        </Typography>
                                        <Typography variant="body2" fontWeight={600}>
                                          {getShippingMethodLabel(tier.shippingMethod)}
                                        </Typography>
                                      </Grid>
                                      <Grid item xs={6}>
                                        <Typography variant="caption" color="text.secondary">
                                          ค่าคอม
                                        </Typography>
                                        <Typography variant="body2" fontWeight={600}>
                                          {formatPercent(tier.commission)}
                                        </Typography>
                                      </Grid>
                                      <Grid item xs={6}>
                                        <Typography variant="caption" color="text.secondary">
                                          ค่าขนส่ง
                                        </Typography>
                                        <Typography
                                          variant="body2"
                                          fontWeight={700}
                                          color="#1565c0">
                                          {formatPrice(tier.shippingCost, tier.currency)}
                                        </Typography>
                                      </Grid>
                                      <Grid item xs={6}>
                                        <Typography variant="caption" color="text.secondary">
                                          FCL
                                        </Typography>
                                        <Typography variant="body2" fontWeight={600}>
                                          {tier.isFcl ? 'ใช่' : '-'}
                                        </Typography>
                                      </Grid>
                                      <Grid item xs={6}>
                                        <Typography variant="caption" color="text.secondary">
                                          ขนาดตู้
                                        </Typography>
                                        <Typography variant="body2" fontWeight={600}>
                                          {formatContainerSizeLabel(tier.containerSize)}
                                        </Typography>
                                      </Grid>
                                      <Grid item xs={6}>
                                        <Typography variant="caption" color="text.secondary">
                                          ราคารวม
                                        </Typography>
                                        <Typography
                                          variant="body2"
                                          fontWeight={700}
                                          color="#00897b">
                                          {formatPrice(tier.totalPrice, tier.currency)}
                                        </Typography>
                                      </Grid>
                                    </Grid>
                                  </Box>
                                ))
                              ) : sortedTierSplits.length ? (
                                <Box
                                  sx={{
                                    mt: 1,
                                    p: 1.5,
                                    border: '1px solid #dbe3ec',
                                    borderRadius: 2,
                                    backgroundColor: '#f8fbff'
                                  }}>
                                  <Stack spacing={1}>
                                    {sortedTierSplits.map((tierSplit) => (
                                      <Box
                                        key={tierSplit.id}
                                        sx={{
                                          p: 1.25,
                                          borderRadius: 2,
                                          backgroundColor: BRAND_COLORS.ivory,
                                          border: '1px solid #e5e7eb'
                                        }}>
                                        <Typography
                                          variant="subtitle2"
                                          fontWeight={700}
                                          sx={{ mb: 1 }}>
                                          {formatQuantity(tierSplit.quantity)}
                                        </Typography>
                                        <Grid container spacing={1}>
                                          <Grid item xs={6}>
                                            <Typography variant="caption" color="text.secondary">
                                              ราคาสินค้า
                                            </Typography>
                                            <Typography variant="body2" fontWeight={600}>
                                              {formatPrice(tierSplit.productPrice, tierSplit.currency)}
                                            </Typography>
                                          </Grid>
                                          <Grid item xs={6}>
                                            <Typography variant="caption" color="text.secondary">
                                              ราคาขาย
                                            </Typography>
                                            <Typography variant="body2" fontWeight={600}>
                                              {formatPrice(tierSplit.sellPrice, tierSplit.currency)}
                                            </Typography>
                                          </Grid>
                                          <Grid item xs={6}>
                                            <Typography variant="caption" color="text.secondary">
                                              วิธีการขนส่ง
                                            </Typography>
                                            <Typography variant="body2" fontWeight={600}>
                                              {getShippingMethodLabel(tierSplit.shippingMethod)}
                                            </Typography>
                                          </Grid>
                                          <Grid item xs={6}>
                                            <Typography variant="caption" color="text.secondary">
                                              ค่าขนส่ง
                                            </Typography>
                                            <Typography variant="body2" fontWeight={600}>
                                              {formatPrice(
                                                tierSplit.shippingCost,
                                                tierSplit.currency
                                              )}
                                            </Typography>
                                          </Grid>
                                          <Grid item xs={6}>
                                            <Typography variant="caption" color="text.secondary">
                                              ราคารวม
                                            </Typography>
                                            <Typography
                                              variant="body2"
                                              fontWeight={700}
                                              color="#00897b">
                                              {formatPrice(
                                                tierSplit.totalPrice,
                                                tierSplit.currency
                                              )}
                                            </Typography>
                                          </Grid>
                                          <Grid item xs={6}>
                                            <Typography variant="caption" color="text.secondary">
                                              FCL Share
                                            </Typography>
                                            <Typography variant="body2" fontWeight={600}>
                                              {tierSplit.isShareFCL ? 'ใช่' : '-'}
                                            </Typography>
                                          </Grid>
                                          <Grid item xs={6}>
                                            <Typography variant="caption" color="text.secondary">
                                              ขนาดตู้
                                            </Typography>
                                            <Typography variant="body2" fontWeight={600}>
                                              {formatContainerSizeLabel(tierSplit.containerSize)}
                                            </Typography>
                                          </Grid>
                                          <Grid item xs={6}>
                                            <Typography variant="caption" color="text.secondary">
                                              ค่าคอม
                                            </Typography>
                                            <Typography variant="body2" fontWeight={600}>
                                              {formatPercent(tierSplit.commission)}
                                            </Typography>
                                          </Grid>
                                        </Grid>
                                      </Box>
                                    ))}
                                  </Stack>
                                </Box>
                              ) : (
                                <Box
                                  sx={{
                                    p: 1.5,
                                    border: `1px dashed ${BRAND_COLORS.sand}`,
                                    borderRadius: 2,
                                    backgroundColor: BRAND_COLORS.ivory,
                                    color: 'text.secondary'
                                  }}>
                                  ยังไม่มีช่วงราคาในตัวเลือกนี้
                                </Box>
                              )}
                            </Stack>
                          </Collapse>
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
              <CollapsibleWrapper title="Lead Time" defaultExpanded action={null}>
                {latestSupplierQuoteLeadTimes.length ? (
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
                          <TableCell>Lead Time</TableCell>
                          <TableCell align="center" width="160">
                            ช่วงวัน
                          </TableCell>
                          <TableCell>หมายเหตุ</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {latestSupplierQuoteLeadTimes.map((leadTime) => (
                          <TableRow
                            key={leadTime.id}
                            sx={{
                              '&:last-child td': { borderBottom: 0 }
                            }}>
                            <TableCell sx={{ fontWeight: 600 }}>
                              {formatSupplierQuoteLeadTime(leadTime)}
                            </TableCell>
                            <TableCell align="center">
                              {leadTime.leadTimeDayMin === leadTime.leadTimeDayMax
                                ? `${leadTime.leadTimeDayMin} วัน`
                                : `${leadTime.leadTimeDayMin}-${leadTime.leadTimeDayMax} วัน`}
                            </TableCell>
                            <TableCell>{leadTime.remark || '-'}</TableCell>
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
                      py: 4,
                      px: 2,
                      textAlign: 'center',
                      backgroundColor: BRAND_UI.sandTint
                    }}>
                    <Typography variant="body1" fontWeight={600}>
                      {isSupplierQuotesFetching
                        ? 'กำลังโหลดข้อมูล Lead Time'
                        : 'ยังไม่มีข้อมูล Lead Time'}
                    </Typography>
                  </Box>
                )}
              </CollapsibleWrapper>
              <CollapsibleWrapper
                title={t('rfqManagement.detail.sections.additional')}
                defaultExpanded
                action={null}>
                {additionalCosts.length || draftAdditionalCosts.length ? (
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
                            {t('rfqManagement.detail.additionalCost.name')}
                          </TableCell>
                          <TableCell>
                            {t('rfqManagement.detail.additionalCost.description')}
                          </TableCell>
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
                              {formatAdditionalCostValue(additionalCost.value, additionalCost.unit)}
                            </TableCell>
                          </TableRow>
                        ))}
                        {draftAdditionalCosts.map((additionalCost) => (
                          <TableRow
                            key={additionalCost.id}
                            sx={{
                              '&:last-child td': { borderBottom: 0 }
                            }}>
                            <TableCell sx={{ fontWeight: 600 }}>
                              <TextField
                                fullWidth
                                size="small"
                                placeholder={t('rfqManagement.detail.additionalCost.name')}
                                value={additionalCost.description}
                                onChange={(event) =>
                                  handleDraftAdditionalCostChange(
                                    additionalCost.id,
                                    'description',
                                    event.target.value
                                  )
                                }
                              />
                            </TableCell>
                            <TableCell>
                              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                                <TextField
                                  fullWidth
                                  size="small"
                                  placeholder={t('rfqManagement.detail.additionalCost.value')}
                                  value={additionalCost.value}
                                  onChange={(event) =>
                                    handleDraftAdditionalCostChange(
                                      additionalCost.id,
                                      'value',
                                      event.target.value
                                    )
                                  }
                                />
                                <TextField
                                  fullWidth
                                  size="small"
                                  placeholder={t('rfqManagement.detail.additionalCost.unit')}
                                  value={additionalCost.unit}
                                  onChange={(event) =>
                                    handleDraftAdditionalCostChange(
                                      additionalCost.id,
                                      'unit',
                                      event.target.value
                                    )
                                  }
                                />
                              </Stack>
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
                      py: 4,
                      px: 2,
                      textAlign: 'center',
                      backgroundColor: BRAND_UI.sandTint
                    }}>
                    <Typography variant="body1" fontWeight={600}>
                      {t('rfqManagement.detail.additionalCost.empty')}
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
                                    {(snapshot?.remark || record.remark) && (
                                      <Typography variant="body2" color="text.secondary">
                                        {snapshot?.remark || record.remark}
                                      </Typography>
                                    )}
                                    {(snapshot?.internalRemark || record.internalRemark) && (
                                      <Typography variant="body2" color="text.secondary">
                                        Internal Remark: {snapshot?.internalRemark || record.internalRemark}
                                      </Typography>
                                    )}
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
                                            <TableCell>ค่าส่งทางรถ</TableCell>
                                            <TableCell>ค่าส่งทางเรือ</TableCell>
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
                                              <TableCell>{formatPrice(tier.landFreightCost, tier.currency)}</TableCell>
                                              <TableCell>{formatPrice(tier.seaFreightCost, tier.currency)}</TableCell>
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
                                            <TableRow key={tierSplit.sourceTierSplitId ?? tierSplit.quantity}>
                                              <TableCell>{tierSplit.quantity ?? '-'}</TableCell>
                                              <TableCell>{tierSplit.productPrice ?? '-'}</TableCell>
                                              <TableCell>{tierSplit.sellPrice ?? '-'}</TableCell>
                                              <TableCell>{tierSplit.commission ?? '-'}</TableCell>
                                              <TableCell>{tierSplit.landFreightCost ?? '-'}</TableCell>
                                              <TableCell>{tierSplit.seaFreightCost ?? '-'}</TableCell>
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
        open={visibleDetailSaveConfirmationDialog}
        title={t('rfqManagement.detail.dialogs.saveOptionsTitle')}
        message={t('rfqManagement.detail.dialogs.saveOptionsMessage')}
        confirmText={t('button.confirm')}
        cancelText={t('button.cancel')}
        isShowCancelButton
        isShowConfirmButton
        onConfirm={handleConfirmSaveAllDraftDetails}
        onCancel={() => setVisibleDetailSaveConfirmationDialog(false)}
      />
      <ConfirmDialog
        open={Boolean(selectedDetailToDelete)}
        title={t('rfqManagement.detail.dialogs.deleteOptionTitle')}
        message={t('rfqManagement.detail.dialogs.deleteOptionMessage', {
          optionName:
            selectedDetailToDelete?.optionName || t('rfqManagement.detail.sections.options')
        })}
        confirmText={t('button.confirm')}
        cancelText={t('button.cancel')}
        isShowCancelButton
        isShowConfirmButton
        onConfirm={handleDeleteDetail}
        onCancel={() => setSelectedDetailToDelete(null)}
      />
      <ConfirmDialog
        open={Boolean(selectedAdditionalCostToDelete)}
        title={t('rfqManagement.detail.dialogs.deleteAdditionalCostTitle')}
        message={t('rfqManagement.detail.dialogs.deleteAdditionalCostMessage', {
          description:
            selectedAdditionalCostToDelete?.description ||
            t('rfqManagement.detail.sections.additional')
        })}
        confirmText={t('button.confirm')}
        cancelText={t('button.cancel')}
        isShowCancelButton
        isShowConfirmButton
        onConfirm={handleDeleteAdditionalCost}
        onCancel={() => setSelectedAdditionalCostToDelete(null)}
      />
      <ConfirmDialog
        open={visibleCopyRfqConfirmDialog}
        title="ยืนยันการคัดลอก RFQ"
        message="คุณต้องการคัดลอกข้อมูล RFQ นี้เพื่อสร้าง RFQ ใหม่ใช่หรือไม่"
        confirmText={t('button.confirm')}
        cancelText={t('button.cancel')}
        isShowCancelButton
        isShowConfirmButton
        onConfirm={handleCopyRfq}
        onCancel={() => setVisibleCopyRfqConfirmDialog(false)}
      />
      <Dialog
        open={visibleRequestQuotationChoiceDialog}
        fullWidth
        maxWidth="sm"
        disableEnforceFocus
        onClose={() => setVisibleRequestQuotationChoiceDialog(false)}>
        <DialogTitle>{t('rfqManagement.detail.actions.requestQuotation')}</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <Typography variant="body2" color="text.secondary">
              เลือกวิธีออกใบเสนอราคา
            </Typography>
            <Stack direction="row" spacing={2}>
              <Button
                fullWidth
                variant="contained"
                className="btn-emerald-green"
                onClick={handleRequestQuotationSelf}>
                ออกใบเสนอราคา
              </Button>
              <Button
                fullWidth
                disabled={!config.rfqEnableRequestQuotation}
                variant="contained"
                className="btn-indigo-blue"
                onClick={() => {
                  void handleRequestQuotationAdmin();
                }}>
                แจ้งแอดมิน
              </Button>
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button
            variant="contained"
            onClick={() => setVisibleRequestQuotationChoiceDialog(false)}
            className="btn-crimson-red">
            {t('button.cancel')}
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={visibleMissingCustomerConfirmationDialog}
        fullWidth
        maxWidth="sm"
        disableEnforceFocus
        onClose={() => setVisibleMissingCustomerConfirmationDialog(false)}>
        <DialogTitle>{t('rfqManagement.detail.dialogs.missingCustomerTitle')}</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" color="text.secondary">
            ยังไม่มีข้อมูลลูกค้าในระบบ กรุณาสร้างข้อมูลลูกค้าก่อนออกใบเสนอราคา
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            variant="contained"
            className="btn-indigo-blue"
            onClick={() => {
              setVisibleMissingCustomerConfirmationDialog(false);
              setVisibleLinkCustomerDialog(true);
            }}>
            เชื่อมข้อมูลลูกค้า
          </Button>
          <Button
            variant="contained"
            className="btn-emerald-green"
            onClick={() => {
              setVisibleMissingCustomerConfirmationDialog(false);
              setVisibleCreateCustomerDialog(true);
            }}>
            สร้างลูกค้าใหม่
          </Button>
        </DialogActions>
      </Dialog>
      <ConfirmDialog
        open={visibleRejectRfqDialog}
        title={t('rfqManagement.detail.dialogs.rejectTitle')}
        message={t('rfqManagement.detail.dialogs.rejectMessage', { id: rfq?.id || '' })}
        confirmText={t('button.confirm')}
        cancelText={t('button.cancel')}
        isShowCancelButton
        isShowConfirmButton
        onConfirm={handleRejectRfq}
        onCancel={() => setVisibleRejectRfqDialog(false)}
      />
      <ConfirmDialog
        open={visibleCloseRfqConfirmDialog}
        title={t('rfqManagement.detail.dialogs.closeTitle')}
        message={t('rfqManagement.detail.dialogs.closeMessage', { id: rfq?.id || '' })}
        confirmText={t('button.confirm')}
        cancelText={t('button.cancel')}
        isShowCancelButton
        isShowConfirmButton
        onConfirm={handleOpenCloseRfqDialog}
        onCancel={() => setVisibleCloseRfqConfirmDialog(false)}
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
        open={visibleCloseRfqDialog}
        fullWidth
        maxWidth="sm"
        disableEnforceFocus
        onClose={handleCloseCloseRfqDialog}>
        <DialogTitle>{t('rfqManagement.detail.actions.close')}</DialogTitle>
        <DialogContent dividers>
          <TextField
            select
            fullWidth
            required
            label="เหตุผลในการปิดงาน"
            value={closeRfqReason}
            onChange={(event) => setCloseRfqReason(event.target.value)}
            InputLabelProps={{ shrink: true }}
            sx={{ mb: 2 }}>
            {closeReasonOptions.map((reason) => (
              <MenuItem key={reason.code} value={reason.code}>
                {reason.nameTh || reason.nameEn || reason.code}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            fullWidth
            multiline
            minRows={4}
            label="ระบุเหตุผลในการปิดงานเพิ่มเติม (ไม่บังคับ)"
            value={closeRfqRemark}
            onChange={(event) => setCloseRfqRemark(event.target.value)}
            InputLabelProps={{ shrink: true }}
            placeholder={t('rfqManagement.detail.dialogs.reasonPlaceholder')}
          />
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleCloseCloseRfqDialog}
            className="btn-crimson-red"
            variant="contained">
            {t('button.cancel')}
          </Button>
          <Button
            onClick={handleSubmitCloseRfq}
            className="btn-emerald-green"
            variant="contained"
            disabled={!closeRfqReason}>
            {t('button.confirm')}
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={visibleRequestSpecialPriceDialog}
        fullWidth
        maxWidth="sm"
        disableEnforceFocus
        onClose={handleCloseRequestSpecialPriceDialog}>
        <DialogTitle>{t('rfqManagement.detail.actions.requestSpecialPrice')}</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={3}>
            <Typography variant="body2" color="text.secondary">
              กรุณาระบุราคาที่ต้องการก่อนส่งคำขอทบทวนราคาพิเศษ
            </Typography>
            {requestSpecialPriceTiers.map((tier) => (
              <Stack
                key={tier.id}
                direction="row"
                spacing={1}
                alignItems="flex-start"
                useFlexGap
              // sx={{ flexWrap: 'nowrap', overflowX: 'auto', pb: 0.5 }}
              >
                <TextField
                  label="MOQ"
                  value={tier.quantity}
                  InputProps={{ readOnly: true }}
                  InputLabelProps={{ shrink: true }}
                  sx={{ width: 140 }}
                />
                <TextField
                  type="number"
                  label={t('rfqManagement.form.targetPrice')}
                  value={requestSpecialPriceTargetPrices[tier.id] || ''}
                  onChange={(event) => {
                    setRequestSpecialPriceTargetPrices((previous) => {
                      const next = { ...previous };
                      (rfq?.details || []).forEach((detail) => {
                        detail.tiers.forEach((candidateTier) => {
                          if (Number(candidateTier.quantity) === Number(tier.quantity)) {
                            next[candidateTier.id] = event.target.value;
                          }
                        });
                      });
                      return next;
                    });
                    setRequestSpecialPriceTargetPriceErrors((previous) => ({
                      ...previous,
                      ...Object.fromEntries(
                        (rfq?.details || [])
                          .flatMap((detail) => detail.tiers)
                          .filter(
                            (candidateTier) =>
                              Number(candidateTier.quantity) === Number(tier.quantity)
                          )
                          .map((candidateTier) => [candidateTier.id, ''])
                      )
                    }));
                  }}
                  error={Boolean(requestSpecialPriceTargetPriceErrors[tier.id])}
                  helperText={requestSpecialPriceTargetPriceErrors[tier.id]}
                  inputProps={{ min: 0, step: 'any' }}
                  InputLabelProps={{ shrink: true }}
                  sx={{ width: 150, flexShrink: 0 }}
                />
                <RadioGroup
                  row
                  value={requestSpecialPriceShippingMethods[tier.id] || ''}
                  sx={{ minHeight: 56, alignItems: 'center', flexShrink: 0, whiteSpace: 'nowrap' }}
                  onChange={(event) => {
                    setRequestSpecialPriceShippingMethods((previous) => ({
                      ...previous,
                      [tier.id]: event.target.value as 'LAND' | 'SEA'
                    }));
                    setRequestSpecialPriceTargetPriceErrors((previous) => ({
                      ...previous,
                      [tier.id]: ''
                    }));
                  }}>
                  <FormControlLabel
                    value="LAND"
                    control={<Radio size="small" />}
                    label="รวมส่งทางรถ"
                    disabled={!tier.shippingMethods.includes('LAND')}
                    sx={{ mr: 1 }}
                  />
                  <FormControlLabel
                    value="SEA"
                    control={<Radio size="small" />}
                    label="รวมส่งทางเรือ"
                    disabled={!tier.shippingMethods.includes('SEA')}
                    sx={{ mr: 0 }}
                  />
                </RadioGroup>
              </Stack>
            ))}
            <TextField
              fullWidth
              multiline
              rows={3}
              label="หมายเหตุเพิ่มเติม"
              value={requestSpecialPriceNote}
              onChange={(event) => setRequestSpecialPriceNote(event.target.value)}
              placeholder="ระบุหมายเหตุเพิ่มเติมสำหรับการทบทวนราคาพิเศษ"
              InputLabelProps={{ shrink: true }}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleCloseRequestSpecialPriceDialog}
            className="btn-crimson-red"
            variant="contained">
            {t('button.cancel')}
          </Button>
          <Button
            onClick={handleRequestSpecialPrice}
            className="btn-emerald-green"
            variant="contained"
            disabled={isPictureSubmitting}>
            {t('button.confirm')}
          </Button>
        </DialogActions>
      </Dialog>
      <AddNoteDialog
        open={visibleAddNoteDialog}
        note={noteText}
        onNoteChange={setNoteText}
        onClose={handleCloseAddNoteDialog}
        onConfirm={handleConfirmAddNote}
        isSubmitting={isAddNoteSubmitting}
      />
      <Dialog
        open={visibleConfirmRfqDialog}
        fullWidth
        maxWidth="lg"
        disableEnforceFocus
        onClose={() => setVisibleConfirmRfqDialog(false)}>
        <DialogTitle>{t('rfqManagement.detail.actions.confirmPrice')}</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <Typography variant="body2" color="text.secondary">
              {t('rfqManagement.detail.dialogs.confirmPriceDescription')}
            </Typography>
            {quotationOptions.length > 0 ? (
              <TextField
                select
                fullWidth
                label="เลือกใบเสนอราคา"
                value={selectedQuotationNo}
                onChange={(event) => setSelectedQuotationNo(event.target.value)}
                InputLabelProps={{ shrink: true }}>
                {quotationOptions.map((quotationItem) => (
                  <MenuItem key={quotationItem.quotationNo} value={quotationItem.quotationNo}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography variant="body2">{quotationItem.quotationNo}</Typography>
                      {quotationItem.docDate ? (
                        <Typography variant="caption" color="text.secondary">
                          {quotationItem.docDate}
                        </Typography>
                      ) : null}
                      {quotationItem.status ? (
                        <Chip
                          size="small"
                          label={getDocumentStatusLabel(
                            quotationItem.status,
                            quotationItem.statusProfile
                          )}
                          sx={getDocumentStatusChipSx(
                            quotationItem.status,
                            quotationItem.statusProfile
                          )}
                        />
                      ) : null}
                    </Stack>
                  </MenuItem>
                ))}
              </TextField>
            ) : null}
            {isQuotationFetching ? (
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
                  {t('rfqManagement.detail.dialogs.loadingQuotation')}
                </Typography>
              </Box>
            ) : quotationItems.length ? (
              <Box sx={{ overflowX: 'auto' }}>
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
                      <TableCell align="center" width={64}>
                        {t('rfqManagement.detail.quotationTable.select')}
                      </TableCell>
                      <TableCell>{t('rfqManagement.detail.quotationTable.item')}</TableCell>
                      <TableCell align="center">
                        {t('rfqManagement.detail.quotationTable.quantity')}
                      </TableCell>
                      <TableCell align="center">
                        {t('rfqManagement.detail.quotationTable.shippingMethod')}
                      </TableCell>
                      <TableCell align="center">
                        {t('rfqManagement.detail.quotationTable.unitPrice')}
                      </TableCell>
                      <TableCell align="center">
                        {t('rfqManagement.detail.quotationTable.amount')}
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    <QuotationRfqGroupedRows
                      rows={confirmQuotationRows}
                      fallbackRfqId={quotation?.data.rfqId || quotation?.data.referenceRfqId || params.id}
                      renderRow={(row, index) => {
                        const quotationItem = row.quotationItem;
                        const fallbackShippingMethod =
                          inferQuotationItemShippingMethod(quotationItem.name) || 'LAND';
                        const resolvedShippingMethod = row
                          ? row.shippingMethod
                          : fallbackShippingMethod;
                        const isSelectable = Boolean(row) && (
                          isSampleProductionQuotationItem(quotationItem) ||
                          Boolean(row?.detail && row?.tier && resolvedShippingMethod)
                        );
                        const optionLabel = formatOptionNameWithPlan(
                          row?.detail?.optionName || `Option ${index + 1}`,
                          row?.detail?.plan
                        );
                        const optionCommission = row?.tier?.commission !== null &&
                          row?.tier?.commission !== undefined
                          ? ` (ค่าคอม: ${formatPercent(row.tier.commission)})`
                          : '';
                        const shippingMethodLabel = resolvedShippingMethod
                          ? getShippingMethodLabel(
                            resolvedShippingMethod,
                            '-',
                            Boolean(row?.tier?.isFcl),
                            Boolean(row?.tier?.isShareFCL)
                          )
                          : '';
                        const rowCurrency = 'THB';
                        const unitPrice = quotationItem.unitPrice;
                        const amount = quotationItem.amount;
                        const rowKey = row?.key || `quotation:${quotationItem.id}:${index}`;

                        return (
                          <TableRow
                            key={rowKey}
                            hover
                            selected={selectedConfirmRfqTierKeys.includes(rowKey)}
                            onClick={() => {
                              if (isSelectable) {
                                toggleConfirmRfqTierKey(rowKey);
                              }
                            }}
                            sx={{ cursor: isSelectable ? 'pointer' : 'default' }}>
                            <TableCell align="center">
                              <Checkbox
                                checked={selectedConfirmRfqTierKeys.includes(rowKey)}
                                onClick={(event) => event.stopPropagation()}
                                onChange={() => toggleConfirmRfqTierKey(rowKey)}
                                disabled={!isSelectable}
                                inputProps={{
                                  'aria-label': `${quotationItem.name || optionLabel
                                    } ${formatQuantity(
                                      quotationItem.quantity
                                    )} ${shippingMethodLabel} ${formatPrice(unitPrice, rowCurrency)}`
                                }}
                              />
                            </TableCell>
                            <TableCell>
                              <Stack spacing={0.5}>
                                <Typography variant="body2" fontWeight={700}>
                                  {quotationItem.name || optionLabel}
                                  {optionCommission}
                                </Typography>
                                {quotationItem.spec ? (
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    sx={{ whiteSpace: 'pre-line' }}>
                                    {row?.detail?.spec || ''}
                                  </Typography>
                                ) : null}
                              </Stack>
                            </TableCell>
                            <TableCell align="center" sx={{ fontWeight: 600 }}>
                              {formatQuantity(quotationItem.quantity)}
                            </TableCell>
                            <TableCell>
                              {resolvedShippingMethod ? (
                                <Stack direction="row" spacing={0.75} alignItems="center">
                                  {isSeaShippingMethod(resolvedShippingMethod) ? (
                                    <DirectionsBoat fontSize="small" sx={{ color: '#00897b' }} />
                                  ) : (
                                    <LocalShipping fontSize="small" sx={{ color: BRAND_COLORS.green }} />
                                  )}
                                  <Typography variant="body2">{shippingMethodLabel}</Typography>
                                </Stack>
                              ) : null}
                            </TableCell>
                            <TableCell align="center" sx={{ fontWeight: 700 }}>
                              {formatPrice(unitPrice, rowCurrency)}
                            </TableCell>
                            <TableCell align="center" sx={{ fontWeight: 700 }}>
                              {formatPrice(amount, rowCurrency)}
                            </TableCell>
                          </TableRow>
                        );
                      }}
                    />
                  </TableBody>
                </Table>
              </Box>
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
                  {t('rfqManagement.detail.dialogs.noQuotation')}
                </Typography>
              </Box>
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setVisibleConfirmRfqDialog(false)}
            className="btn-crimson-red"
            variant="contained">
            {t('button.cancel')}
          </Button>
          <Button
            onClick={handleConfirmRfqPrice}
            className="btn-emerald-green"
            variant="contained"
            disabled={!selectedConfirmRfqTierKeys.length}>
            {t('button.confirm')}
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={visibleUrgentDetailDialog}
        onClose={() => setVisibleUrgentDetailDialog(false)}
        maxWidth="sm"
        fullWidth>
        <DialogTitle>{t('rfqManagement.detail.urgent.title')}</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                {t('rfqManagement.detail.urgent.status')}
              </Typography>
              <Typography variant="body1" fontWeight={700}>
                {rfq?.urgentApproval?.status === 'APPROVED'
                  ? t('rfqManagement.detail.urgent.statusApproved')
                  : rfq?.urgentApproval?.status === 'REJECTED'
                    ? t('rfqManagement.detail.urgent.statusRejected')
                    : t('rfqManagement.detail.urgent.statusPending')}
              </Typography>
            </Box>
            <Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                {t('rfqManagement.detail.urgent.requestReason')}
              </Typography>
              <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                {rfq?.urgentApproval?.requestReason || '-'}
              </Typography>
            </Box>
            <Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                {t('rfqManagement.detail.urgent.rejectReason')}
              </Typography>
              <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                {rfq?.urgentApproval?.rejectReason || '-'}
              </Typography>
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setVisibleUrgentDetailDialog(false)} variant="contained">
            {t('button.close')}
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={visibleCustomerTransferDetailDialog}
        onClose={() => {
          if (!isCustomerTransferActionSubmitting) {
            setVisibleCustomerTransferDetailDialog(false);
            setCustomerTransferRejectReason('');
          }
        }}
        maxWidth="sm"
        fullWidth>
        <DialogTitle>รายละเอียดคำขอเปลี่ยนลูกค้า</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>สถานะ</Typography>
              <Typography variant="body1" fontWeight={700}>
                {rfq?.customerTransferApproval?.status === 'APPROVED' ? 'อนุมัติแล้ว' : rfq?.customerTransferApproval?.status === 'REJECTED' ? 'ไม่อนุมัติ' : 'รออนุมัติ'}
              </Typography>
            </Box>
            <Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>ลูกค้าปัจจุบัน</Typography>
              <Typography variant="body1">{rfq?.customerTransferApproval?.payload?.currentCustomerName || '-'}</Typography>
            </Box>
            <Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>เปลี่ยนเป็นลูกค้า</Typography>
              <Typography variant="body1">{rfq?.customerTransferApproval?.payload?.targetCustomerName || '-'}</Typography>
            </Box>
            <Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>เหตุผลการเปลี่ยนลูกค้า</Typography>
              <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{rfq?.customerTransferApproval?.requestReason || rfq?.customerTransferApproval?.payload?.reason || '-'}</Typography>
            </Box>
            <Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>เหตุผลที่ไม่อนุมัติ</Typography>
              <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{rfq?.customerTransferApproval?.rejectReason || '-'}</Typography>
            </Box>
            {rfq?.customerTransferApproval?.status === 'PENDING' && canActOnCustomerTransfer ? (
              <TextField
                required
                fullWidth
                multiline
                minRows={3}
                label="เหตุผลที่ไม่อนุมัติ"
                placeholder="ระบุเหตุผลที่ชัดเจนสำหรับการไม่อนุมัติ"
                value={customerTransferRejectReason}
                onChange={(event) => setCustomerTransferRejectReason(event.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            ) : null}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setVisibleCustomerTransferDetailDialog(false);
              setCustomerTransferRejectReason('');
            }}>
            {t('button.close')}
          </Button>
          {rfq?.customerTransferApproval?.status === 'PENDING' && canActOnCustomerTransfer ? (
            <>
              <Button
                variant="contained"
                color="error"
                disabled={!customerTransferRejectReason.trim() || isCustomerTransferActionSubmitting}
                onClick={async () => {
                  if (!params.id) return;
                  setIsCustomerTransferActionSubmitting(true);
                  try {
                    await toast.promise(
                      rejectRFQCustomerTransfer(params.id, { reason: customerTransferRejectReason.trim() }),
                      { loading: 'กำลังไม่อนุมัติคำขอเปลี่ยนลูกค้า', success: 'ไม่อนุมัติคำขอเปลี่ยนลูกค้าแล้ว', error: 'ไม่สามารถไม่อนุมัติคำขอเปลี่ยนลูกค้าได้' }
                    );
                    setVisibleCustomerTransferDetailDialog(false);
                    setCustomerTransferRejectReason('');
                    await refetchRFQ();
                  } finally { setIsCustomerTransferActionSubmitting(false); }
                }}>
                ไม่อนุมัติ
              </Button>
              <Button
                variant="contained"
                color="success"
                disabled={isCustomerTransferActionSubmitting}
                onClick={async () => {
                  if (!params.id) return;
                  setIsCustomerTransferActionSubmitting(true);
                  try {
                    await toast.promise(approveRFQCustomerTransfer(params.id), { loading: 'กำลังอนุมัติคำขอเปลี่ยนลูกค้า', success: 'อนุมัติคำขอเปลี่ยนลูกค้าแล้ว', error: 'ไม่สามารถอนุมัติคำขอเปลี่ยนลูกค้าได้' });
                    setVisibleCustomerTransferDetailDialog(false);
                    await refetchRFQ();
                  } finally { setIsCustomerTransferActionSubmitting(false); }
                }}>
                อนุมัติ
              </Button>
            </>
          ) : null}
        </DialogActions>
      </Dialog>
      <CreateRFQCustomerDialog
        open={visibleCreateCustomerDialog}
        rfq={rfq}
        onClose={() => setVisibleCreateCustomerDialog(false)}
        onCreated={async (customerId) => {
          if (!params.id) {
            setVisibleCreateCustomerDialog(false);
            return;
          }

          await toast.promise(updateRFQCustomer(params.id, customerId), {
            loading: t('toast.loading'),
            success: t('toast.success'),
            error: t('toast.failed')
          });

          setVisibleCreateCustomerDialog(false);
          await refetchRFQ();

          history.push(ROUTE_PATHS.QUOTATION_CREATE_FROM_RFQ.replace(':rfqId', params.id));
        }}
      />
      <LinkRFQCustomerDialog
        open={visibleLinkCustomerDialog}
        rfq={rfq}
        confirmMessage={'ระบบจะเชื่อมลูกค้าที่เลือกเข้ากับ RFQ นี้'}
        onClose={() => setVisibleLinkCustomerDialog(false)}
        onUpdated={async () => {
          await refetchRFQ();
        }}
      />
      <RequestRFQCustomerTransferDialog
        open={visibleCustomerTransferDialog}
        rfq={rfq}
        onClose={() => setVisibleCustomerTransferDialog(false)}
        onSubmitted={refetchRFQ}
      />
      <Dialog
        open={urgentReasonDialogOpen}
        onClose={() => {
          setUrgentReasonDialogOpen(false);
          setUrgentReason('');
        }}
        fullWidth
        maxWidth="sm">
        <DialogTitle>เหตุผลในการขอราคาแบบเร่งด่วน</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            multiline
            minRows={4}
            margin="dense"
            label="เหตุผล"
            value={urgentReason}
            onChange={(event) => setUrgentReason(event.target.value)}
            InputLabelProps={{ shrink: true }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => {
              setUrgentReasonDialogOpen(false);
              setUrgentReason('');
            }}>
            {t('button.cancel')}
          </Button>
          <Button
            variant="contained"
            disabled={!urgentReason.trim()}
            onClick={async () => {
              if (!params.id) {
                return;
              }

              try {
                setIsPictureSubmitting(true);
                await toast.promise(
                  requestUrgentApprove(params.id, {
                    urgentRequestMessage: urgentReason.trim()
                  }),
                  {
                    loading: t('toast.loading'),
                    success: t('toast.success'),
                    error: t('toast.failed')
                  }
                );
                setUrgentReasonDialogOpen(false);
                setUrgentReason('');
                await refetchRFQ();
              } finally {
                setIsPictureSubmitting(false);
              }
            }}>
            {t('button.confirm')}
          </Button>
        </DialogActions>
      </Dialog>
    </Page>
  );
}
