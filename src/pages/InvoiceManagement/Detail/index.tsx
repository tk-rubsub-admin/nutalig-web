import { BRAND_COLORS, BRAND_UI } from 'theme/brandTokens';
import {
  ArrowBackIos,
  ArrowDropDown,
  Cancel,
  CloudUpload,
  DeleteOutline,
  Description,
  FilePresent,
  Menu as MenuIcon,
  NoteAdd,
  NotificationsActive,
  Payment,
  Save
} from '@mui/icons-material';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme
} from '@mui/material';
import { makeStyles } from '@mui/styles';
import ActivityHistoryTimeline from 'components/ActivityHistoryTimeline';
import DatePicker from 'components/DatePicker';
import DocumentLanguageDialog from 'components/DocumentLanguageDialog';
import DocumentFlow from 'components/DocumentFlow';
import LoadingDialog from 'components/LoadingDialog';
import PageTitle from 'components/PageTitle';
import { GridSearchSection, Wrapper } from 'components/Styled';
import { Page } from 'layout/LayoutRoute';
import {
  ChangeEvent,
  MouseEvent as ReactMouseEvent,
  ReactElement,
  SyntheticEvent,
  useEffect,
  useMemo,
  useState
} from 'react';
import dayjs from 'dayjs';
import ReceivePaymentDialog from 'dialogs/InvoiceManagement/Detail/ReceivePaymentDialog';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { IoPencil } from 'react-icons/io5';
import { useQuery } from 'react-query';
import { useHistory, useLocation, useParams } from 'react-router-dom';
import { ROUTE_PATHS } from 'routes';
import { openDocumentPreview } from 'utils/documentPreview';
import { getActivityHistory } from 'services/ActivityHistory/activity-history-api';
import { getSystemConfig } from 'services/Config/config-api';
import { GROUP_CODE } from 'services/Config/config-type';
import { TemplateLanguage } from 'services/Document/document-type';
import {
  getInvoice,
  cancelInvoice,
  voidInvoice,
  receiveInvoicePayment,
  uploadInvoicePaymentAttachments,
  deleteInvoicePaymentAttachment,
  approveInvoiceRequiredApprove,
  rejectInvoiceRequiredApprove,
  sendAwaitingValidationNotification,
  updateInvoice,
  viewInvoice
} from 'services/Invoice/invoice-api';
import { searchReceipts, viewReceipt } from 'services/Receipt/receipt-api';
import {
  InvoiceItem,
  InvoicePaymentSlipFile,
  InvoiceRecord,
  UpdateInvoiceRequest
} from 'services/Invoice/invoice-type';
import { getSalesOrderV1 } from 'services/SaleOrder/sale-order-api';
import { CustomerSnapshot } from 'services/SaleOrder/sale-order-type';
import { DownloadDocumentResponse } from 'services/general-type';
import { base64ToBlob, DEFAULT_DATE_FORMAT, DEFAULT_DATE_FORMAT_BFF, formatDate } from 'utils';
import { getDocumentStatusChipSx, getDocumentStatusLabel } from 'utils/documentStatus';
import { formatNumber } from 'utils/utils';
import Can from 'auth/Can';
import { useAuth } from 'auth/AuthContext';
import { PERMISSIONS } from 'auth/permissions';
import { ROLES } from 'auth/roles';
import { buildInvoiceDocumentFlowItems } from 'utils/documentFlow';

interface InvoiceDetailParams {
  id: string;
}

interface InvoiceDraft {
  customerPurchaseOrderNo: string;
  dueDate: string;
  deliveryDate: string;
  paymentTerm: string;
  customerSnapshot: CustomerSnapshot;
  remark: string;
  items: Array<{ id: number; unitPrice: string; quantity: string }>;
}

const getTodayDateInputValue = () => new Date().toISOString().slice(0, 10);

const toDateInputValue = (value?: string | null) => {
  if (!value) {
    return '';
  }

  const parsed = dayjs(value, DEFAULT_DATE_FORMAT, true);
  return parsed.isValid() ? parsed.format(DEFAULT_DATE_FORMAT_BFF) : '';
};

const createDraft = (invoice?: InvoiceRecord | null): InvoiceDraft => {
  const customer = invoice?.customer as any;
  return {
    customerPurchaseOrderNo: invoice?.customerPurchaseOrderNo || '',
    dueDate: toDateInputValue(invoice?.dueDate),
    deliveryDate: toDateInputValue(invoice?.deliveryDate),
    paymentTerm: invoice?.customerPaymentTerm?.code || customer?.customerPaymentTerm?.code || '',
    customerSnapshot: {
      customerName:
        invoice?.customerSnapshot?.customerName ||
        invoice?.customerNameSnapshot ||
        customer?.customerName ||
        customer?.companyName ||
        '',
      taxId:
        invoice?.customerSnapshot?.taxId || invoice?.customerTaxIdSnapshot || customer?.taxId || '',
      branchCode: invoice?.customerSnapshot?.branchCode || '',
      branchName: invoice?.customerSnapshot?.branchName || '',
      address:
        invoice?.customerSnapshot?.address ||
        invoice?.customerAddressSnapshot ||
        invoice?.customerAddress?.fullAddress ||
        '',
      contactName:
        invoice?.customerSnapshot?.contactName ||
        invoice?.customerContactSnapshot ||
        invoice?.customerContact?.contactName ||
        '',
      contactNumber:
        invoice?.customerSnapshot?.contactNumber ||
        invoice?.customerPhoneSnapshot ||
        invoice?.customerContact?.contactNumber ||
        ''
    },
    remark: invoice?.remark || '',
    items: (invoice?.items || []).map((item) => ({
      id: item.id,
      unitPrice: String(item.unitPrice ?? 0),
      quantity: String(item.quantity ?? 0)
    }))
  };
};

const toPaymentDateTimeIso = (dateValue: string) => {
  const now = new Date();
  const [year, month, day] = dateValue.split('-').map(Number);
  const paymentDateTime = new Date(
    year,
    (month || 1) - 1,
    day || 1,
    now.getHours(),
    now.getMinutes(),
    now.getSeconds(),
    now.getMilliseconds()
  );
  return paymentDateTime.toISOString();
};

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

function getEmployeeName(invoice?: InvoiceRecord): string {
  const employee = invoice?.saleAccount;
  if (!employee) {
    return '-';
  }

  return (
    [employee.firstNameTh || employee.firstName, employee.lastNameTh || employee.lastName]
      .filter(Boolean)
      .join(' ')
      .trim() || '-'
  );
}

function getCustomerLabel(invoice?: InvoiceRecord): string {
  const customer = invoice?.customer as any;
  return (
    [
      customer?.id ? `(${customer.id})` : '',
      invoice?.customerSnapshot?.customerName ||
      invoice?.customerNameSnapshot ||
      customer?.customerName ||
      customer?.companyName ||
      ''
    ]
      .filter(Boolean)
      .join(' ') || '-'
  );
}

function Info({ label, value }: { label: string; value?: string | number | null }): ReactElement {
  return (
    <Stack spacing={0.25}>
      <Typography sx={{ color: BRAND_UI.mutedText, fontSize: 12, fontWeight: 700 }}>{label}</Typography>
      <Typography
        variant="body2"
        sx={{ fontWeight: 500, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
        {value || '-'}
      </Typography>
    </Stack>
  );
}

function Summary({
  label,
  value,
  strong = false
}: {
  label: string;
  value: number;
  strong?: boolean;
}): ReactElement {
  return (
    <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
      <Typography sx={{ color: BRAND_UI.mutedText, fontSize: 12, fontWeight: 700 }}>{label}</Typography>
      <Typography variant="body2" sx={{ fontWeight: strong ? 700 : 500 }}>
        {formatNumber(value || 0)}
      </Typography>
    </Stack>
  );
}

export default function InvoiceDetail(): ReactElement {
  const { id } = useParams<InvoiceDetailParams>();
  const { getRole, hasPermission } = useAuth();
  const history = useHistory();
  const location = useLocation();
  const { t } = useTranslation();
  const theme = useTheme();
  const isDownSm = useMediaQuery(theme.breakpoints.down('sm'));
  const [tab, setTab] = useState<'detail' | 'history'>('detail');
  const [actionMenuAnchorEl, setActionMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [draft, setDraft] = useState<InvoiceDraft>(createDraft());
  const [receivePaymentDialogOpen, setReceivePaymentDialogOpen] = useState(false);
  const [paymentDate, setPaymentDate] = useState(getTodayDateInputValue);
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<'TRANSFER' | 'CHEQUE' | 'CASH'>('TRANSFER');
  const [chequeBank, setChequeBank] = useState('');
  const [chequeNo, setChequeNo] = useState('');
  const [chequeDate, setChequeDate] = useState('');
  const [chequeBranch, setChequeBranch] = useState('');
  const [paymentSlipFiles, setPaymentSlipFiles] = useState<File[]>([]);
  const [visibleInvoiceLanguageDialog, setVisibleInvoiceLanguageDialog] = useState(false);
  const [isInvoiceDocumentLoading, setIsInvoiceDocumentLoading] = useState(false);
  const [urgentRejectReason, setUrgentRejectReason] = useState('');
  const [isRequiredApproveDialogOpen, setIsRequiredApproveDialogOpen] = useState(false);
  const [isRejectReasonDialogOpen, setIsRejectReasonDialogOpen] = useState(false);
  const [invoiceStatusAction, setInvoiceStatusAction] = useState<'CANCEL' | 'VOID' | null>(null);
  const [invoiceStatusReason, setInvoiceStatusReason] = useState('');
  const useStyles = makeStyles({
    tableHeader: {
      border: `2px solid ${BRAND_COLORS.sand}`,
      fontWeight: 'bold',
      paddingLeft: '10px',
      textAlign: 'center'
    },
    section: {
      backgroundColor: BRAND_COLORS.ivory,
      border: `1px solid ${BRAND_COLORS.sand}`,
      borderRadius: 12,
      padding: 16,
      boxShadow: '0 12px 30px rgba(15, 23, 42, 0.05)'
    },
    specCell: {
      width: 320,
      maxWidth: 320,
      whiteSpace: 'normal',
      wordBreak: 'break-word'
    },
    fitContentCell: {
      width: 1,
      whiteSpace: 'nowrap'
    },
    mobileItemCard: {
      border: '1px solid #e5e7eb',
      borderRadius: 12,
      padding: 14,
      backgroundColor: BRAND_COLORS.ivory
    },
    mobileItemHeader: {
      paddingBottom: 10,
      borderBottom: '1px solid #eef2f7'
    }
  });
  const classes = useStyles();

  const {
    data: invoice,
    isFetching,
    refetch: refetchInvoice
  } = useQuery(['invoice-detail', id], () => getInvoice(id), {
    enabled: Boolean(id),
    refetchOnWindowFocus: false
  });
  const shouldShowRequiredApproveDialog =
    getRole() === ROLES.SUPER_ADMIN &&
    invoice?.requiredApprove === true &&
    invoice?.requiredApproveStatus === 'PENDING_APPROVAL';
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    if (searchParams.get('openPaymentTermApproval') !== '1' || !invoice) {
      return;
    }

    if (shouldShowRequiredApproveDialog) {
      setUrgentRejectReason('');
      setIsRequiredApproveDialogOpen(true);
    }
    searchParams.delete('openPaymentTermApproval');
    const nextSearch = searchParams.toString();
    history.replace(`${location.pathname}${nextSearch ? `?${nextSearch}` : ''}`);
  }, [history, invoice, location.pathname, location.search, shouldShowRequiredApproveDialog]);
  const { data: customerPaymentTermList = [] } = useQuery(
    ['invoice-customer-payment-term', GROUP_CODE.CUSTOMER_PAYMENT_TERM],
    () => getSystemConfig(GROUP_CODE.CUSTOMER_PAYMENT_TERM),
    { refetchOnWindowFocus: false }
  );

  useEffect(() => {
    setDraft(createDraft(invoice));
    setIsEditing(false);
  }, [invoice]);

  useEffect(() => {
    setIsRequiredApproveDialogOpen(shouldShowRequiredApproveDialog);
  }, [shouldShowRequiredApproveDialog]);

  const {
    data: activityHistory = [],
    isFetching: isActivityHistoryFetching,
    refetch: refetchActivityHistory
  } = useQuery(['invoice-activity-history', id], () => getActivityHistory('INVOICE', id), {
    enabled: Boolean(id),
    refetchOnWindowFocus: false
  });

  const { data: relatedReceiptsResponse, isFetching: isReceiptFlowFetching } = useQuery(
    ['invoice-receipts', invoice?.invoiceNo],
    () =>
      searchReceipts(
        {
          keyword: invoice?.invoiceNo
        },
        1,
        10
      ),
    {
      enabled: Boolean(invoice?.invoiceNo),
      refetchOnWindowFocus: false
    }
  );

  const { data: relatedSalesOrder, isFetching: isSalesOrderFlowFetching } = useQuery(
    ['invoice-sales-order', invoice?.salesOrderNo],
    () => getSalesOrderV1(invoice?.salesOrderNo as string),
    {
      enabled: Boolean(invoice?.salesOrderNo),
      refetchOnWindowFocus: false
    }
  );

  const summary = useMemo(() => {
    if (isEditing && invoice) {
      const subTotal = draft.items.reduce(
        (total, item) => total + Number(item.unitPrice || 0) * Number(item.quantity || 0),
        0
      );
      const taxableAmount = Math.max(subTotal - Number(invoice.discount || 0), 0);
      const vat = Number((taxableAmount * Number(invoice.vatRate || 0)).toFixed(2));
      const grandTotal = Number((taxableAmount + vat + Number(invoice.freight || 0)).toFixed(2));
      return {
        subTotal,
        discount: Number(invoice.discount || 0),
        amount: subTotal - Number(invoice.paidTotal || 0) - Number(invoice.freight || 0),
        vat,
        grandTotal,
        paidTotal: Number(invoice.paidTotal || 0),
        outstandingTotal: grandTotal - Number(invoice.paidTotal || 0)
      };
    }
    return {
      subTotal: Number(invoice?.subTotal || 0),
      discount: Number(invoice?.discount || 0),
      amount: Number(invoice?.amount || 0) - Number(invoice?.paidTotal || 0),
      vat: Number(invoice?.vat || 0),
      grandTotal: Number(invoice?.grandTotal || 0),
      paidTotal: Number(invoice?.paidTotal || 0),
      outstandingTotal: Number(invoice?.outstandingTotal || 0)
    };
  }, [invoice, draft.items, isEditing]);

  const paymentAttachments = useMemo(
    () =>
      (invoice?.payments || []).flatMap((payment) => {
        const files: InvoicePaymentSlipFile[] = payment.slipFiles?.length
          ? payment.slipFiles
          : payment.slipFileUrl
            ? [
              {
                id: payment.id,
                fileName: payment.slipFileName,
                originalFileName: payment.slipFileName,
                fileUrl: payment.slipFileUrl,
                contentType: null,
                fileSize: null,
                sortOrder: 1
              }
            ]
            : [];

        return files.map((file) => ({
          paymentId: payment.id,
          paymentDate: payment.paymentDate,
          paymentMethod: payment.paymentMethod,
          file
        }));
      }),
    [invoice?.payments]
  );

  const isReceivePaymentEnabled = Boolean(
    invoice && ['ISSUED', 'PARTIALLY_PAID'].includes(invoice.status)
  );
  const canEditInvoice = Boolean(invoice && ['DRAFT', 'ISSUED', 'PARTIALLY_PAID'].includes(invoice.status));
  const relatedReceipts = relatedReceiptsResponse?.data?.records || [];
  const hasActiveReceipt = relatedReceipts.some(
    (receipt) => receipt.status !== 'CANCELLED' && receipt.status !== 'VOID'
  );
  const hasApprovedPayment = Boolean(
    invoice?.payments?.some((payment) => payment.status === 'APPROVE')
  );
  const canCancelInvoice = Boolean(
    invoice && ['DRAFT', 'ISSUED', 'AWAITING_VALIDATION'].includes(invoice.status)
    && (hasPermission(PERMISSIONS.INVOICE_CREATE) || hasPermission(PERMISSIONS.INVOICE_REVERSE))
    && !hasActiveReceipt
    && !hasApprovedPayment
  );
  const canVoidInvoice = Boolean(
    invoice && ['PARTIALLY_PAID', 'PAID'].includes(invoice.status)
    && hasPermission(PERMISSIONS.INVOICE_REVERSE)
    && !hasActiveReceipt
  );
  const canDownloadInvoice = Boolean(invoice && !['DRAFT'].includes(invoice.status));
  const latestReceipt =
    relatedReceipts.find((record) => record.invoiceNo === invoice?.invoiceNo) ||
    relatedReceipts[0] ||
    null;

  const documentFlowItems = buildInvoiceDocumentFlowItems({
    rfqId: relatedSalesOrder?.rfqId || null,
    quotationNo: invoice?.quotationNo || null,
    salesOrderNo: invoice?.salesOrderNo || null,
    salesOrderStatus: relatedSalesOrder?.status || null,
    salesOrderStatusProfile: relatedSalesOrder?.statusProfile || null,
    invoice: invoice || null,
    latestReceipt,
    isSalesOrderLoading: isSalesOrderFlowFetching,
    isReceiptLoading: isReceiptFlowFetching,
    receiptCount: relatedReceipts.length
  });

  const handleChangeTab = (_event: SyntheticEvent, value: 'detail' | 'history') => {
    setTab(value);
  };

  const isActionMenuOpen = Boolean(actionMenuAnchorEl);

  const handleOpenActionMenu = (event: ReactMouseEvent<HTMLElement>) => {
    setActionMenuAnchorEl(event.currentTarget);
  };

  const handleCloseActionMenu = () => {
    setActionMenuAnchorEl(null);
  };

  const handleOpenInvoiceStatusDialog = (action: 'CANCEL' | 'VOID') => {
    handleCloseActionMenu();
    setInvoiceStatusAction(action);
    setInvoiceStatusReason('');
  };

  const handleConfirmInvoiceStatusChange = async () => {
    if (!invoice?.invoiceNo || !invoiceStatusAction || !invoiceStatusReason.trim()) return;
    setIsSaving(true);
    try {
      await toast.promise(
        invoiceStatusAction === 'CANCEL'
          ? cancelInvoice(invoice.invoiceNo, invoiceStatusReason.trim())
          : voidInvoice(invoice.invoiceNo, invoiceStatusReason.trim()),
        {
          loading: invoiceStatusAction === 'CANCEL' ? 'กำลังยกเลิกใบแจ้งหนี้' : 'กำลัง Void ใบแจ้งหนี้',
          success: invoiceStatusAction === 'CANCEL' ? 'ยกเลิกใบแจ้งหนี้เรียบร้อย' : 'Void ใบแจ้งหนี้เรียบร้อย',
          error: (error) => error?.response?.data?.message || 'ไม่สามารถเปลี่ยนสถานะใบแจ้งหนี้ได้'
        }
      );
      setInvoiceStatusAction(null);
      setInvoiceStatusReason('');
      await Promise.all([refetchInvoice(), refetchActivityHistory()]);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSelectEditInvoice = () => {
    handleCloseActionMenu();
    if (!invoice) {
      return;
    }

    setDraft(createDraft(invoice));
    setIsEditing(true);
  };

  const handleCancelEditInvoice = () => {
    setDraft(createDraft(invoice));
    setIsEditing(false);
  };

  const handleSaveInvoice = async () => {
    if (!invoice?.invoiceNo) {
      return;
    }

    const payload: UpdateInvoiceRequest = {
      customerPurchaseOrderNo: draft.customerPurchaseOrderNo || null,
      dueDate: draft.dueDate || null,
      deliveryDate: draft.deliveryDate || null,
      customerPaymentTerm: draft.paymentTerm || null,
      customerSnapshot: draft.customerSnapshot,
      remark: draft.remark,
      items: draft.items.map((item) => ({
        id: item.id,
        unitPrice: Number(item.unitPrice),
        quantity: Number(item.quantity)
      }))
    };

    if (draft.items.some((item) => !item.quantity || Number(item.quantity) <= 0 || item.unitPrice === '' || Number(item.unitPrice) < 0)) {
      toast.error('กรุณาระบุจำนวนมากกว่า 0 และราคาต่อหน่วยไม่ติดลบ');
      return;
    }

    setIsSaving(true);
    try {
      await toast.promise(updateInvoice(invoice.invoiceNo, payload), {
        loading: t('toast.loading'),
        success: t('toast.success'),
        error: t('toast.failed')
      });
      setIsEditing(false);
      await Promise.all([refetchInvoice(), refetchActivityHistory()]);
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpenReceivePaymentDialog = () => {
    handleCloseActionMenu();
    setPaymentDate(getTodayDateInputValue());
    setPaymentAmount(summary.outstandingTotal || 0);
    setPaymentMethod('TRANSFER');
    setChequeBank('');
    setChequeNo('');
    setChequeDate('');
    setChequeBranch('');
    setPaymentSlipFiles([]);
    setReceivePaymentDialogOpen(true);
  };

  const handleCloseReceivePaymentDialog = () => {
    setReceivePaymentDialogOpen(false);
  };

  const handleUploadPaymentAttachments = async (
    event: ChangeEvent<HTMLInputElement>,
    paymentId: number
  ) => {
    const files = Array.from(event.target.files || []);
    if (!invoice?.invoiceNo || !files.length) return;
    setIsSaving(true);
    try {
      await toast.promise(uploadInvoicePaymentAttachments(invoice.invoiceNo, paymentId, files), {
        loading: t('toast.loading'),
        success: t('toast.success'),
        error: t('toast.failed')
      });
      await refetchInvoice();
    } finally {
      event.target.value = '';
      setIsSaving(false);
    }
  };

  const handleDeletePaymentAttachment = async (paymentId: number, attachmentId: number) => {
    if (!invoice?.invoiceNo || !window.confirm('ยืนยันลบไฟล์แนบนี้หรือไม่')) return;
    setIsSaving(true);
    try {
      await toast.promise(
        deleteInvoicePaymentAttachment(invoice.invoiceNo, paymentId, attachmentId),
        {
          loading: t('toast.loading'),
          success: t('toast.success'),
          error: t('toast.failed')
        }
      );
      await refetchInvoice();
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmitReceivePayment = () => {
    if (!invoice?.invoiceNo || !paymentDate || paymentAmount <= 0) {
      return;
    }

    const formData = new FormData();
    formData.append('paymentDate', toPaymentDateTimeIso(paymentDate));
    formData.append('amount', String(paymentAmount));
    formData.append('paymentMethod', paymentMethod);
    if (paymentMethod === 'CHEQUE') {
      formData.append('chequeBank', chequeBank);
      formData.append('chequeNo', chequeNo);
      formData.append('chequeDate', chequeDate);
      formData.append('chequeBranch', chequeBranch);
    }
    if (paymentMethod === 'TRANSFER') {
      paymentSlipFiles.forEach((file) => {
        formData.append('slipFiles', file);
      });
    }

    void toast
      .promise(receiveInvoicePayment(invoice.invoiceNo, formData), {
        loading: t('toast.loading'),
        success: () => t('toast.success'),
        error: (error) => error?.response?.data?.message || t('toast.failed')
      })
      .then(async () => {
        setReceivePaymentDialogOpen(false);
        await Promise.all([refetchInvoice(), refetchActivityHistory()]);
      });
  };

  const handleOpenInvoiceLanguageDialog = () => {
    handleCloseActionMenu();
    setVisibleInvoiceLanguageDialog(true);
  };

  const handleCloseInvoiceLanguageDialog = () => {
    setVisibleInvoiceLanguageDialog(false);
  };

  const handleSelectInvoiceLanguage = async (language: TemplateLanguage) => {
    if (!invoice?.invoiceNo) {
      return;
    }

    setVisibleInvoiceLanguageDialog(false);
    if (!isDownSm) {
      openDocumentPreview('invoice', invoice.invoiceNo, language);
      return;
    }
    setIsInvoiceDocumentLoading(true);

    try {
      await toast.promise(viewInvoice(invoice.invoiceNo, true, false, language), {
        loading: t('toast.loading'),
        success: (response) => {
          const data = response.data as DownloadDocumentResponse;
          const files = data.files || [];

          if (!files.length) {
            throw new Error('No file');
          }

          files.forEach((file) => {
            const blob = base64ToBlob(file.base64, file.contentType || 'application/pdf');
            const url = URL.createObjectURL(blob);

            const anchor = document.createElement('a');
            anchor.href = url;
            anchor.download = `${invoice.invoiceNo}.pdf`;
            anchor.rel = 'noopener';
            document.body.appendChild(anchor);
            anchor.click();
            anchor.remove();

            setTimeout(() => URL.revokeObjectURL(url), 60_000);
          });

          return t('toast.success');
        },
        error: t('toast.failed')
      });
    } finally {
      setIsInvoiceDocumentLoading(false);
    }
  };

  const handleViewReceipt = async (receiptNo: string) => {
    if (!isDownSm) {
      openDocumentPreview('receipt', receiptNo);
      return;
    }

    await toast.promise(viewReceipt(receiptNo, true, false), {
      loading: t('toast.loading'),
      success: (response) => {
        const data = response.data as DownloadDocumentResponse;
        const files = data.files || [];

        if (!files.length) {
          throw new Error('No file');
        }

        files.forEach((file) => {
          const blob = base64ToBlob(file.base64, file.contentType || 'application/pdf');
          const url = URL.createObjectURL(blob);
          const anchor = document.createElement('a');
          anchor.href = url;
          anchor.download = `${receiptNo}.pdf`;
          document.body.appendChild(anchor);
          anchor.click();
          anchor.remove();
          setTimeout(() => URL.revokeObjectURL(url), 60_000);
        });

        return t('toast.success');
      },
      error: t('toast.failed')
    });
  };

  const handleSendAwaitingValidationNotification = async (paymentId: number) => {
    if (!invoice?.invoiceNo) {
      return;
    }

    await toast.promise(sendAwaitingValidationNotification(invoice.invoiceNo, paymentId), {
      loading: t('toast.loading'),
      success: () => t('toast.success'),
      error: (error) => error?.response?.data?.message || t('toast.failed')
    });
    await Promise.all([refetchInvoice(), refetchActivityHistory()]);
  };

  const handleApproveUrgent = async () => {
    if (!invoice?.invoiceNo) {
      return;
    }

    setIsSaving(true);
    try {
      await toast.promise(approveInvoiceRequiredApprove(invoice.invoiceNo), {
        loading: t('toast.loading'),
        success: t('toast.success'),
        error: (error) => error?.response?.data?.message || t('toast.failed')
      });
      handleCloseUrgentDetailDialog();
      await Promise.all([refetchInvoice(), refetchActivityHistory()]);
    } finally {
      setIsSaving(false);
    }
  };

  const handleRejectUrgent = async () => {
    if (!invoice?.invoiceNo || !urgentRejectReason.trim()) {
      toast.error('กรุณาระบุเหตุผลที่ไม่อนุมัติ');
      return;
    }

    setIsSaving(true);
    try {
      await toast.promise(rejectInvoiceRequiredApprove(invoice.invoiceNo, urgentRejectReason.trim()), {
        loading: t('toast.loading'),
        success: t('toast.success'),
        error: (error) => error?.response?.data?.message || t('toast.failed')
      });
      setUrgentRejectReason('');
      handleCloseUrgentDetailDialog();
      await Promise.all([refetchInvoice(), refetchActivityHistory()]);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCloseUrgentDetailDialog = () => {
    setIsRequiredApproveDialogOpen(false);
  };

  return (
    <Page>
      <PageTitle
        title={
          invoice?.invoiceNo
            ? `ใบแจ้งหนี้เลขที่ ${invoice.invoiceNo}`
            : t('documentManagement.invoice.title')
        }>
        {invoice?.status ? (
          <Chip
            label={getDocumentStatusLabel(invoice.status, invoice.statusProfile)}
            size="small"
            sx={getDocumentStatusChipSx(invoice.status, invoice.statusProfile)}
          />
        ) : null}
        {invoice?.requiredApproveStatus === 'PENDING_APPROVAL' ? (
          <Chip label="รออนุมัติ" size="small" color="warning" />
        ) : null}
        {invoice?.requiredApproveStatus === 'REJECTED' ? (
          <Chip
            label="ไม่อนุมัติ"
            size="small"
            color="error"
            onClick={() => setIsRejectReasonDialogOpen(true)}
            sx={{ cursor: 'pointer' }}
          />
        ) : null}

      </PageTitle>
      <Wrapper>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1}
          useFlexGap
          sx={{
            justifyContent: { sm: 'flex-end' },
            alignItems: { xs: 'stretch', sm: 'center' },
            mb: 2
          }}>
          <Button
            fullWidth={isDownSm}
            variant="contained"
            className="btn-indigo-blue"
            startIcon={<MenuIcon />}
            endIcon={<ArrowDropDown />}
            onClick={handleOpenActionMenu}
            disabled={!invoice}
            aria-controls={isActionMenuOpen ? 'invoice-action-menu' : undefined}
            aria-haspopup="true"
            aria-expanded={isActionMenuOpen ? 'true' : undefined}>
            ตัวเลือก
          </Button>
          <Menu
            id="invoice-action-menu"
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
            <MenuItem
              onClick={handleSelectEditInvoice}
              disabled={!canEditInvoice}
              sx={{ width: '100%' }}>
              <ListItemIcon>
                <IoPencil />
              </ListItemIcon>
              <ListItemText primary="แก้ไขใบแจ้งหนี้" />
            </MenuItem>
            <MenuItem
              onClick={handleOpenInvoiceLanguageDialog}
              disabled={!canDownloadInvoice}
              sx={{ width: '100%' }}>
              <ListItemIcon>
                <Description fontSize="small" />
              </ListItemIcon>
              <ListItemText primary={isDownSm ? 'ดาวน์โหลดไฟล์ใบแจ้งหนี้' : 'ดูใบแจ้งหนี้'} />
            </MenuItem>
            {canCancelInvoice ? (
              <MenuItem
                onClick={() => handleOpenInvoiceStatusDialog('CANCEL')}
                sx={{ width: '100%', color: 'error.main' }}>
                <ListItemIcon sx={{ color: 'error.main' }}><Cancel fontSize="small" /></ListItemIcon>
                <ListItemText primary="ยกเลิกใบแจ้งหนี้" />
              </MenuItem>
            ) : null}
            {canVoidInvoice ? (
              <MenuItem
                onClick={() => handleOpenInvoiceStatusDialog('VOID')}
                sx={{ width: '100%', color: 'error.main' }}>
                <ListItemIcon sx={{ color: 'error.main' }}><Cancel fontSize="small" /></ListItemIcon>
                <ListItemText primary="Void ใบแจ้งหนี้" />
              </MenuItem>
            ) : null}
            <Can permission={PERMISSIONS.RECEIVE_PAYMENT}>
              <MenuItem
                onClick={handleOpenReceivePaymentDialog}
                disabled={!isReceivePaymentEnabled}
                sx={{ width: '100%' }}>
                <ListItemIcon>
                  <Payment fontSize="small" />
                </ListItemIcon>
                <ListItemText primary="รับชำระเงิน" />
              </MenuItem>
            </Can>
          </Menu>
          <Button
            fullWidth={isDownSm}
            variant="contained"
            className="btn-cool-grey"
            startIcon={<ArrowBackIos />}
            onClick={() => history.push(ROUTE_PATHS.SALE_ORDER_MANAGEMENT)}>
            {t('button.back')}
          </Button>
        </Stack>

        <DocumentFlow items={documentFlowItems} />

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
            <Tab value="detail" label="รายละเอียด" />
            <Tab value="history" label="ประวัติ" />
          </Tabs>
        </Box>

        {isEditing ? (
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1}
            useFlexGap
            sx={{
              justifyContent: 'flex-end',
              alignItems: { xs: 'stretch', sm: 'center' },
              mt: 2
            }}>
            <Button
              fullWidth={isDownSm}
              variant="contained"
              className="btn-cool-grey"
              startIcon={<Cancel />}
              onClick={handleCancelEditInvoice}
              disabled={isSaving}>
              {t('button.cancel')}
            </Button>
            <Button
              fullWidth={isDownSm}
              variant="contained"
              className="btn-emerald-green"
              startIcon={<Save />}
              onClick={() => {
                void handleSaveInvoice();
              }}
              disabled={isSaving}>
              {t('button.save')}
            </Button>
          </Stack>
        ) : null}

        <TabPanel value="detail" currentTab={tab}>
          <>
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <Stack spacing={1.25} className={classes.section}>
                  <Typography variant="h6">
                    {t('documentManagement.invoice.generalSection')}
                  </Typography>
                  <Info label={t('documentManagement.invoice.title')} value={invoice?.invoiceNo} />
                  <Info
                    label={t('documentManagement.invoice.referenceSalesOrder')}
                    value={invoice?.salesOrderNo}
                  />
                  {isEditing ? (
                    <TextField
                      label="เลขที่ใบสั่งซื้อของลูกค้า"
                      value={draft.customerPurchaseOrderNo}
                      onChange={(event) => setDraft((previous) => ({ ...previous, customerPurchaseOrderNo: event.target.value }))}
                      InputLabelProps={{ shrink: true }}
                    />
                  ) : (
                    <Info label="เลขที่ใบสั่งซื้อของลูกค้า" value={invoice?.customerPurchaseOrderNo} />
                  )}
                  <Info label={t('documentManagement.invoice.docDate')} value={invoice?.docDate} />
                  {isEditing ? (
                    <DatePicker
                      fullWidth
                      inputVariant="outlined"
                      InputLabelProps={{ shrink: true }}
                      label={t('documentManagement.invoice.dueDate')}
                      format={DEFAULT_DATE_FORMAT}
                      value={
                        draft.dueDate
                          ? dayjs(draft.dueDate, DEFAULT_DATE_FORMAT_BFF).toDate()
                          : null
                      }
                      onChange={(date) =>
                        setDraft((previous) => ({
                          ...previous,
                          dueDate: date
                            ? dayjs(date.toDate()).startOf('day').format(DEFAULT_DATE_FORMAT_BFF)
                            : ''
                        }))
                      }
                    />
                  ) : (
                    <Info label={t('documentManagement.invoice.dueDate')} value={invoice?.dueDate} />
                  )}
                  <Info
                    label={t('documentManagement.invoice.currency')}
                    value={invoice?.currency || 'THB'}
                  />
                  <Info label="Revision" value={invoice?.revNo ?? '-'} />
                  {isEditing ? (
                    <Stack spacing={0.25}>
                      <DatePicker
                        fullWidth
                        inputVariant="outlined"
                        InputLabelProps={{ shrink: true }}
                        label="วันที่ส่งสินค้า"
                        format={DEFAULT_DATE_FORMAT}
                        value={
                          draft.deliveryDate
                            ? dayjs(draft.deliveryDate, DEFAULT_DATE_FORMAT_BFF).toDate()
                            : null
                        }
                        onChange={(date) => {
                          if (!date) {
                            setDraft((previous) => ({
                              ...previous,
                              deliveryDate: ''
                            }));
                            return;
                          }

                          setDraft((previous) => ({
                            ...previous,
                            deliveryDate: dayjs(date.toDate())
                              .startOf('day')
                              .format(DEFAULT_DATE_FORMAT_BFF)
                          }));
                        }}
                      />
                    </Stack>
                  ) : (
                    <Info label="วันที่ส่งสินค้า" value={invoice?.deliveryDate || '-'} />
                  )}
                </Stack>
              </Grid>

              <Grid item xs={12} md={4}>
                <Stack spacing={1.25} className={classes.section}>
                  <Typography variant="h6">
                    {t('documentManagement.invoice.customerSection.title')}
                  </Typography>
                  <Info
                    label={t('customerManagement.column.id')}
                    value={invoice?.customer?.id || '-'}
                  />
                  {isEditing ? (
                    <>
                      <TextField
                        label="ชื่อลูกค้า"
                        value={draft.customerSnapshot.customerName}
                        onChange={(event) =>
                          setDraft((previous) => ({
                            ...previous,
                            customerSnapshot: {
                              ...previous.customerSnapshot,
                              customerName: event.target.value
                            }
                          }))
                        }
                      />
                      <TextField
                        label="เลขประจำตัวผู้เสียภาษี"
                        value={draft.customerSnapshot.taxId}
                        onChange={(event) =>
                          setDraft((previous) => ({
                            ...previous,
                            customerSnapshot: {
                              ...previous.customerSnapshot,
                              taxId: event.target.value
                            }
                          }))
                        }
                      />
                      <TextField
                        label="รหัสสาขา"
                        value={draft.customerSnapshot.branchCode}
                        onChange={(event) =>
                          setDraft((previous) => ({
                            ...previous,
                            customerSnapshot: {
                              ...previous.customerSnapshot,
                              branchCode: event.target.value
                            }
                          }))
                        }
                      />
                      <TextField
                        label="ชื่อสาขา"
                        value={draft.customerSnapshot.branchName}
                        onChange={(event) =>
                          setDraft((previous) => ({
                            ...previous,
                            customerSnapshot: {
                              ...previous.customerSnapshot,
                              branchName: event.target.value
                            }
                          }))
                        }
                      />
                      <TextField
                        label="ชื่อผู้ติดต่อ"
                        value={draft.customerSnapshot.contactName}
                        onChange={(event) =>
                          setDraft((previous) => ({
                            ...previous,
                            customerSnapshot: {
                              ...previous.customerSnapshot,
                              contactName: event.target.value
                            }
                          }))
                        }
                      />
                      <TextField
                        label="เบอร์โทรผู้ติดต่อ"
                        value={draft.customerSnapshot.contactNumber}
                        onChange={(event) =>
                          setDraft((previous) => ({
                            ...previous,
                            customerSnapshot: {
                              ...previous.customerSnapshot,
                              contactNumber: event.target.value
                            }
                          }))
                        }
                      />
                      <TextField
                        label="ที่อยู่"
                        multiline
                        minRows={2}
                        value={draft.customerSnapshot.address}
                        onChange={(event) =>
                          setDraft((previous) => ({
                            ...previous,
                            customerSnapshot: {
                              ...previous.customerSnapshot,
                              address: event.target.value
                            }
                          }))
                        }
                      />
                      <TextField
                        select
                        label={t('customerManagement.column.paymentTerm')}
                        value={draft.paymentTerm}
                        onChange={(event) =>
                          setDraft((previous) => ({ ...previous, paymentTerm: event.target.value }))
                        }>
                        {customerPaymentTermList.map((option) => (
                          <MenuItem key={option.code} value={option.code}>
                            {option.nameTh || option.nameEn || option.code}
                          </MenuItem>
                        ))}
                      </TextField>
                    </>
                  ) : (
                    <>
                      <Info
                        label="เลขประจำตัวผู้เสียภาษี"
                        value={
                          invoice?.customerSnapshot?.taxId ||
                          invoice?.customerTaxIdSnapshot ||
                          invoice?.customer?.taxId
                        }
                      />
                      <Info
                        label="สาขา"
                        value={
                          [
                            invoice?.customerSnapshot?.branchCode,
                            invoice?.customerSnapshot?.branchName
                          ]
                            .filter(Boolean)
                            .join(' ') || '-'
                        }
                      />
                      <Info
                        label={t('documentManagement.invoice.customerSection.address')}
                        value={
                          invoice?.customerSnapshot?.address ||
                          invoice?.customerAddressSnapshot ||
                          invoice?.customerAddress?.fullAddress ||
                          '-'
                        }
                      />
                      <Info
                        label={t('documentManagement.invoice.customerSection.contactName')}
                        value={
                          invoice?.customerSnapshot?.contactName ||
                          invoice?.customerContactSnapshot ||
                          invoice?.customerContact?.contactName ||
                          '-'
                        }
                      />
                      <Info
                        label={t('documentManagement.invoice.customerSection.contactNumber')}
                        value={
                          invoice?.customerSnapshot?.contactNumber ||
                          invoice?.customerPhoneSnapshot ||
                          invoice?.customerContact?.contactNumber ||
                          '-'
                        }
                      />
                      <Info
                        label={t('customerManagement.column.paymentTerm')}
                        value={
                          invoice?.customerPaymentTerm?.nameTh ||
                          invoice?.customerPaymentTerm?.nameEn ||
                          invoice?.customerPaymentTerm?.code ||
                          invoice?.customer?.customerPaymentTerm?.nameTh ||
                          invoice?.customer?.customerPaymentTerm?.code ||
                          '-'
                        }
                      />
                    </>
                  )}
                </Stack>
              </Grid>

              <Grid item xs={12} md={4}>
                <Stack spacing={1.25} className={classes.section}>
                  <Typography variant="h6">
                    {t('documentManagement.invoice.salesSection.title')}
                  </Typography>
                  <Info
                    label={t('documentManagement.invoice.salesSection.salesAccount')}
                    value={getEmployeeName(invoice)}
                  />
                  <Info
                    label={t('documentManagement.invoice.salesSection.coSalesAccount')}
                    value={invoice?.coSaleId || '-'}
                  />
                  <Info
                    label={t('documentManagement.invoice.salesSection.status')}
                    value={getDocumentStatusLabel(invoice?.status, invoice?.statusProfile)}
                  />
                  {invoice?.status === 'CANCELLED' || invoice?.status === 'VOID' ? (
                    <Info label="เหตุผล" value={invoice.statusReason || '-'} />
                  ) : null}
                </Stack>
              </Grid>

              <Grid item xs={12}>
                <Stack spacing={1.25} className={classes.section}>
                  <Typography variant="h6">{t('documentManagement.invoice.remark')}</Typography>
                  {isEditing ? (
                    <TextField
                      multiline
                      minRows={2}
                      label={t('documentManagement.invoice.remark')}
                      value={draft.remark}
                      onChange={(event) =>
                        setDraft((previous) => ({ ...previous, remark: event.target.value }))
                      }
                    />
                  ) : (
                    <Typography
                      variant="body2"
                      sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                      {invoice?.remark || '-'}
                    </Typography>
                  )}
                </Stack>
              </Grid>
            </Grid>

            <GridSearchSection container>
              {isDownSm ? (
                <Stack spacing={1.25} sx={{ width: '100%' }}>
                  {invoice?.items?.length ? (
                    invoice.items.map((item: InvoiceItem, index: number) => (
                      <Stack
                        key={item.id || index}
                        spacing={1.25}
                        className={classes.mobileItemCard}>
                        <Stack spacing={0.35} className={classes.mobileItemHeader}>
                          <Typography variant="caption" color="text.secondary" fontWeight={700}>
                            รายการที่ {item.lineNo || index + 1}
                          </Typography>
                          <Typography
                            variant="body2"
                            fontWeight={700}
                            sx={{ wordBreak: 'break-word' }}>
                            {item.name || '-'}
                          </Typography>
                        </Stack>
                        <Stack spacing={1}>
                          <Info
                            label={t('documentManagement.invoice.itemSection.spec')}
                            value={item.spec || '-'}
                          />
                          <Grid container spacing={1.25}>
                            <Grid item xs={6}>
                              {isEditing ? (
                                <TextField
                                  fullWidth
                                  type="number"
                                  label={t('documentManagement.invoice.itemSection.unitPrice')}
                                  value={draft.items[index]?.unitPrice ?? ''}
                                  inputProps={{ min: 0, step: 'any' }}
                                  onChange={(event) => setDraft((previous) => ({
                                    ...previous,
                                    items: previous.items.map((line, lineIndex) => lineIndex === index
                                      ? { ...line, unitPrice: event.target.value } : line)
                                  }))}
                                />
                              ) : <Info label={t('documentManagement.invoice.itemSection.unitPrice')} value={formatNumber(item.unitPrice || 0)} />}
                            </Grid>
                            <Grid item xs={6}>
                              {isEditing ? (
                                <TextField
                                  fullWidth
                                  type="number"
                                  label={t('documentManagement.invoice.itemSection.quantity')}
                                  value={draft.items[index]?.quantity ?? ''}
                                  inputProps={{ min: 0, step: 'any' }}
                                  onChange={(event) => setDraft((previous) => ({
                                    ...previous,
                                    items: previous.items.map((line, lineIndex) => lineIndex === index
                                      ? { ...line, quantity: event.target.value } : line)
                                  }))}
                                />
                              ) : <Info label={t('documentManagement.invoice.itemSection.quantity')} value={formatNumber(item.quantity || 0)} />}
                            </Grid>
                            <Grid item xs={12}>
                              <Stack
                                direction="row"
                                justifyContent="space-between"
                                alignItems="center"
                                sx={{
                                  px: 1.25,
                                  py: 1,
                                  borderRadius: 2,
                                  backgroundColor: BRAND_UI.sandTint,
                                  border: `1px solid ${BRAND_COLORS.sand}`
                                }}>
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                  fontWeight={700}>
                                  {t('documentManagement.invoice.itemSection.totalAmount')}
                                </Typography>
                                <Typography variant="body2" fontWeight={700}>
                                  {formatNumber(isEditing
                                    ? Number(draft.items[index]?.unitPrice || 0) * Number(draft.items[index]?.quantity || 0)
                                    : item.amount || 0)}
                                </Typography>
                              </Stack>
                            </Grid>
                          </Grid>
                        </Stack>
                      </Stack>
                    ))
                  ) : (
                    <Typography align="center">{t('warning.noResultList')}</Typography>
                  )}
                </Stack>
              ) : (
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell
                          align="center"
                          className={`${classes.tableHeader} ${classes.fitContentCell}`}>
                          #
                        </TableCell>
                        <TableCell className={`${classes.tableHeader} ${classes.fitContentCell}`}>
                          {t('documentManagement.invoice.itemSection.name')}
                        </TableCell>
                        <TableCell className={`${classes.tableHeader} ${classes.specCell}`}>
                          {t('documentManagement.invoice.itemSection.spec')}
                        </TableCell>
                        <TableCell
                          align="right"
                          className={`${classes.tableHeader} ${classes.fitContentCell}`}>
                          {t('documentManagement.invoice.itemSection.unitPrice')}
                        </TableCell>
                        <TableCell
                          align="right"
                          className={`${classes.tableHeader} ${classes.fitContentCell}`}>
                          {t('documentManagement.invoice.itemSection.quantity')}
                        </TableCell>
                        <TableCell
                          align="right"
                          className={`${classes.tableHeader} ${classes.fitContentCell}`}>
                          {t('documentManagement.invoice.itemSection.totalAmount')}
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {invoice?.items?.length ? (
                        invoice.items.map((item: InvoiceItem, index: number) => (
                          <TableRow key={item.id || index}>
                            <TableCell align="center" className={classes.fitContentCell}>
                              {item.lineNo || index + 1}
                            </TableCell>
                            <TableCell className={classes.fitContentCell}>
                              {item.name || '-'}
                            </TableCell>
                            <TableCell className={classes.specCell}>{item.spec || '-'}</TableCell>
                            <TableCell align="right" className={classes.fitContentCell}>
                              {isEditing ? <TextField size="small" type="number" value={draft.items[index]?.unitPrice ?? ''} inputProps={{ min: 0, step: 'any' }} onChange={(event) => setDraft((previous) => ({ ...previous, items: previous.items.map((line, lineIndex) => lineIndex === index ? { ...line, unitPrice: event.target.value } : line) }))} /> : formatNumber(item.unitPrice || 0)}
                            </TableCell>
                            <TableCell align="right" className={classes.fitContentCell}>
                              {isEditing ? <TextField size="small" type="number" value={draft.items[index]?.quantity ?? ''} inputProps={{ min: 0, step: 'any' }} onChange={(event) => setDraft((previous) => ({ ...previous, items: previous.items.map((line, lineIndex) => lineIndex === index ? { ...line, quantity: event.target.value } : line) }))} /> : formatNumber(item.quantity || 0)}
                            </TableCell>
                            <TableCell align="right" className={classes.fitContentCell}>
                              {formatNumber(isEditing
                                ? Number(draft.items[index]?.unitPrice || 0) * Number(draft.items[index]?.quantity || 0)
                                : item.amount || 0)}
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={6} align="center">
                            {t('warning.noResultList')}
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </GridSearchSection>

            <GridSearchSection container spacing={2} justifyContent="flex-end">
              <Grid item xs={12} md={4}>
                <Stack spacing={1.25} className={classes.section}>
                  <Typography variant="h6">
                    {t('documentManagement.invoice.summarySection.title')}
                  </Typography>
                  <Summary
                    label={t('documentManagement.invoice.summarySection.subtotal')}
                    value={summary.subTotal}
                  />
                  <Summary
                    label={t('documentManagement.invoice.summarySection.discount')}
                    value={summary.discount}
                  />
                  <Summary
                    label={t('documentManagement.invoice.summarySection.depositAmount')}
                    value={summary.amount}
                  />
                  <Summary
                    label={t('documentManagement.invoice.summarySection.vat')}
                    value={summary.vat}
                  />
                  <Summary
                    label={t('documentManagement.invoice.summarySection.grandTotal')}
                    value={summary.grandTotal}
                    strong
                  />
                  <Summary label="ชำระแล้ว" value={summary.paidTotal} />
                  <Summary label="คงเหลือ" value={summary.outstandingTotal} />
                </Stack>
              </Grid>
            </GridSearchSection>

            <GridSearchSection container sx={{ mt: 0 }}>
              <Grid item xs={12}>
                <Stack spacing={1.25} className={classes.section}>
                  <Typography variant="h6">ประวัติการรับชำระเงิน</Typography>
                  {invoice?.payments?.length ? (
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell align="center" className={classes.tableHeader}>
                              วิธีชำระเงิน
                            </TableCell>
                            <TableCell align="center" className={classes.tableHeader}>
                              วันเวลาทำรายการ
                            </TableCell>
                            <TableCell align="center" className={classes.tableHeader}>
                              วันที่รับชำระ
                            </TableCell>
                            <TableCell align="left" className={classes.tableHeader}>
                              ข้อมูลเช็ค
                            </TableCell>
                            <TableCell align="right" className={classes.tableHeader}>
                              จำนวนเงิน
                            </TableCell>
                            <TableCell align="center" className={classes.tableHeader}>
                              ดำเนินการ
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {invoice.payments.map((payment) => (
                            <TableRow key={payment.id}>
                              <TableCell align="center">
                                {payment.paymentMethod === 'TRANSFER'
                                  ? 'โอนเงิน'
                                  : payment.paymentMethod === 'CHEQUE'
                                    ? 'เช็ค'
                                    : payment.paymentMethod === 'CASH'
                                      ? 'เงินสด'
                                      : '-'}
                              </TableCell>
                              <TableCell align="center">
                                {payment.createdDate
                                  ? formatDate(payment.createdDate, 'DD/MM/YYYY HH:mm')
                                  : '-'}
                              </TableCell>
                              <TableCell align="center">
                                {payment.paymentDate
                                  ? formatDate(payment.paymentDate, 'DD/MM/YYYY')
                                  : '-'}
                              </TableCell>
                              <TableCell align="left">
                                {payment.paymentMethod === 'CHEQUE'
                                  ? [
                                    payment.chequeBank ? `ธนาคาร ${payment.chequeBank}` : null,
                                    payment.chequeNo ? `เลขที่ ${payment.chequeNo}` : null,
                                    payment.chequeDate
                                      ? `วันที่ ${formatDate(payment.chequeDate, 'DD/MM/YYYY')}`
                                      : null,
                                    payment.chequeBranch ? `สาขา ${payment.chequeBranch}` : null
                                  ]
                                    .filter(Boolean)
                                    .join(' | ') || '-'
                                  : '-'}
                              </TableCell>
                              <TableCell align="right">
                                {formatNumber(payment.amount || 0)}
                              </TableCell>
                              <TableCell align="center">
                                {payment.receiptNo ? (
                                  <Tooltip title="ดาวน์โหลดใบเสร็จรับเงิน">
                                    <Button
                                      size="small"
                                      variant="text"
                                      onClick={() =>
                                        handleViewReceipt(payment.receiptNo as string)
                                      }>
                                      <Description />
                                    </Button>
                                  </Tooltip>
                                ) : (
                                  <Tooltip title="สร้างใบเสร็จรับเงิน">
                                    <Button
                                      size="small"
                                      variant="text"
                                      onClick={() =>
                                        history.push(
                                          ROUTE_PATHS.RECEIPT_CREATE_FROM_INVOICE_PAYMENT.replace(
                                            ':invoiceId',
                                            invoice.invoiceNo
                                          ).replace(':paymentId', String(payment.id))
                                        )
                                      }>
                                      <NoteAdd />
                                    </Button>
                                  </Tooltip>
                                )}
                                {invoice.status === 'AWAITING_VALIDATION' ? (
                                  <Tooltip title="ส่งแจ้งเตือน">
                                    <Button
                                      size="small"
                                      variant="text"
                                      onClick={() => {
                                        void handleSendAwaitingValidationNotification(payment.id);
                                      }}>
                                      <NotificationsActive />
                                    </Button>
                                  </Tooltip>
                                ) : null}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      ยังไม่มีประวัติการรับชำระเงิน
                    </Typography>
                  )}
                </Stack>
              </Grid>
            </GridSearchSection>

            <GridSearchSection container sx={{ mt: 0 }}>
              <Grid item xs={12}>
                <Stack spacing={1.25} className={classes.section}>
                  <Typography variant="h6">ไฟล์แนบการรับชำระเงิน</Typography>
                  {invoice?.payments?.length ? (
                    <Stack direction="row" spacing={1} flexWrap="wrap">
                      {invoice.payments.map((payment) => (
                        <Button
                          key={`upload-${payment.id}`}
                          component="label"
                          size="small"
                          variant="outlined"
                          startIcon={<CloudUpload />}>
                          อัปโหลดไฟล์แนบ #{payment.id}
                          <input
                            hidden
                            type="file"
                            multiple
                            accept="image/*,.pdf"
                            onChange={(event) => handleUploadPaymentAttachments(event, payment.id)}
                          />
                        </Button>
                      ))}
                    </Stack>
                  ) : null}
                  {paymentAttachments.length ? (
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell align="center" className={classes.tableHeader}>
                              วันที่รับชำระ
                            </TableCell>
                            <TableCell align="center" className={classes.tableHeader}>
                              วิธีชำระเงิน
                            </TableCell>
                            <TableCell align="left" className={classes.tableHeader}>
                              ชื่อไฟล์
                            </TableCell>
                            <TableCell align="center" className={classes.tableHeader}>
                              ดำเนินการ
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {paymentAttachments.map(({ paymentId, paymentDate, paymentMethod, file }) => (
                            <TableRow key={`${paymentId}-${file.id}`}>
                              <TableCell align="center">
                                {paymentDate ? formatDate(paymentDate, 'DD/MM/YYYY') : '-'}
                              </TableCell>
                              <TableCell align="center">
                                {paymentMethod === 'TRANSFER'
                                  ? 'โอนเงิน'
                                  : paymentMethod === 'CHEQUE'
                                    ? 'เช็ค'
                                    : paymentMethod === 'CASH'
                                      ? 'เงินสด'
                                      : '-'}
                              </TableCell>
                              <TableCell align="left">
                                {file.originalFileName || file.fileName || '-'}
                              </TableCell>
                              <TableCell align="center">
                                {file.fileUrl ? (
                                  <Tooltip title="เปิดไฟล์แนบ">
                                    <Button
                                      size="small"
                                      variant="text"
                                      component="a"
                                      href={file.fileUrl}
                                      target="_blank"
                                      rel="noopener noreferrer">
                                      <FilePresent />
                                    </Button>
                                  </Tooltip>
                                ) : (
                                  null
                                )}
                                <Tooltip title="ลบไฟล์แนบ">
                                  <Button
                                    size="small"
                                    variant="text"
                                    color="error"
                                    onClick={() => handleDeletePaymentAttachment(paymentId, file.id)}>
                                    <DeleteOutline />
                                  </Button>
                                </Tooltip>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      ยังไม่มีไฟล์แนบการรับชำระเงิน
                    </Typography>
                  )}
                </Stack>
              </Grid>
            </GridSearchSection>
          </>
        </TabPanel>

        <TabPanel value="history" currentTab={tab}>
          <ActivityHistoryTimeline records={activityHistory} />
        </TabPanel>
        <ReceivePaymentDialog
          open={receivePaymentDialogOpen}
          invoiceNo={invoice?.invoiceNo}
          paymentDate={paymentDate}
          amount={paymentAmount}
          paymentMethod={paymentMethod}
          chequeBank={chequeBank}
          chequeNo={chequeNo}
          chequeDate={chequeDate}
          chequeBranch={chequeBranch}
          slipFiles={paymentSlipFiles}
          onClose={handleCloseReceivePaymentDialog}
          onPaymentDateChange={setPaymentDate}
          onAmountChange={setPaymentAmount}
          onPaymentMethodChange={setPaymentMethod}
          onChequeBankChange={setChequeBank}
          onChequeNoChange={setChequeNo}
          onChequeDateChange={setChequeDate}
          onChequeBranchChange={setChequeBranch}
          onSlipFilesChange={setPaymentSlipFiles}
          onSubmit={handleSubmitReceivePayment}
        />
        <LoadingDialog open={isFetching || isActivityHistoryFetching || isSaving} />
        <Dialog open={isRequiredApproveDialogOpen} fullWidth maxWidth="sm">
          <DialogTitle>{'มีคำขออนุมัติ'}</DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2}>
              <TextField
                fullWidth
                multiline
                minRows={3}
                label="เหตุผล"
                value={[
                  invoice?.requiredApproveReason,
                  'จาก ',
                  invoice?.customer?.customerPaymentTerm?.nameTh,
                  ' เป็น ',
                  invoice?.customerPaymentTerm?.nameTh
                ]
                  .filter(Boolean)
                  .join(' ') || '-'}
                InputLabelProps={{ shrink: true }}
                InputProps={{ readOnly: true }}
              />
              <TextField
                fullWidth
                label="เหตุผลที่ไม่อนุมัติ"
                onChange={(event) => setUrgentRejectReason(event.target.value)}
                multiline
                minRows={3}
                InputLabelProps={{ shrink: true }}
                helperText={'จำเป็นต้องกรอกเมื่อกดไม่อนุมัติ'}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button className="btn-crimson-red" onClick={() => void handleRejectUrgent()}>
              ไม่อนุมัติคำขอ
            </Button>
            <Button className="btn-indigo-blue" onClick={() => void handleApproveUrgent()}>
              อนุมัติคำขอ
            </Button>
            <Button onClick={handleCloseUrgentDetailDialog}>{t('button.close')}</Button>
          </DialogActions>
        </Dialog>
        <Dialog
          open={isRejectReasonDialogOpen}
          onClose={() => setIsRejectReasonDialogOpen(false)}
          fullWidth
          maxWidth="sm">
          <DialogTitle>เหตุผลที่ไม่อนุมัติ</DialogTitle>
          <DialogContent dividers>
            <TextField
              fullWidth
              multiline
              minRows={3}
              value={invoice?.rejectReason || '-'}
              InputProps={{ readOnly: true }}
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setIsRejectReasonDialogOpen(false)}>{t('button.close')}</Button>
          </DialogActions>
        </Dialog>
        <Dialog
          open={Boolean(invoiceStatusAction)}
          onClose={() => {
            if (!isSaving) {
              setInvoiceStatusAction(null);
              setInvoiceStatusReason('');
            }
          }}
          fullWidth
          maxWidth="sm">
          <DialogTitle>
            {invoiceStatusAction === 'VOID' ? 'ยืนยัน Void ใบแจ้งหนี้' : 'ยืนยันยกเลิกใบแจ้งหนี้'}
          </DialogTitle>
          <DialogContent dividers>
            <TextField
              fullWidth
              required
              multiline
              minRows={3}
              label="เหตุผล"
              value={invoiceStatusReason}
              onChange={(event) => setInvoiceStatusReason(event.target.value)}
              autoFocus
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button
              onClick={() => {
                setInvoiceStatusAction(null);
                setInvoiceStatusReason('');
              }}
              disabled={isSaving}>
              {t('button.cancel')}
            </Button>
            <Button
              variant="contained"
              color="error"
              onClick={() => void handleConfirmInvoiceStatusChange()}
              disabled={!invoiceStatusReason.trim() || isSaving}>
              ยืนยัน
            </Button>
          </DialogActions>
        </Dialog>
        <DocumentLanguageDialog
          open={visibleInvoiceLanguageDialog}
          title={isDownSm ? 'ดาวน์โหลดไฟล์ใบแจ้งหนี้' : 'ดูใบแจ้งหนี้'}
          onClose={handleCloseInvoiceLanguageDialog}
          onSelect={handleSelectInvoiceLanguage}
        />
      </Wrapper>
    </Page>
  );
}
