import { ArrowBackIos, Save } from '@mui/icons-material';
import { Button, Grid, Stack, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { useHistory } from 'react-router-dom';
import { ROUTE_PATHS } from 'routes';
import { GridTextField, Wrapper } from 'components/Styled';
import CollapsibleWrapper from 'components/CollapsibleWrapper';
import CustomerBillingProfileFields from 'components/CustomerBillingProfileFields';
import PageTitle from 'components/PageTitle';
import SearchCustomerDialog from 'dialogs/QuotationManagement/New/SearchCustomerDialog';
import { createBilling } from 'services/Billing/billing-api';
import { Customer } from 'services/Customer/customer-type';
import { Page } from 'layout/LayoutRoute';
import { useTranslation } from 'react-i18next';

export default function NewBilling(): JSX.Element {
  const history = useHistory();
  const { t } = useTranslation();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [customerDialogOpen, setCustomerDialogOpen] = useState(true);
  const [invoiceText, setInvoiceText] = useState('');
  const [docDate, setDocDate] = useState(new Date().toISOString().slice(0, 10));
  const [dueDate, setDueDate] = useState('');
  const [remark, setRemark] = useState('');
  const [saving, setSaving] = useState(false);
  const defaultAddress =
    customer?.addresses?.find((address) => address.isDefault) || customer?.addresses?.[0];
  const defaultContact =
    customer?.contacts?.find((contact) => contact.isDefault) || customer?.contacts?.[0];
  const defaultBranch = customer?.branches?.find((branch) => branch.isDefault);

  const save = async () => {
    if (!customer) return;
    setSaving(true);
    try {
      const result = await createBilling({
        customerId: customer.id,
        billingProfileId: customer.billingProfiles?.find((profile) => profile.isDefault)?.id,
        docDate,
        dueDate: dueDate || undefined,
        invoiceNos: invoiceText
          .split(/[\s,]+/)
          .map((value) => value.trim())
          .filter(Boolean),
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
            disabled={saving || !customer || !invoiceText}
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
            <GridTextField item xs={12}>
              <TextField
                fullWidth
                multiline
                label="หมายเหตุ"
                rows={6}
                value={remark}
                InputLabelProps={{ shrink: true }}
                onChange={(event) => setRemark(event.target.value)}
              />
            </GridTextField>
            <GridTextField item xs={12}>
              <TextField
                fullWidth
                multiline
                minRows={3}
                label="เลขที่ Invoice (คั่นด้วย comma หรือขึ้นบรรทัดใหม่)"
                value={invoiceText}
                onChange={(event) => setInvoiceText(event.target.value)}
              />
            </GridTextField>
            <Grid item xs={12}>
              <Typography variant="caption">
                ระบบจะตรวจลูกค้า สกุลเงิน สถานะ และการวางบิลซ้ำจาก Invoice ให้อัตโนมัติ
              </Typography>
            </Grid>
          </Grid>
        </CollapsibleWrapper>
        <CollapsibleWrapper title="ข้อมูลลูกค้า" defaultExpanded>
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
          setCustomerDialogOpen(false);
        }}
      />
    </Page>
  );
}
