import { ArrowBackIos, Save } from '@mui/icons-material';
import {
  Button,
  Checkbox,
  CircularProgress,
  Divider,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Paper,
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
import { useMemo, useState } from 'react';
import { useQuery } from 'react-query';
import { useHistory } from 'react-router-dom';
import { ROUTE_PATHS } from 'routes';
import { GridTextField, Wrapper } from 'components/Styled';
import CollapsibleWrapper from 'components/CollapsibleWrapper';
import CustomerBillingProfileFields from 'components/CustomerBillingProfileFields';
import PageTitle from 'components/PageTitle';
import SearchCustomerDialog from 'dialogs/QuotationManagement/New/SearchCustomerDialog';
import { createBilling } from 'services/Billing/billing-api';
import { searchInvoices } from 'services/Invoice/invoice-api';
import { InvoiceRecord } from 'services/Invoice/invoice-type';
import { Customer } from 'services/Customer/customer-type';
import { Page } from 'layout/LayoutRoute';
import { useTranslation } from 'react-i18next';
import { formatNumber } from 'utils/utils';
import { makeStyles } from '@mui/styles';
import { BRAND_COLORS } from 'theme/brandTokens';

export default function NewBilling(): JSX.Element {
  const useStyles = makeStyles({
    noResultMessage: {
      textAlign: 'center',
      fontSize: '1.2em',
      fontWeight: 'bold',
      padding: '48px 0'
    },
    tableHeader: {
      border: `2px solid ${BRAND_COLORS.sand}`,
      fontWeight: 'bold',
      paddingLeft: '10px',
      textAlign: 'center'
    }
  });
  const classes = useStyles();
  const history = useHistory();
  const { t } = useTranslation();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [customerDialogOpen, setCustomerDialogOpen] = useState(true);
  const [invoiceDialogOpen, setInvoiceDialogOpen] = useState(false);
  const [selectedInvoiceNos, setSelectedInvoiceNos] = useState<string[]>([]);
  const [docDate, setDocDate] = useState(new Date().toISOString().slice(0, 10));
  const [dueDate, setDueDate] = useState('');
  const [remark, setRemark] = useState('');
  const [billingDiscount, setBillingDiscount] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const invoiceQuery = useQuery(
    ['billing-create-invoices', customer?.id],
    () =>
      searchInvoices(
        { customerId: customer?.id || '', statuses: ['ISSUED', 'PARTIALLY_PAID'] },
        1,
        100
      ),
    { enabled: false, refetchOnWindowFocus: false }
  );
  const availableInvoices = useMemo(
    () =>
      (invoiceQuery.data?.data.records || []).filter(
        (invoice) => Number(invoice.outstandingTotal || 0) > 0
      ),
    [invoiceQuery.data]
  );
  const billingSummary = useMemo(() => {
    const selected = availableInvoices.filter((invoice) =>
      selectedInvoiceNos.includes(invoice.invoiceNo)
    );
    const summary = selected.reduce(
      (summary, invoice) => ({
        subtotal: summary.subtotal + Number(invoice.subTotal || 0),
        invoiceDiscount: summary.invoiceDiscount + Number(invoice.discount || 0),
        vat: summary.vat + Number(invoice.vat || 0),
        paidTotal: summary.paidTotal + Number(invoice.paidTotal || 0),
        outstandingTotal: summary.outstandingTotal + Number(invoice.outstandingTotal || 0)
      }),
      {
        subtotal: 0,
        invoiceDiscount: 0,
        vat: 0,
        paidTotal: 0,
        outstandingTotal: 0
      }
    );
    const discount = billingDiscount ?? summary.invoiceDiscount;
    const amount = Math.max(summary.subtotal - discount, 0);
    return { ...summary, discount, amount, grandTotal: amount + summary.vat };
  }, [availableInvoices, selectedInvoiceNos, billingDiscount]);
  const defaultAddress =
    customer?.addresses?.find((address) => address.isDefault) || customer?.addresses?.[0];
  const defaultContact =
    customer?.contacts?.find((contact) => contact.isDefault) || customer?.contacts?.[0];
  const defaultBranch = customer?.branches?.find((branch) => branch.isDefault);

  const openInvoiceDialog = async () => {
    if (!customer) return;
    setInvoiceDialogOpen(true);
    await invoiceQuery.refetch();
  };

  const save = async () => {
    if (!customer) return;
    setSaving(true);
    try {
      const result = await createBilling({
        customerId: customer.id,
        billingProfileId: customer.billingProfiles?.find((profile) => profile.isDefault)?.id,
        docDate,
        dueDate: dueDate || undefined,
        invoiceNos: selectedInvoiceNos,
        discount: billingSummary.discount,
        remark
      });
      history.push(ROUTE_PATHS.BILLING_DETAIL.replace(':id', result.billingNo));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Page>
      <PageTitle title="สร้างใบวางบิล" />
      <Wrapper>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} justifyContent="flex-end" mb={2}>
          <Button
            variant="contained"
            className="btn-emerald-green"
            startIcon={<Save />}
            disabled={saving || !customer || !selectedInvoiceNos.length}
            onClick={save}>
            สร้าง
          </Button>
          <Button
            variant="contained"
            className="btn-cool-grey"
            startIcon={<ArrowBackIos />}
            onClick={() => history.push(ROUTE_PATHS.BILLING_MANAGEMENT)}>
            {t('button.back')}
          </Button>
        </Stack>

        <CollapsibleWrapper title="ข้อมูลใบวางบิล" defaultExpanded>
          <Grid container spacing={2}>
            <GridTextField item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                type="date"
                required
                label="วันที่เอกสาร"
                InputLabelProps={{ shrink: true }}
                value={docDate}
                onChange={(event) => setDocDate(event.target.value)}
              />
            </GridTextField>
            <GridTextField item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                type="date"
                label="วันที่หมดอายุ"
                InputLabelProps={{ shrink: true }}
                value={dueDate}
                min={docDate}
                onChange={(event) => setDueDate(event.target.value)}
              />
            </GridTextField>
          </Grid>
        </CollapsibleWrapper>
        <CollapsibleWrapper
          title="ข้อมูลลูกค้า"
          defaultExpanded
          action={
            <Button variant="outlined" size="small" onClick={() => setCustomerDialogOpen(true)}>
              เปลี่ยนลูกค้า
            </Button>
          }>
          <Grid container spacing={1}>
            {!customer ? (
              <Grid item xs={12}>
                <Typography color="text.secondary">กรุณาเลือกลูกค้า</Typography>
              </Grid>
            ) : (
              <>
                <GridTextField item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="รหัสลูกค้า"
                    value={customer.id}
                    InputLabelProps={{ shrink: true }}
                    InputProps={{ readOnly: true }}
                  />
                </GridTextField>
                <GridTextField item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="ชื่อลูกค้า"
                    value={customer.customerName || ''}
                    InputLabelProps={{ shrink: true }}
                    InputProps={{ readOnly: true }}
                  />
                </GridTextField>
                <GridTextField item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="เลขประจำตัวผู้เสียภาษี"
                    value={customer.taxId || ''}
                    InputLabelProps={{ shrink: true }}
                    InputProps={{ readOnly: true }}
                  />
                </GridTextField>
                <GridTextField item xs={12} sm={3}>
                  <TextField
                    fullWidth
                    label="รหัสสาขา"
                    value={defaultBranch?.branchCode || customer.branchNumber || ''}
                    InputLabelProps={{ shrink: true }}
                    InputProps={{ readOnly: true }}
                  />
                </GridTextField>
                <GridTextField item xs={12} sm={3}>
                  <TextField
                    fullWidth
                    label="ชื่อสาขา"
                    value={defaultBranch?.branchName || customer.branchName || ''}
                    InputLabelProps={{ shrink: true }}
                    InputProps={{ readOnly: true }}
                  />
                </GridTextField>
                <GridTextField item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="ผู้ติดต่อ"
                    value={defaultContact?.contactName || ''}
                    InputLabelProps={{ shrink: true }}
                    InputProps={{ readOnly: true }}
                  />
                </GridTextField>
                <GridTextField item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="เบอร์โทรศัพท์"
                    value={defaultContact?.contactNumber || customer.email || ''}
                    InputLabelProps={{ shrink: true }}
                    InputProps={{ readOnly: true }}
                  />
                </GridTextField>
                <GridTextField item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    minRows={2}
                    label="ที่อยู่"
                    value={defaultAddress?.fullAddress || ''}
                    InputLabelProps={{ shrink: true }}
                    InputProps={{ readOnly: true }}
                  />
                </GridTextField>
                <GridTextField item xs={12}>
                  <CustomerBillingProfileFields customer={customer} />
                </GridTextField>
              </>
            )}
          </Grid>
        </CollapsibleWrapper>
        <CollapsibleWrapper
          title="รายการใบแจ้งหนี้"
          defaultExpanded
          action={
            <Button
              variant="outlined"
              size="small"
              disabled={!customer}
              onClick={openInvoiceDialog}>
              เลือกใบแจ้งหนี้
            </Button>
          }>
          <Grid container spacing={1}>
            <GridTextField item xs={12}>
              {!customer ? (
                <Typography color="text.secondary">กรุณาเลือกลูกค้าก่อน</Typography>
              ) : !selectedInvoiceNos.length ? (
                <Typography color="text.secondary">
                  กรุณากด “เลือกใบแจ้งหนี้” เพื่อเพิ่ม Invoice
                </Typography>
              ) : (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell padding="checkbox" className={classes.tableHeader} />
                        <TableCell className={classes.tableHeader}>เลขที่ Invoice</TableCell>
                        <TableCell className={classes.tableHeader}>วันที่เอกสาร</TableCell>
                        <TableCell className={classes.tableHeader}>สถานะ</TableCell>
                        <TableCell align="right" className={classes.tableHeader}>
                          ยอดรวม
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {availableInvoices
                        .filter((invoice) => selectedInvoiceNos.includes(invoice.invoiceNo))
                        .map((invoice: InvoiceRecord) => {
                          return (
                            <TableRow hover key={invoice.invoiceNo}>
                              <TableCell padding="checkbox">
                                <Checkbox checked readOnly />
                              </TableCell>
                              <TableCell>{invoice.invoiceNo}</TableCell>
                              <TableCell>{invoice.docDate || '-'}</TableCell>
                              <TableCell>{invoice.status}</TableCell>
                              <TableCell align="right">
                                {Number(invoice.grandTotal || 0).toLocaleString()}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </GridTextField>
          </Grid>
        </CollapsibleWrapper>
        <CollapsibleWrapper
          title="สรุป"
          isCompleted={selectedInvoiceNos.length > 0}
          defaultExpanded>
          <Grid container spacing={1}>
            <Grid item xs={12} md={7}>
              <TextField
                fullWidth
                multiline
                label="หมายเหตุ"
                rows={6}
                value={remark}
                InputLabelProps={{ shrink: true }}
                onChange={(event) => setRemark(event.target.value)}
                sx={{ mt: 2 }}
              />
              <Typography variant="body2" color="text.secondary">
                สรุปจาก Invoice ที่เลือกทั้งหมด {selectedInvoiceNos.length} ใบ
              </Typography>
            </Grid>
            <Grid item xs={12} md={5}>
              <Paper
                elevation={0}
                sx={{
                  border: '1px solid #E6EAF0',
                  borderRadius: '18px',
                  p: 2.5,
                  backgroundColor: '#FAFBFC'
                }}>
                <Stack spacing={2}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography fontWeight={500}>ยอดรวมก่อนส่วนลด</Typography>
                    <Typography fontWeight={600}>
                      {formatNumber(billingSummary.subtotal)}
                    </Typography>
                  </Stack>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    spacing={2}>
                    <Typography fontWeight={500}>ส่วนลด</Typography>
                    <TextField
                      type="number"
                      value={billingSummary.discount}
                      onChange={(event) => setBillingDiscount(Number(event.target.value || 0))}
                      inputProps={{ min: 0, style: { textAlign: 'right' } }}
                      sx={{ maxWidth: 180 }}
                    />
                  </Stack>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography fontWeight={500}>ยอดก่อน VAT</Typography>
                    <Typography fontWeight={600}>{formatNumber(billingSummary.amount)}</Typography>
                  </Stack>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography fontWeight={500}>ภาษีมูลค่าเพิ่ม</Typography>
                    <Typography fontWeight={600}>{formatNumber(billingSummary.vat)}</Typography>
                  </Stack>
                  <Divider />
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="h6" fontWeight={700}>
                      จำนวนเงินทั้งสิ้น
                    </Typography>
                    <Typography variant="h5" fontWeight={800} sx={{ color: '#1B5E20' }}>
                      {formatNumber(billingSummary.grandTotal)}
                    </Typography>
                  </Stack>
                </Stack>
              </Paper>
            </Grid>
          </Grid>
        </CollapsibleWrapper>
      </Wrapper>

      <SearchCustomerDialog
        open={customerDialogOpen}
        onClose={() => {
          if (!customer) {
            history.push(ROUTE_PATHS.ROOT);
            return;
          }
          setCustomerDialogOpen(false);
        }}
        initialCustomer={customer}
        onSelect={({ customer: selectedCustomer }) => {
          setCustomer(selectedCustomer);
          setSelectedInvoiceNos([]);
          setBillingDiscount(null);
          setCustomerDialogOpen(false);
        }}
      />

      <Dialog
        open={invoiceDialogOpen}
        onClose={() => setInvoiceDialogOpen(false)}
        fullWidth
        maxWidth="lg">
        <DialogTitle>เลือกใบแจ้งหนี้</DialogTitle>
        <DialogContent dividers>
          {invoiceQuery.isFetching ? (
            <Stack alignItems="center" py={4}>
              <CircularProgress size={28} />
            </Stack>
          ) : !availableInvoices.length ? (
            <Typography color="text.secondary" align="center" py={4}>
              ไม่พบ Invoice ที่สามารถวางบิลได้
            </Typography>
          ) : (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell padding="checkbox" className={classes.tableHeader} />
                    <TableCell className={classes.tableHeader}>เลขที่ Invoice</TableCell>
                    <TableCell className={classes.tableHeader}>วันที่เอกสาร</TableCell>
                    <TableCell className={classes.tableHeader}>สถานะ</TableCell>
                    <TableCell align="right" className={classes.tableHeader}>
                      ยอดรวม
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {availableInvoices.map((invoice: InvoiceRecord) => {
                    const checked = selectedInvoiceNos.includes(invoice.invoiceNo);
                    return (
                      <TableRow
                        hover
                        key={invoice.invoiceNo}
                        selected={checked}
                        onClick={() =>
                          setSelectedInvoiceNos((previous) =>
                            checked
                              ? previous.filter((no) => no !== invoice.invoiceNo)
                              : [...previous, invoice.invoiceNo]
                          )
                        }
                        sx={{ cursor: 'pointer' }}>
                        <TableCell padding="checkbox">
                          <Checkbox checked={checked} />
                        </TableCell>
                        <TableCell>{invoice.invoiceNo}</TableCell>
                        <TableCell>{invoice.docDate || '-'}</TableCell>
                        <TableCell>{invoice.status}</TableCell>
                        <TableCell align="right">
                          {Number(invoice.grandTotal || 0).toLocaleString()}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </DialogContent>
        <DialogActions>
          <Button variant="contained" onClick={() => setInvoiceDialogOpen(false)}>
            เสร็จสิ้น
          </Button>
        </DialogActions>
      </Dialog>
    </Page>
  );
}
