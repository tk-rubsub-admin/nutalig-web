import { DisabledByDefault, Search } from '@mui/icons-material';
import {
  Button,
  Chip,
  CircularProgress,
  Grid,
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
import PageTitle from 'components/PageTitle';
import Paginate from 'components/Paginate';
import { GridSearchSection, GridTextField, Wrapper } from 'components/Styled';
import { Page } from 'layout/LayoutRoute';
import { useFormik } from 'formik';
import { useEffect, useMemo, useState } from 'react';
import { useQuery } from 'react-query';
import { useHistory, useLocation } from 'react-router-dom';
import {
  QcInspectionRecord,
  QcInspectionStatus,
  SearchQcInspectionRequest,
  searchQcInspections
} from 'services/PurchaseOrder/qc-inspection-api';
import { getDocumentStatusChipSx } from 'utils/documentStatus';
import { ROUTE_PATHS } from 'routes';

const STATUS_OPTIONS: QcInspectionStatus[] = ['DRAFT', 'SUBMITTED', 'CONFIRMED', 'CANCELLED'];
const statusLabel: Record<string, string> = {
  DRAFT: 'ฉบับร่าง',
  SUBMITTED: 'ส่งตรวจแล้ว',
  CONFIRMED: 'ยืนยันแล้ว',
  CANCELLED: 'ยกเลิก'
};
const resultLabel: Record<string, string> = {
  PENDING: 'รอผลตรวจ',
  PASS: 'ผ่าน',
  PARTIAL_PASS: 'ผ่านบางส่วน',
  NG: 'ไม่ผ่าน',
  HOLD: 'พักตรวจ',
  LOSS: 'สูญเสีย'
};

const defaultFilter: SearchQcInspectionRequest = {
  inspectionNo: '',
  receiptNo: '',
  status: '',
  inspectionDateStart: dayjs().startOf('month').subtract(6, 'month').format('YYYY-MM-DD'),
  inspectionDateEnd: dayjs().endOf('month').format('YYYY-MM-DD')
};

function filterFromSearch(search: string): SearchQcInspectionRequest {
  const params = new URLSearchParams(search);
  return {
    inspectionNo: params.get('inspectionNo') || '',
    receiptNo: params.get('receiptNo') || '',
    status: (params.get('status') as QcInspectionStatus) || '',
    inspectionDateStart: params.get('inspectionDateStart') || defaultFilter.inspectionDateStart,
    inspectionDateEnd: params.get('inspectionDateEnd') || defaultFilter.inspectionDateEnd
  };
}

const itemSummary = (record: QcInspectionRecord) => {
  const labels = (record.items || [])
    .map((item) => [item.componentName, item.productName].filter(Boolean).join(' / '))
    .filter(Boolean);
  return labels.length > 1 ? `${labels[0]} (+${labels.length - 1})` : labels[0] || '-';
};

export default function QcInspectionList(): JSX.Element {
  const history = useHistory();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const params = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const initialFilter = useMemo(() => filterFromSearch(location.search), [location.search]);
  const [page, setPage] = useState(Number(params.get('page')) || 1);
  const [pageSize, setPageSize] = useState(Number(params.get('pageSize')) || 10);
  const [filter, setFilter] = useState(initialFilter);

  useEffect(() => {
    const next = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    Object.entries(filter).forEach(([key, value]) => value && next.set(key, value));
    const search = `?${next.toString()}`;
    if (search !== location.search) history.replace({ pathname: location.pathname, search });
  }, [filter, history, location.pathname, location.search, page, pageSize]);

  const { data, refetch, isFetching } = useQuery(
    ['qc-inspection-list', filter, page, pageSize],
    () => searchQcInspections(filter, page, pageSize),
    { refetchOnWindowFocus: false, keepPreviousData: true }
  );

  const formik = useFormik<SearchQcInspectionRequest>({
    initialValues: initialFilter,
    enableReinitialize: true,
    onSubmit: (values) => {
      setPage(1);
      setFilter({
        ...values,
        inspectionNo: values.inspectionNo.trim(),
        receiptNo: values.receiptNo.trim()
      });
    }
  });

  const clear = () => {
    formik.resetForm({ values: defaultFilter });
    setPage(1);
    setFilter(defaultFilter);
  };

  const records = data?.data?.records || [];
  const renderRecord = (record: QcInspectionRecord) => (
    <TableRow
      key={record.id}
      hover
      sx={{ cursor: 'pointer' }}
      onClick={() => history.push(ROUTE_PATHS.QC_INSPECTION_DETAIL.replace(':id', String(record.id)), {
        returnToList: { pathname: location.pathname, search: location.search }
      })}>
      <TableCell align="center">{record.inspectionNo}</TableCell>
      <TableCell align="center">{record.inspectionDate || '-'}</TableCell>
      <TableCell align="center">{record.receiptNo || '-'}</TableCell>
      <TableCell align="center">{record.deliveryNo || '-'}</TableCell>
      <TableCell>{itemSummary(record)}</TableCell>
      <TableCell align="center">
        <Chip
          size="small"
          label={statusLabel[record.status] || record.status}
          sx={getDocumentStatusChipSx(record.status)}
        />
      </TableCell>
      <TableCell align="center">
        <Chip
          size="small"
          label={resultLabel[record.resultStatus || ''] || record.resultStatus || '-'}
          sx={getDocumentStatusChipSx(record.resultStatus)}
        />
      </TableCell>
      <TableCell align="center">{record.createdByDisplayName || '-'}</TableCell>
    </TableRow>
  );

  return (
    <Page>
      <PageTitle title="รายการ QC" />
      <Wrapper>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} justifyContent="flex-end" mt={1}>
          <Button
            fullWidth={isMobile}
            variant="contained"
            className="btn-indigo-blue"
            startIcon={<Search />}
            disabled={isFetching}
            onClick={() => formik.handleSubmit()}>
            ค้นหา
          </Button>
          <Button
            fullWidth={isMobile}
            variant="contained"
            className="btn-amber-orange"
            startIcon={<DisabledByDefault />}
            disabled={isFetching}
            onClick={clear}>
            ล้างค่า
          </Button>
        </Stack>
        <GridSearchSection container spacing={1} component="form" onSubmit={formik.handleSubmit}>
          <Grid item xs={12}>
            <Typography variant="h6" component="h2">
              ค้นหารายการ QC
            </Typography>
          </Grid>
          <GridTextField item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              label="เลขที่ใบงาน QC"
              name="inspectionNo"
              value={formik.values.inspectionNo}
              onChange={formik.handleChange}
              InputLabelProps={{ shrink: true }}
            />
          </GridTextField>
          <GridTextField item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              label="เลขที่ใบรับสินค้า"
              name="receiptNo"
              value={formik.values.receiptNo}
              onChange={formik.handleChange}
              InputLabelProps={{ shrink: true }}
            />
          </GridTextField>
          <GridTextField item xs={12} sm={6} md={3}>
            <TextField
              select
              fullWidth
              label="สถานะ"
              name="status"
              value={formik.values.status}
              onChange={formik.handleChange}
              InputLabelProps={{ shrink: true }}>
              <option value="">ทั้งหมด</option>
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {statusLabel[status]}
                </option>
              ))}
            </TextField>
          </GridTextField>
          <GridTextField item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              type="date"
              label="วันที่ตรวจเริ่มต้น"
              name="inspectionDateStart"
              value={formik.values.inspectionDateStart}
              onChange={formik.handleChange}
              InputLabelProps={{ shrink: true }}
            />
          </GridTextField>
          <GridTextField item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              type="date"
              label="วันที่ตรวจสิ้นสุด"
              name="inspectionDateEnd"
              value={formik.values.inspectionDateEnd}
              onChange={formik.handleChange}
              InputLabelProps={{ shrink: true }}
            />
          </GridTextField>
        </GridSearchSection>
        <TableContainer>
          {isFetching ? (
            <Stack alignItems="center" justifyContent="center" sx={{ py: 8 }}>
              <CircularProgress />
            </Stack>
          ) : (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell align="center">เลขที่ใบงาน QC</TableCell>
                  <TableCell align="center">วันที่ตรวจ</TableCell>
                  <TableCell align="center">ใบรับสินค้า</TableCell>
                  <TableCell align="center">เลขที่ส่งสินค้า</TableCell>
                  <TableCell>รายการ</TableCell>
                  <TableCell align="center">สถานะ</TableCell>
                  <TableCell align="center">ผลตรวจ</TableCell>
                  <TableCell align="center">เปิดงานโดย</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {records.length ? (
                  records.map(renderRecord)
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} align="center">
                      ไม่พบรายการ QC
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </TableContainer>
        <Paginate
          pagination={data?.data?.pagination}
          page={page}
          pageSize={pageSize}
          setPage={setPage}
          setPageSize={setPageSize}
          refetch={refetch}
        />
      </Wrapper>
    </Page>
  );
}
