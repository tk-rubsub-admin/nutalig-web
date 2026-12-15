import { BRAND_COLORS, BRAND_UI } from 'theme/brandTokens';
import { ArrowBackIos, ReceiptLong } from '@mui/icons-material';
import {
  Button,
  Checkbox,
  Divider,
  FormControlLabel,
  Grid,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography
} from '@mui/material';
import { makeStyles } from '@mui/styles';
import ConfirmDialog from 'components/ConfirmDialog';
import LoadingDialog from 'components/LoadingDialog';
import PageTitle from 'components/PageTitle';
import { GridSearchSection, Wrapper } from 'components/Styled';
import { Page } from 'layout/LayoutRoute';
import { ReactElement, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { useQuery } from 'react-query';
import { useHistory, useLocation, useParams } from 'react-router-dom';
import { ROUTE_PATHS } from 'routes';
import { GROUP_CODE, SystemConfig } from 'services/Config/config-type';
import { createInvoice, getInvoicesBySalesOrderId } from 'services/Invoice/invoice-api';
import { InvoiceRecord } from 'services/Invoice/invoice-type';
import { getSystemConfig } from 'services/Config/config-api';
import {
  getSalesOrderV1,
  getSalesOrderPaymentSchedules,
  SalesOrderPaymentSchedule
} from 'services/SaleOrder/sale-order-api';
import {
  CustomerSnapshot,
  SalesOrderDetailV1,
  SalesOrderV1
} from 'services/SaleOrder/sale-order-type';
import { formatNumber } from 'utils/utils';
import CustomerBillingProfileFields from 'components/CustomerBillingProfileFields';
import { getCustomer } from 'services/Customer/customer-api';

interface InvoiceCreateParams {
  salesOrderId: string;
}

interface InvoiceCreateDraft {
  docDate: string;
  dueDate: string;
  deliveryDate: string;
  remark: string;
  subTotal: number;
  discount: number;
  isVat: boolean;
  paymentTerm: string;
  customerAddressId: string;
  customerSnapshot: CustomerSnapshot;
}

const COUNTED_INVOICE_STATUSES = ['ISSUED', 'AWAITING_VALIDATION', 'PARTIALLY_PAID', 'PAID'];

const PAYMENT_TERM_INSTALLMENTS: Record<string, number[]> = {
  DEP50: [50, 50],
  DEP_40_60: [40, 60],
  DEP30_BBS: [30, 70],
  DEP35_35_30_BBS: [35, 35, 30]
};

function getExpireDays(config?: SystemConfig[] | null, fallbackDays = 30): number {
  const parsedDays = Number(
    config?.[0]?.code || config?.[0]?.nameTh || config?.[0]?.nameEn || fallbackDays
  );
  return Math.max(1, Number.isFinite(parsedDays) ? parsedDays : fallbackDays);
}

function createDraft(salesOrder?: SalesOrderV1, expireDays = 30): InvoiceCreateDraft {
  const today = new Date().toISOString().slice(0, 10);
  const dueDate = new Date(Date.now() + expireDays * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  return {
    docDate: today,
    dueDate,
    deliveryDate: '',
    remark: salesOrder?.remark || '',
    subTotal: Number(salesOrder?.subTotal || 0),
    discount: Number(salesOrder?.discount || 0),
    isVat: Number(salesOrder?.vatRate || 0) > 0,
    paymentTerm:
      salesOrder?.paymentTerm?.code || salesOrder?.customer?.customerPaymentTerm?.code || '',
    customerAddressId: salesOrder?.customerAddress?.id ? String(salesOrder.customerAddress.id) : '',
    customerSnapshot: {
      customerName:
        salesOrder?.customerSnapshot?.customerName || salesOrder?.customer?.customerName || '',
      taxId: salesOrder?.customerSnapshot?.taxId || salesOrder?.customer?.taxId || '',
      branchCode:
        salesOrder?.customerSnapshot?.branchCode || salesOrder?.customer?.branchNumber || '',
      branchName:
        salesOrder?.customerSnapshot?.branchName || salesOrder?.customer?.branchName || '',
      address: salesOrder?.customerSnapshot?.address || getCustomerAddress(salesOrder),
      contactName: salesOrder?.customerSnapshot?.contactName || getCustomerContactName(salesOrder),
      contactNumber:
        salesOrder?.customerSnapshot?.contactNumber || getCustomerContactNumber(salesOrder)
    }
  };
}

function getEmployeeName(salesOrder?: SalesOrderV1): string {
  const employee = salesOrder?.saleAccount;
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

function getCustomerLabel(salesOrder?: SalesOrderV1): string {
  const customer = salesOrder?.customer as any;
  if (!customer) return '-';
  return (
    [customer.id ? `(${customer.id})` : '', customer.customerName || customer.companyName || '']
      .filter(Boolean)
      .join(' ') || '-'
  );
}

function getCustomerAddress(salesOrder?: SalesOrderV1): string {
  const source = salesOrder as any;
  const customer = source?.customer;
  const address =
    source?.customerAddress ||
    customer?.addresses?.find((item: any) => item.isDefault) ||
    customer?.addresses?.[0];
  return address?.fullAddress || '-';
}

function getCustomerContactName(salesOrder?: SalesOrderV1): string {
  const source = salesOrder as any;
  const customer = source?.customer;
  const contact =
    source?.customerContact ||
    customer?.contacts?.find((item: any) => item.isDefault) ||
    customer?.contacts?.[0];
  return contact?.contactName || '-';
}

function getCustomerContactNumber(salesOrder?: SalesOrderV1): string {
  const source = salesOrder as any;
  const customer = source?.customer;
  const contact =
    source?.customerContact ||
    customer?.contacts?.find((item: any) => item.isDefault) ||
    customer?.contacts?.[0];
  return contact?.contactNumber || '-';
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
      <Typography sx={{ color: BRAND_UI.mutedText, fontSize: 15, fontWeight: 700 }}>
        {label}
      </Typography>
      <Typography variant="body1" sx={{ fontWeight: strong ? 800 : 700, fontSize: 18 }}>
        {formatNumber(value || 0)}
      </Typography>
    </Stack>
  );
}

function SummaryInput({
  label,
  value,
  strong = false,
  onChange,
  disabled = false
}: {
  label: string;
  value: number;
  strong?: boolean;
  onChange: (value: number) => void;
  disabled?: boolean;
}): ReactElement {
  return (
    <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
      <Typography sx={{ color: BRAND_UI.mutedText, fontSize: 15, fontWeight: 700 }}>
        {label}
      </Typography>
      <TextField
        type="number"
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value || 0))}
        sx={{
          width: { xs: '100%', sm: 220 },
          '& .MuiOutlinedInput-root': {
            minHeight: 52
          },
          '& .MuiInputBase-input': {
            textAlign: 'right',
            fontWeight: strong ? 800 : 700,
            fontSize: 18,
            py: 1.5
          }
        }}
      />
    </Stack>
  );
}

function Info({ label, value }: { label: string; value?: string | number | null }): ReactElement {
  return (
    <Stack spacing={0.25}>
      <Typography sx={{ color: BRAND_UI.mutedText, fontSize: 12, fontWeight: 700 }}>
        {label}
      </Typography>
      <Typography
        variant="body2"
        sx={{ fontWeight: 500, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
        {value || '-'}
      </Typography>
    </Stack>
  );
}

export default function NewInvoice(): ReactElement {
  const { salesOrderId } = useParams<InvoiceCreateParams>();
  const history = useHistory();
  const location = useLocation();
  const { t } = useTranslation();
  const [draft, setDraft] = useState<InvoiceCreateDraft>(createDraft());
  const [isSaving, setIsSaving] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [invoiceItemQuantities, setInvoiceItemQuantities] = useState<Record<number, number>>({});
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
      width: 360,
      maxWidth: 360,
      whiteSpace: 'normal',
      wordBreak: 'break-word'
    },
    fitContentCell: {
      width: 1,
      whiteSpace: 'nowrap'
    }
  });
  const classes = useStyles();

  const { data: salesOrder, isFetching } = useQuery(
    ['invoice-create-sales-order', salesOrderId],
    () => getSalesOrderV1(salesOrderId),
    {
      enabled: Boolean(salesOrderId),
      refetchOnWindowFocus: false
    }
  );
  const { data: billingCustomer } = useQuery(
    ['invoice-create-billing-customer', salesOrder?.customer?.id],
    () => getCustomer(salesOrder?.customer?.id || ''),
    { enabled: Boolean(salesOrder?.customer?.id), refetchOnWindowFocus: false }
  );
  const { data: relatedInvoices = [], isFetching: isInvoicesFetching } = useQuery(
    ['invoice-create-related-invoices', salesOrder?.salesOrderNo],
    () => getInvoicesBySalesOrderId(salesOrder?.salesOrderNo || ''),
    {
      enabled: Boolean(salesOrder?.salesOrderNo),
      refetchOnWindowFocus: false
    }
  );
  const { data: paymentSchedules = [] } = useQuery<SalesOrderPaymentSchedule[]>(
    ['invoice-create-payment-schedules', salesOrder?.salesOrderNo],
    () => getSalesOrderPaymentSchedules(salesOrder?.salesOrderNo || ''),
    { enabled: Boolean(salesOrder?.salesOrderNo), refetchOnWindowFocus: false }
  );
  const requestedPaymentScheduleId = useMemo(() => {
    const value = new URLSearchParams(location.search).get('paymentScheduleId');
    const parsed = value ? Number(value) : NaN;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  }, [location.search]);
  const { data: invoiceExpireDayConfig = [] } = useQuery(
    ['invoice-expire-day', GROUP_CODE.INVOICE_EXPIRE_DAY],
    () => getSystemConfig(GROUP_CODE.INVOICE_EXPIRE_DAY),
    {
      refetchOnWindowFocus: false
    }
  );
  const { data: customerPaymentTermList = [] } = useQuery(
    ['invoice-customer-payment-term', GROUP_CODE.CUSTOMER_PAYMENT_TERM],
    () => getSystemConfig(GROUP_CODE.CUSTOMER_PAYMENT_TERM),
    { refetchOnWindowFocus: false }
  );
  const invoiceExpireDays = getExpireDays(invoiceExpireDayConfig, 30);

  useEffect(() => {
    setDraft(createDraft(salesOrder, invoiceExpireDays));
    setInvoiceItemQuantities(
      Object.fromEntries(
        (salesOrder?.items || []).map((item) => [item.id, Number(item.quantity || 0)])
      )
    );
  }, [salesOrder, invoiceExpireDays]);

  const openedInvoiceAmount = useMemo(() => {
    return relatedInvoices.reduce((sum, invoice: InvoiceRecord) => {
      if (!COUNTED_INVOICE_STATUSES.includes(invoice.status)) {
        return sum;
      }

      return sum + Number(invoice.amount || 0);
    }, 0);
  }, [relatedInvoices]);

  const openedInvoiceCount = useMemo(
    () =>
      relatedInvoices.filter((invoice) => COUNTED_INVOICE_STATUSES.includes(invoice.status)).length,
    [relatedInvoices]
  );

  const selectedPaymentSchedule = requestedPaymentScheduleId
    ? paymentSchedules.find((schedule) => schedule.id === requestedPaymentScheduleId)
    : paymentSchedules.find((schedule) => schedule.status === 'UNINVOICED');
  const isLastInstallment = Boolean(
    selectedPaymentSchedule &&
    selectedPaymentSchedule.installmentNo === selectedPaymentSchedule.installmentCount
  );
  const isFirstInstallment = Boolean(
    selectedPaymentSchedule && selectedPaymentSchedule.installmentNo === 1
  );
  const invoiceItemsSubTotal = useMemo(
    () =>
      (salesOrder?.items || []).reduce(
        (total, item) =>
          total +
          Number(item.unitPrice || 0) *
          Number(invoiceItemQuantities[item.id] ?? item.quantity ?? 0),
        0
      ),
    [invoiceItemQuantities, salesOrder?.items]
  );
  const availableInvoiceBaseAmount = useMemo(() => {
    const subTotal = isLastInstallment ? invoiceItemsSubTotal : Number(draft.subTotal || 0);
    const discount = Number(draft.discount || 0);
    return Math.max(subTotal - discount - openedInvoiceAmount, 0);
  }, [
    draft.discount,
    draft.subTotal,
    invoiceItemsSubTotal,
    isLastInstallment,
    openedInvoiceAmount
  ]);

  const summary = useMemo(() => {
    const paymentTerm = draft.paymentTerm;

    const subTotal = Number(draft.subTotal || 0);
    const discount = Number(draft.discount || 0);
    const baseAmount = Math.max(subTotal - discount, 0);
    const remainingAmount = Math.max(baseAmount - openedInvoiceAmount, 0);
    const installments = PAYMENT_TERM_INSTALLMENTS[paymentTerm];
    const installmentPercent = installments?.[openedInvoiceCount];
    const scheduleSubTotal = selectedPaymentSchedule
      ? isLastInstallment
        ? invoiceItemsSubTotal
        : Number(selectedPaymentSchedule.expectedSubTotal || 0)
      : subTotal;
    const remainingScheduleSubTotal =
      selectedPaymentSchedule && isLastInstallment
        ? Math.max(scheduleSubTotal - openedInvoiceAmount, 0)
        : scheduleSubTotal;
    const appliedDiscount = selectedPaymentSchedule
      ? isLastInstallment
        ? Math.min(Math.max(discount, 0), remainingScheduleSubTotal)
        : 0
      : Math.max(discount, 0);
    const depositAmount = selectedPaymentSchedule
      ? Math.max(remainingScheduleSubTotal - appliedDiscount, 0)
      : installmentPercent === undefined
        ? remainingAmount
        : Math.min((baseAmount * installmentPercent) / 100, remainingAmount);
    const vat = selectedPaymentSchedule
      ? isLastInstallment
        ? draft.isVat
          ? depositAmount * 0.07
          : 0
        : Number(selectedPaymentSchedule.expectedVat || 0)
      : draft.isVat
        ? depositAmount * 0.07
        : 0;
    const grandTotal = selectedPaymentSchedule
      ? isLastInstallment
        ? depositAmount + vat
        : Number(selectedPaymentSchedule.expectedAmount || depositAmount + vat)
      : depositAmount + vat;

    return {
      subTotal: remainingScheduleSubTotal,
      discount: appliedDiscount,
      openedInvoiceAmount: selectedPaymentSchedule && !isLastInstallment ? 0 : openedInvoiceAmount,
      remainingAmount: selectedPaymentSchedule ? remainingScheduleSubTotal : remainingAmount,
      depositAmount,
      vat,
      grandTotal
    };
  }, [
    draft.discount,
    draft.isVat,
    draft.paymentTerm,
    draft.subTotal,
    invoiceItemsSubTotal,
    invoiceItemQuantities,
    openedInvoiceAmount,
    openedInvoiceCount,
    salesOrder?.items,
    selectedPaymentSchedule,
    isLastInstallment
  ]);

  const handleSubmit = async () => {
    if (!salesOrder?.salesOrderNo) {
      return;
    }

    if (requestedPaymentScheduleId && !selectedPaymentSchedule) {
      toast.error('ไม่พบงวดการชำระเงิน หรือมีการออกใบแจ้งหนี้งวดนี้แล้ว');
      return;
    }

    if (availableInvoiceBaseAmount <= 0) {
      toast.error('ยอดคงเหลือสำหรับออกใบแจ้งหนี้เป็น 0 แล้ว');
      return;
    }

    setIsSaving(true);
    try {
      const response = await toast.promise(
        createInvoice({
          salesOrderNo: salesOrder.salesOrderNo,
          docDate: draft.docDate || undefined,
          dueDate: draft.dueDate || undefined,
          deliveryDate: draft.deliveryDate || undefined,
          remark: draft.remark?.trim() || undefined,
          subTotal: Number(selectedPaymentSchedule ? summary.depositAmount : draft.subTotal || 0),
          discount:
            selectedPaymentSchedule && !isLastInstallment ? 0 : Number(summary.discount || 0),
          amount: Number(summary.depositAmount || 0),
          vat: Number(summary.vat || 0),
          grandTotal: Number(summary.grandTotal || 0),
          customerPaymentTerm: draft.paymentTerm || undefined,
          installmentNo: openedInvoiceCount + 1,
          installmentCount: PAYMENT_TERM_INSTALLMENTS[draft.paymentTerm]?.length || 2,
          paymentScheduleId: selectedPaymentSchedule?.id,
          items: isLastInstallment
            ? salesOrder.items.map((item) => ({
              salesOrderDetailId: item.id,
              quantity: Number(invoiceItemQuantities[item.id] ?? item.quantity ?? 0)
            }))
            : undefined,
          customerSnapshot: draft.customerSnapshot
        }),
        {
          loading: t('toast.loading'),
          success: (result) => `${t('toast.success')} (${result.invoiceNo})`,
          error: t('toast.failed')
        }
      );

      setIsConfirmOpen(false);
      history.push(ROUTE_PATHS.INVOICE_DETAIL.replace(':id', response.invoiceNo));
      return response;
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Page>
      <LoadingDialog open={isFetching || isSaving} />
      <PageTitle title={t('documentManagement.invoice.newInvoice')} />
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
            variant="contained"
            className="btn-emerald-green"
            startIcon={<ReceiptLong />}
            onClick={() => setIsConfirmOpen(true)}
            disabled={
              !salesOrder || isSaving || isInvoicesFetching || availableInvoiceBaseAmount <= 0
            }>
            {t('documentManagement.invoice.createInvoiceButton')}
          </Button>
          <Button
            variant="contained"
            className="btn-cool-grey"
            startIcon={<ArrowBackIos />}
            onClick={() =>
              history.push(
                salesOrder?.salesOrderNo
                  ? ROUTE_PATHS.SALE_ORDER_DETAIL.replace(':id', salesOrder.salesOrderNo)
                  : ROUTE_PATHS.SALE_ORDER_MANAGEMENT
              )
            }>
            {t('button.back')}
          </Button>
        </Stack>

        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <Stack spacing={1.25} className={classes.section}>
              <Typography variant="h6">{t('documentManagement.invoice.generalSection')}</Typography>
              <Info
                label={t('documentManagement.invoice.referenceSalesOrder')}
                value={salesOrder?.salesOrderNo}
              />
              <Info
                label={t('documentManagement.invoice.currency')}
                value={salesOrder?.currency || 'THB'}
              />
              <TextField
                type="date"
                label={t('documentManagement.invoice.docDate')}
                value={draft.docDate}
                onChange={(event) =>
                  setDraft((previous) => ({ ...previous, docDate: event.target.value }))
                }
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                type="date"
                label={t('documentManagement.invoice.dueDate')}
                value={draft.dueDate}
                onChange={(event) =>
                  setDraft((previous) => ({ ...previous, dueDate: event.target.value }))
                }
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                type="date"
                label="วันที่ส่งสินค้า"
                value={draft.deliveryDate}
                onChange={(event) =>
                  setDraft((previous) => ({ ...previous, deliveryDate: event.target.value }))
                }
                InputLabelProps={{ shrink: true }}
              />
            </Stack>
          </Grid>

          <Grid item xs={12} md={4}>
            <Stack spacing={1.25} className={classes.section}>
              <Typography variant="h6">
                {t('documentManagement.invoice.customerSection.title')}
              </Typography>
              <Info
                label={t('customerManagement.column.id')}
                value={salesOrder?.customer?.id || '-'}
              />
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
              <CustomerBillingProfileFields
                customer={(billingCustomer || salesOrder?.customer) as any}
                snapshot={draft.customerSnapshot}
                isVat={draft.isVat}
                onSnapshotChange={(snapshot) =>
                  setDraft((previous) => ({ ...previous, customerSnapshot: snapshot }))
                }
              />
              <TextField
                select
                disabled={
                  (Boolean(selectedPaymentSchedule) && !isFirstInstallment) ||
                  summary.openedInvoiceAmount > 0
                }
                label={t('customerManagement.column.paymentTerm')}
                value={draft.paymentTerm}
                onChange={(event) =>
                  setDraft((previous) => ({ ...previous, paymentTerm: event.target.value }))
                }
                InputLabelProps={{ shrink: true }}>
                {customerPaymentTermList.map((option) => (
                  <MenuItem key={option.code} value={option.code}>
                    {option.nameTh || option.nameEn || option.code}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
          </Grid>

          <Grid item xs={12} md={4}>
            <Stack spacing={1.25} className={classes.section}>
              <Typography variant="h6">
                {t('documentManagement.invoice.salesSection.title')}
              </Typography>
              <Info
                label={t('documentManagement.invoice.salesSection.salesAccount')}
                value={getEmployeeName(salesOrder)}
              />
              <Info
                label={t('documentManagement.invoice.salesSection.coSalesAccount')}
                value={salesOrder?.coSaleId || '-'}
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={draft.isVat}
                    disabled
                  // onChange={(event) =>
                  //   setDraft((previous) => ({
                  //     ...previous,
                  //     isVat: event.target.checked
                  //   }))
                  // }
                  />
                }
                label={draft.isVat ? 'มี VAT 7%' : 'ไม่มี VAT'}
                sx={{
                  m: 0,
                  '& .MuiFormControlLabel-label': {
                    fontSize: 15,
                    fontWeight: 700,
                    color: BRAND_UI.mutedText
                  }
                }}
              />
            </Stack>
          </Grid>

          <Grid item xs={12}>
            <Stack spacing={1.25} className={classes.section}>
              <Typography variant="h6">{t('documentManagement.invoice.remark')}</Typography>
              <TextField
                multiline
                minRows={4}
                fullWidth
                value={draft.remark}
                onChange={(event) =>
                  setDraft((previous) => ({ ...previous, remark: event.target.value }))
                }
              />
            </Stack>
          </Grid>
        </Grid>

        <GridSearchSection container>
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
                {salesOrder?.items?.length ? (
                  salesOrder.items.map((item: SalesOrderDetailV1, index: number) => (
                    <TableRow key={item.id || index}>
                      <TableCell align="center" className={classes.fitContentCell}>
                        {item.lineNo || index + 1}
                      </TableCell>
                      <TableCell className={classes.fitContentCell}>{item.name || '-'}</TableCell>
                      <TableCell className={classes.specCell}>{item.spec || '-'}</TableCell>
                      <TableCell align="right" className={classes.fitContentCell}>
                        {formatNumber(item.unitPrice || 0)}
                      </TableCell>
                      <TableCell align="right" className={classes.fitContentCell}>
                        <TextField
                          type="number"
                          size="small"
                          value={invoiceItemQuantities[item.id] ?? item.quantity ?? 0}
                          // disabled={!isLastInstallment}
                          inputProps={{ min: 0, step: 'any' }}
                          onChange={(event) => {
                            const value = Number(event.target.value);
                            setInvoiceItemQuantities((previous) => ({
                              ...previous,
                              [item.id]: Number.isFinite(value) ? value : 0
                            }));
                          }}
                          sx={{ width: 120 }}
                        />
                      </TableCell>
                      <TableCell align="right" className={classes.fitContentCell}>
                        {formatNumber(
                          Number(item.unitPrice || 0) *
                          Number(invoiceItemQuantities[item.id] ?? item.quantity ?? 0)
                        )}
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
        </GridSearchSection>

        <GridSearchSection container spacing={2} justifyContent="flex-end">
          <Grid item xs={12} md={4}>
            <Stack spacing={1.25} className={classes.section}>
              <Typography variant="h5" sx={{ fontWeight: 800 }}>
                {t('documentManagement.invoice.summarySection.title')}
              </Typography>
              {selectedPaymentSchedule ? (
                <>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, mt: 0.5 }}>
                    ยอดเต็มของใบยืนยันสั่งซื้อ
                  </Typography>
                  <Summary label="ยอด Sales Order ก่อน VAT" value={Number(draft.subTotal || 0)} />
                  <Summary label="VAT Sales Order" value={Number(salesOrder?.vat || 0)} />
                  <Summary
                    label="ยอดรวม Sales Order"
                    value={Number(salesOrder?.grandTotal || 0)}
                    strong
                  />
                </>
              ) : null}
              {/* {selectedPaymentSchedule ? (
                <Info
                  label="งวดการชำระเงิน"
                  value={`งวดที่ ${selectedPaymentSchedule.installmentNo}/${selectedPaymentSchedule.installmentCount}`}
                />
              ) : null} */}
              <Divider />
              {selectedPaymentSchedule ? (
                <Typography variant="subtitle2" sx={{ fontWeight: 800, mt: 0.5 }}>
                  {`ยอดเต็มของใบแจ้งหนี้ งวดที่ ${selectedPaymentSchedule.installmentNo}/${selectedPaymentSchedule.installmentCount
                    }${isLastInstallment ? ' (งวดสุดท้าย)' : ''}`}
                </Typography>
              ) : (
                <Typography variant="subtitle2" sx={{ fontWeight: 800, mt: 0.5 }}>
                  {`ยอดเต็มของใบแจ้งหนี้`}
                </Typography>
              )}
              <Summary
                label={selectedPaymentSchedule ? 'ยอดตามงวดก่อน VAT' : 'ยอดรวมทั้งสิ้น'}
                value={summary.subTotal}
              />
              <SummaryInput
                label={t('documentManagement.invoice.summarySection.discount')}
                value={isLastInstallment ? Number(draft.discount || 0) : summary.discount}
                disabled={Boolean(selectedPaymentSchedule) && !isLastInstallment}
                onChange={(value) =>
                  setDraft((previous) => ({
                    ...previous,
                    discount: value
                  }))
                }
              />
              <Summary label="ยอดที่เปิดใบแจ้งหนี้ไปแล้ว" value={summary.openedInvoiceAmount} />
              <Summary label="ยอดคงเหลือที่ออกใบแจ้งหนี้ได้" value={summary.remainingAmount} />
              <Summary
                label={
                  selectedPaymentSchedule
                    ? 'ยอดก่อน VAT ของงวด'
                    : t('documentManagement.invoice.summarySection.depositAmount')
                }
                value={summary.depositAmount}
              />
              <Summary
                label={
                  selectedPaymentSchedule
                    ? 'VAT ของงวด'
                    : t('documentManagement.invoice.summarySection.vat')
                }
                value={summary.vat}
              />
              <Summary
                label={
                  selectedPaymentSchedule
                    ? 'ยอดรวมตามงวด'
                    : t('documentManagement.invoice.summarySection.grandTotal')
                }
                value={summary.grandTotal}
                strong
              />
            </Stack>
          </Grid>
        </GridSearchSection>

        <ConfirmDialog
          open={isConfirmOpen}
          title={t('documentManagement.invoice.confirmCreateTitle')}
          message={t('documentManagement.invoice.confirmCreateMessage')}
          confirmText={t('button.confirm')}
          cancelText={t('button.cancel')}
          isShowCancelButton={true}
          isShowConfirmButton={true}
          onCancel={() => setIsConfirmOpen(false)}
          onConfirm={handleSubmit}
        />
      </Wrapper>
    </Page>
  );
}
