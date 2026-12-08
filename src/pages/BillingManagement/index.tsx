import { DisabledByDefault, Search } from '@mui/icons-material';
import { Button, Chip, CircularProgress, Grid, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography, useMediaQuery, useTheme } from '@mui/material';
import { makeStyles } from '@mui/styles';
import dayjs from 'dayjs';
import { useFormik } from 'formik';
import { useMemo, useState } from 'react';
import { isMobileOnly } from 'react-device-detect';
import { useTranslation } from 'react-i18next';
import { useQuery } from 'react-query';
import { useHistory } from 'react-router-dom';
import PageTitle from 'components/PageTitle';
import Paginate from 'components/Paginate';
import { GridSearchSection, GridTextField, Wrapper } from 'components/Styled';
import { Page } from 'layout/LayoutRoute';
import { ROUTE_PATHS } from 'routes';
import { searchBillings } from 'services/Billing/billing-api';
import { BillingRecord, SearchBillingRequest } from 'services/Billing/billing-type';
import { formatNumber } from 'utils/utils';

const createDefaultFilter = (): SearchBillingRequest => ({
  billingNo: '',
  customerId: '',
  docDateStart: dayjs().startOf('month').subtract(6, 'month').format('YYYY-MM-DD'),
  docDateEnd: dayjs().endOf('month').format('YYYY-MM-DD')
});

export default function BillingManagement(): JSX.Element {
  const classes = makeStyles({ tableHeader: { fontWeight: 'bold', textAlign: 'center' } })();
  const history = useHistory();
  const theme = useTheme();
  const isDownSm = useMediaQuery(theme.breakpoints.down('sm'));
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [filter, setFilter] = useState<SearchBillingRequest>(createDefaultFilter());
  const query = useQuery(['billing-list', filter, page, pageSize], () => searchBillings(filter, page, pageSize), { refetchOnWindowFocus: false, keepPreviousData: true });
  const searchFormik = useFormik<SearchBillingRequest>({
    initialValues: createDefaultFilter(),
    onSubmit: (values) => { setPage(1); setFilter({ billingNo: values.billingNo?.trim() || '', customerId: values.customerId?.trim() || '', docDateStart: values.docDateStart || '', docDateEnd: values.docDateEnd || '' }); }
  });
  const handleClear = () => { const defaults = createDefaultFilter(); searchFormik.resetForm({ values: defaults }); setPage(1); setFilter(defaults); };
  const rows = useMemo(() => query.data?.data.records || [], [query.data]);
  const openDetail = (billingNo: string) => history.push(ROUTE_PATHS.BILLING_DETAIL.replace(':id', billingNo));

  const billingRows = useMemo(() => rows.length ? rows.map((billing: BillingRecord) => <TableRow hover key={billing.billingNo} onClick={() => openDetail(billing.billingNo)} sx={{ cursor: 'pointer' }}>
    <TableCell align="center"><Stack spacing={1} alignItems="center"><Typography variant="body2">{billing.billingNo}</Typography><Chip label={billing.status} size="small" /></Stack></TableCell>
    <TableCell align="center">{billing.docDate || '-'}</TableCell>
    <TableCell align="center">{billing.customer ? `(${billing.customer.id}) ${billing.customer.customerName}` : billing.customerId || '-'}</TableCell>
    <TableCell align="center">{billing.invoices?.length || 0}</TableCell>
    <TableCell align="right">{formatNumber(billing.grandTotal || 0)}</TableCell>
    <TableCell align="right">{formatNumber(billing.outstandingTotal || 0)}</TableCell>
  </TableRow>) : <TableRow><TableCell colSpan={6}><Typography align="center" sx={{ p: 4 }}>{t('warning.noResultList')}</Typography></TableCell></TableRow>, [rows, t]);

  const billingMobileRows = useMemo(() => rows.length ? rows.map((billing: BillingRecord) => <TableRow hover key={billing.billingNo} onClick={() => openDetail(billing.billingNo)} sx={{ cursor: 'pointer' }}><TableCell sx={{ pt: 2, pb: 2 }}><Stack spacing={1}><Stack direction="row" justifyContent="space-between" alignItems="center"><Typography variant="body1" fontWeight={600}>{billing.billingNo}</Typography><Chip label={billing.status} size="small" /></Stack><Typography variant="body2">{billing.docDate || '-'}</Typography><Typography variant="body2">{billing.customer ? `(${billing.customer.id}) ${billing.customer.customerName}` : billing.customerId || '-'}</Typography><Typography variant="body2">Invoice {billing.invoices?.length || 0} ใบ</Typography><Typography variant="body1" fontWeight={600}>{formatNumber(billing.grandTotal || 0)}</Typography><Typography variant="body2" color="error.main">คงเหลือ {formatNumber(billing.outstandingTotal || 0)}</Typography></Stack></TableCell></TableRow>) : <TableRow><TableCell><Typography align="center" sx={{ p: 4 }}>{t('warning.noResultList')}</Typography></TableCell></TableRow>, [rows, t]);

  return <Page><PageTitle title="ใบวางบิล" /><Wrapper>
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mt: 1, justifyContent: { sm: 'flex-end' }, alignItems: { xs: 'stretch', sm: 'center' } }}>
      <Button fullWidth={isDownSm} variant="contained" onClick={() => history.push(ROUTE_PATHS.BILLING_CREATE)}>สร้างใบวางบิล</Button>
      <Button fullWidth={isDownSm} type="submit" variant="contained" className="btn-indigo-blue" startIcon={<Search />} disabled={query.isFetching} onClick={() => searchFormik.handleSubmit()}>{t('button.search')}</Button>
      <Button fullWidth={isDownSm} variant="contained" className="btn-amber-orange" startIcon={<DisabledByDefault />} disabled={query.isFetching} onClick={handleClear}>{t('button.clear')}</Button>
    </Stack>
    <GridSearchSection container spacing={1} component="form" onSubmit={searchFormik.handleSubmit}>
      <Grid item xs={12}><Typography variant="h6" component="h2">ค้นหาใบวางบิล</Typography></Grid>
      <GridTextField item xs={12} sm={6} md={3}><TextField fullWidth label="เลขที่ใบวางบิล" name="billingNo" value={searchFormik.values.billingNo || ''} onChange={searchFormik.handleChange} InputLabelProps={{ shrink: true }} /></GridTextField>
      <GridTextField item xs={12} sm={6} md={3}><TextField fullWidth label="รหัสลูกค้า" name="customerId" value={searchFormik.values.customerId || ''} onChange={searchFormik.handleChange} InputLabelProps={{ shrink: true }} /></GridTextField>
      <GridTextField item xs={12} sm={6} md={3}><TextField fullWidth type="date" label="วันที่เอกสารเริ่มต้น" name="docDateStart" value={searchFormik.values.docDateStart || ''} onChange={searchFormik.handleChange} InputLabelProps={{ shrink: true }} /></GridTextField>
      <GridTextField item xs={12} sm={6} md={3}><TextField fullWidth type="date" label="วันที่เอกสารสิ้นสุด" name="docDateEnd" value={searchFormik.values.docDateEnd || ''} onChange={searchFormik.handleChange} InputLabelProps={{ shrink: true }} /></GridTextField>
    </GridSearchSection>
    <GridSearchSection container><TableContainer><Table>{isMobileOnly ? <><TableHead><TableRow><TableCell align="center" className={classes.tableHeader}>ใบวางบิล</TableCell></TableRow></TableHead><TableBody>{query.isFetching ? <TableRow><TableCell align="center"><CircularProgress /></TableCell></TableRow> : billingMobileRows}</TableBody></> : <><TableHead><TableRow><TableCell className={classes.tableHeader}>เลขที่ใบวางบิล</TableCell><TableCell className={classes.tableHeader}>วันที่เอกสาร</TableCell><TableCell className={classes.tableHeader}>ลูกค้า</TableCell><TableCell className={classes.tableHeader}>จำนวน Invoice</TableCell><TableCell className={classes.tableHeader}>ยอดรวม</TableCell><TableCell className={classes.tableHeader}>ยอดคงเหลือ</TableCell></TableRow></TableHead><TableBody>{query.isFetching ? <TableRow><TableCell colSpan={6} align="center"><CircularProgress /></TableCell></TableRow> : billingRows}</TableBody></>}</Table></TableContainer></GridSearchSection>
    <Paginate pagination={query.data?.data.pagination} page={page} pageSize={pageSize} setPage={setPage} setPageSize={setPageSize} refetch={query.refetch} totalRecords={query.data?.data.pagination?.totalRecords} isShow={!isDownSm} />
  </Wrapper></Page>;
}
