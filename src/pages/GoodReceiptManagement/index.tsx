import { DisabledByDefault, OpenInNew, Search } from '@mui/icons-material';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Grid,
  InputAdornment,
  IconButton,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  useMediaQuery,
  useTheme
} from '@mui/material';
import dayjs from 'dayjs';
import { useFormik } from 'formik';
import { useEffect, useMemo, useState } from 'react';
import { useQuery } from 'react-query';
import { Link, useHistory, useLocation } from 'react-router-dom';
import Paginate from 'components/Paginate';
import { ListEmptyState } from 'components/ManagementList';
import { GridSearchSection, GridTextField, Wrapper } from 'components/Styled';
import PageTitle from 'components/PageTitle';
import { Page } from 'layout/LayoutRoute';
import { ROUTE_PATHS } from 'routes';
import {
  searchGoodReceipts,
  SearchGoodReceiptRequest
} from 'services/PurchaseOrder/good-receipt-api';
import { PurchaseOrderReceipt } from 'services/PurchaseOrder/purchase-order-type';
import { BRAND_COLORS } from 'theme/brandTokens';
import { makeStyles } from '@mui/styles';

const defaultFilter: SearchGoodReceiptRequest = {
  receiptNo: '',
  purchaseOrderNo: '',
  status: '',
  receivedDateStart: '',
  receivedDateEnd: ''
};
const GOOD_RECEIPT_NO_PREFIX = 'NTL-GR2026';
const PURCHASE_ORDER_NO_PREFIX = 'NTL-PO2026';
const removePrefix = (value: string | null, prefix: string) =>
  (value || '').replace(new RegExp(`^${prefix}`, 'i'), '');
const addPrefix = (value: string | undefined, prefix: string) => {
  const normalized = value?.trim() || '';
  return normalized ? `${prefix}${removePrefix(normalized, prefix)}` : '';
};
const parseFilter = (search: string): SearchGoodReceiptRequest => {
  const p = new URLSearchParams(search);
  return {
    receiptNo: removePrefix(p.get('receiptNo'), GOOD_RECEIPT_NO_PREFIX),
    purchaseOrderNo: removePrefix(p.get('purchaseOrderNo'), PURCHASE_ORDER_NO_PREFIX),
    status: (p.get('status') as SearchGoodReceiptRequest['status']) || '',
    receivedDateStart: p.get('receivedDateStart') || '',
    receivedDateEnd: p.get('receivedDateEnd') || ''
  };
};
const formatDate = (value?: string | null) => (value ? dayjs(value).format('DD/MM/YYYY') : '-');
const statusLabel = (status?: string | null) => (status === 'CANCELLED' ? 'ยกเลิก' : 'ยืนยันแล้ว');

export default function GoodReceiptList() {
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
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const history = useHistory();
  const location = useLocation();
  const params = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const [page, setPage] = useState(Number(params.get('page')) || 1);
  const [pageSize, setPageSize] = useState(Number(params.get('pageSize')) || 10);
  const [filter, setFilter] = useState<SearchGoodReceiptRequest>(() =>
    parseFilter(location.search)
  );
  useEffect(() => {
    const next = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    Object.entries(filter).forEach(([key, value]) => {
      if (value) next.set(key, value);
    });
    const search = `?${next.toString()}`;
    if (search !== location.search) history.replace({ pathname: location.pathname, search });
  }, [filter, history, location.pathname, location.search, page, pageSize]);
  const query = useQuery(
    ['good-receipt-list', filter, page, pageSize],
    () => searchGoodReceipts(filter, page, pageSize),
    { keepPreviousData: true, refetchOnWindowFocus: false }
  );
  const formik = useFormik<SearchGoodReceiptRequest>({
    initialValues: filter,
    enableReinitialize: true,
    onSubmit: (values) => {
      setPage(1);
      setFilter({
        ...values,
        receiptNo: addPrefix(values.receiptNo, GOOD_RECEIPT_NO_PREFIX),
        purchaseOrderNo: addPrefix(values.purchaseOrderNo, PURCHASE_ORDER_NO_PREFIX)
      });
    }
  });
  const clear = () => {
    formik.resetForm({ values: defaultFilter });
    setPage(1);
    setFilter(defaultFilter);
  };
  const openLink = (record: PurchaseOrderReceipt) => ({
    pathname: ROUTE_PATHS.GOOD_RECEIPT_DETAIL.replace(
      ':receiptNo',
      encodeURIComponent(record.receiptNo || '')
    ),
    state: {
      returnToList: {
        pathname: location.pathname,
        search: location.search
      }
    }
  });
  const records = query.data?.data.records || [];
  return (
    <Page>
      <PageTitle title="ใบรับสินค้า" />
      <Wrapper>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1}
          useFlexGap
          sx={{
            mt: 1,
            justifyContent: { sm: 'flex-end' },
            alignItems: { xs: 'stretch', sm: 'center' }
          }}>
          <Grid item xs={12}>
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="flex-end" spacing={1}>
              <Button fullWidth={isMobile} variant="contained" startIcon={<Search />} type="submit">
                ค้นหา
              </Button>
              <Button
                fullWidth={isMobile}
                variant="contained"
                color="warning"
                startIcon={<DisabledByDefault />}
                onClick={clear}>
                ล้างข้อมูล
              </Button>
            </Stack>
          </Grid>
        </Stack>
        <GridSearchSection container spacing={1} component="form" onSubmit={formik.handleSubmit}>
          <Grid item xs={12}>
            <Typography variant="h6">ค้นหาใบรับสินค้า</Typography>
          </Grid>
          <GridTextField item xs={12} sm={3}>
            <TextField
              fullWidth
              label="เลขที่ใบรับสินค้า"
              name="receiptNo"
              InputLabelProps={{ shrink: true }}
              value={formik.values.receiptNo}
              onChange={(event) => formik.setFieldValue('receiptNo', removePrefix(event.target.value, GOOD_RECEIPT_NO_PREFIX))}
              InputProps={{ startAdornment: <InputAdornment position="start">{GOOD_RECEIPT_NO_PREFIX}</InputAdornment> }}
            />
          </GridTextField>
          <GridTextField item xs={12} sm={3}>
            <TextField
              fullWidth
              label="เลขที่ PO"
              name="purchaseOrderNo"
              value={formik.values.purchaseOrderNo}
              onChange={(event) => formik.setFieldValue('purchaseOrderNo', removePrefix(event.target.value, PURCHASE_ORDER_NO_PREFIX))}
              InputProps={{ startAdornment: <InputAdornment position="start">{PURCHASE_ORDER_NO_PREFIX}</InputAdornment> }}
              InputLabelProps={{ shrink: true }}
            />
          </GridTextField>
          <GridTextField item xs={12} sm={2}>
            <TextField
              fullWidth
              select
              label="สถานะ"
              name="status"
              value={formik.values.status}
              InputLabelProps={{ shrink: true }}
              onChange={formik.handleChange}>
              <MenuItem value="">ทั้งหมด</MenuItem>
              <MenuItem value="CONFIRMED">ยืนยันแล้ว</MenuItem>
              <MenuItem value="CANCELLED">ยกเลิก</MenuItem>
            </TextField>
          </GridTextField>
          <GridTextField item xs={12} sm={2}>
            <TextField
              fullWidth
              type="date"
              label="วันที่รับเริ่มต้น"
              name="receivedDateStart"
              value={formik.values.receivedDateStart}
              onChange={formik.handleChange}
              InputLabelProps={{ shrink: true }}
            />
          </GridTextField>
          <GridTextField item xs={12} sm={2}>
            <TextField
              fullWidth
              type="date"
              label="วันที่รับสิ้นสุด"
              name="receivedDateEnd"
              value={formik.values.receivedDateEnd}
              onChange={formik.handleChange}
              InputLabelProps={{ shrink: true }}
            />
          </GridTextField>
        </GridSearchSection>

        <TableContainer sx={{ display: { xs: 'none', sm: 'block' } }}>
          {query.isLoading ? (
            <Stack alignItems="center" justifyContent="center" sx={{ py: 8 }}>
              <CircularProgress />
            </Stack>
          ) : (
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell className={classes.tableHeader}>เลขที่ใบรับสินค้า</TableCell>
                  <TableCell className={classes.tableHeader}>เลขที่ PO</TableCell>
                  <TableCell className={classes.tableHeader}>เลขเที่ยวส่ง</TableCell>
                  <TableCell className={classes.tableHeader}>วันที่นัดส่งลูกค้า</TableCell>
                  <TableCell className={classes.tableHeader}>วันที่นัด QC</TableCell>
                  <TableCell className={classes.tableHeader}>วันที่รับสินค้า</TableCell>
                  <TableCell className={classes.tableHeader}>รับโดย</TableCell>
                  <TableCell className={classes.tableHeader}>สถานะ</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {!query.isLoading &&
                  records.map((record) => (
                    <TableRow
                      hover
                      key={record.receiptNo}
                      sx={{ cursor: 'pointer' }}
                      onClick={() => history.push(openLink(record))}>
                      <TableCell>{record.receiptNo || '-'}</TableCell>
                      <TableCell>{record.purchaseOrderNo}</TableCell>
                      <TableCell>{record.deliveryNo || '-'}</TableCell>
                      <TableCell>{formatDate(record.scheduledDeliveryDate)}</TableCell>
                      <TableCell>{formatDate(record.scheduledQcDate)}</TableCell>
                      <TableCell>{formatDate(record.receivedDate)}</TableCell>
                      <TableCell>
                        {record.receivedBy?.displayName || record.receivedBy?.username || record.receivedBy?.id || '-'}
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={statusLabel(record.status)}
                          color={record.status === 'CANCELLED' ? 'default' : 'success'}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                {!query.isLoading && !records.length ? (
                  <ListEmptyState colSpan={8} message="ไม่พบรายการใบรับสินค้า" />
                ) : null}
              </TableBody>
            </Table>
          )}
        </TableContainer>
        <Stack spacing={1} sx={{ display: { xs: 'flex', sm: 'none' } }}>
          {records.map((record) => (
            <Box
              key={record.receiptNo}
              sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1, p: 1.5, cursor: 'pointer' }}
              onClick={() => history.push(openLink(record))}>
              <Stack spacing={0.5}>
                <Stack direction="row" justifyContent="space-between">
                  <Typography fontWeight={700}>{record.receiptNo || '-'}</Typography>
                  <Chip size="small" label={statusLabel(record.status)} />
                </Stack>
                <Typography variant="body2">PO: {record.purchaseOrderNo}</Typography>
                <Typography variant="body2">เที่ยวส่ง: {record.deliveryNo || '-'}</Typography>
                <Typography variant="body2">
                  วันที่นัดส่งลูกค้า: {formatDate(record.scheduledDeliveryDate)}
                </Typography>
                <Typography variant="body2">
                  วันที่รับ: {formatDate(record.receivedDate)}
                </Typography>
                <IconButton component={Link} to={openLink(record)} onClick={(event) => event.stopPropagation()} sx={{ alignSelf: 'flex-end' }}>
                  <OpenInNew />
                </IconButton>
              </Stack>
            </Box>
          ))}
        </Stack>
        <Paginate
          pagination={query.data?.data.pagination}
          page={page}
          pageSize={pageSize}
          setPage={setPage}
          setPageSize={(next) => {
            setPage(1);
            setPageSize(next);
          }}
          refetch={() => void query.refetch()}
          totalRecords={query.data?.data.pagination.totalRecords}
          isShow
        />
      </Wrapper>
    </Page >
  );
}
