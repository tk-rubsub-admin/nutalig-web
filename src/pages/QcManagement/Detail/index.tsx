import { ArrowBack, ExpandMore, Menu as MenuIcon, Print } from '@mui/icons-material';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Grid,
  Menu,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography
} from '@mui/material';
import dayjs from 'dayjs';
import { useHistory, useLocation, useParams } from 'react-router-dom';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useQuery } from 'react-query';
import PageTitle from 'components/PageTitle';
import { Page } from 'layout/LayoutRoute';
import { Wrapper } from 'components/Styled';
import { ROUTE_PATHS } from 'routes';
import { getGoodReceipt } from 'services/PurchaseOrder/good-receipt-api';
import { getPurchaseOrderDelivery } from 'services/PurchaseOrder/purchase-order-api';
import {
  getQcDoc,
  getQcInspection,
  QcInspectionItem,
  QcIssueCase
} from 'services/PurchaseOrder/qc-inspection-api';
import { base64ToBlob } from 'utils';

const statusLabel: Record<string, string> = {
  DRAFT: 'ฉบับร่าง',
  SUBMITTED: 'ส่งตรวจแล้ว',
  CONFIRMED: 'ยืนยันแล้ว',
  CANCELLED: 'ยกเลิก'
};
const receiptStatusLabel: Record<string, string> = { CONFIRMED: 'ยืนยันแล้ว', CANCELLED: 'ยกเลิก' };
const deliveryStatusLabel: Record<string, string> = {
  DRAFT: 'ฉบับร่าง',
  HANDED_OVER_TO_CARRIER: 'ส่งมอบให้ขนส่งแล้ว',
  IN_TRANSIT: 'อยู่ระหว่างขนส่ง',
  PARTIALLY_RECEIVED: 'รับเข้าบางส่วน',
  RECEIVED_AT_WAREHOUSE: 'ถึงคลังสินค้าแล้ว',
  STORE_RECEIVE_CONFIRMED: 'ยืนยันรับเข้าร้านแล้ว',
  RECEIVED_WITH_ISSUE: 'รับเข้าพร้อมปัญหา',
  CANCELLED: 'ยกเลิก'
};
const claimStatusLabel: Record<string, string> = {
  OPEN: 'เปิดเคลม',
  NOT_REQUIRED: 'ไม่ต้องเคลม',
  CLOSED: 'ปิดเคลม'
};
const receiveStatusLabel: Record<string, string> = {
  PENDING: 'รอรับเข้า',
  RECEIVED_AT_WAREHOUSE: 'รับเข้าคลังแล้ว'
};
const resultLabel: Record<string, string> = {
  PENDING: 'รอผลตรวจ',
  PASS: 'ผ่าน',
  PARTIAL_PASS: 'ผ่านบางส่วน',
  NG: 'ไม่ผ่าน',
  HOLD: 'พักตรวจ',
  LOSS: 'สูญเสีย'
};
const formatDate = (value?: string | null) => (value ? dayjs(value).format('DD/MM/YYYY') : '-');
const numberLabel = (value?: number | null) =>
  value == null ? '-' : Number(value).toLocaleString('th-TH', { maximumFractionDigits: 5 });
const itemName = (item: QcInspectionItem) =>
  [item.productName, item.componentName].filter(Boolean).join(' / ') || '-';

function IssueTable({ issues }: { issues: QcIssueCase[] }) {
  if (!issues.length) return <Typography color="text.secondary">ไม่มี Issue Case</Typography>;
  return (
    <Table size="small" component={Paper} variant="outlined">
      <TableHead>
        <TableRow>
          <TableCell>ประเภทปัญหา</TableCell>
          <TableCell>สาเหตุ</TableCell>
          <TableCell>การแก้ไข</TableCell>
          <TableCell>สถานะเคลม</TableCell>
          <TableCell>หมายเหตุ</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {issues.map((issue) => (
          <TableRow key={issue.id}>
            <TableCell>{issue.issueType || '-'}</TableCell>
            <TableCell>{issue.cause || '-'}</TableCell>
            <TableCell>{issue.resolution || '-'}</TableCell>
            <TableCell>
              {claimStatusLabel[issue.claimStatus || ''] || issue.claimStatus || '-'}
            </TableCell>
            <TableCell>{issue.remark || '-'}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export default function QcInspectionDetail(): JSX.Element {
  const history = useHistory();
  const location = useLocation();
  const { id = '' } = useParams<{ id: string }>();
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const inspectionQuery = useQuery(
    ['qc-inspection-detail', id],
    () => getQcInspection(Number(id)),
    { enabled: Boolean(id), refetchOnWindowFocus: false }
  );
  const inspection = inspectionQuery.data;
  const receiptQuery = useQuery(
    ['qc-good-receipt', inspection?.receiptNo],
    () => getGoodReceipt(inspection!.receiptNo!),
    { enabled: Boolean(inspection?.receiptNo), refetchOnWindowFocus: false }
  );
  const deliveryQuery = useQuery(
    ['qc-delivery', inspection?.purchaseOrderNo, inspection?.deliveryId],
    () => getPurchaseOrderDelivery(inspection!.purchaseOrderNo, inspection!.deliveryId),
    {
      enabled: Boolean(inspection?.purchaseOrderNo && inspection?.deliveryId),
      refetchOnWindowFocus: false
    }
  );
  const back = () => {
    const returnToList = (location.state as any)?.returnToList;
    history.push(
      returnToList?.pathname
        ? { pathname: returnToList.pathname, search: returnToList.search || '' }
        : ROUTE_PATHS.QC_INSPECTION_LIST
    );
  };
  const loading = inspectionQuery.isLoading || receiptQuery.isLoading || deliveryQuery.isLoading;
  const allIssues = (inspection?.items || []).flatMap((item) => item.issues || []);
  const receiptItems = (receiptQuery.data?.details || []).filter((detail) =>
    (inspection?.items || []).some((item) => item.goodReceiptDetailId === detail.id)
  );
  const deliveryItems = (deliveryQuery.data?.details || []).filter((detail) =>
    (inspection?.items || []).some((item) => item.deliveryDetailId === detail.id)
  );
  const printQcDocument = async () => {
    if (!inspection) return;
    setMenuAnchor(null);
    setIsPrinting(true);
    try {
      await toast.promise(getQcDoc(inspection.id), {
        loading: 'กำลังสร้างใบตรวจงาน QC',
        success: (response) => {
          const file = response.files?.[0];
          if (!file?.base64) throw new Error('No QC document file');
          const url = URL.createObjectURL(
            base64ToBlob(file.base64, file.contentType || 'application/pdf')
          );
          const anchor = document.createElement('a');
          anchor.href = url;
          anchor.target = '_blank';
          anchor.rel = 'noopener';
          document.body.appendChild(anchor);
          anchor.click();
          anchor.remove();
          setTimeout(() => URL.revokeObjectURL(url), 60_000);
          return 'เปิดใบตรวจงาน QC แล้ว';
        },
        error: 'ไม่สามารถสร้างใบตรวจงาน QC ได้'
      });
    } finally {
      setIsPrinting(false);
    }
  };

  return (
    <Page>
      <PageTitle title={`ใบงาน QC ${inspection?.inspectionNo || ''}`} />
      <Wrapper>
        <Stack direction="row" justifyContent="flex-end" spacing={1} mb={2}>
          <Button
            startIcon={<MenuIcon />}
            onClick={(event) => setMenuAnchor(event.currentTarget)}
            disabled={isPrinting || !inspection}>
            ตัวเลือก
          </Button>
          <Menu
            anchorEl={menuAnchor}
            open={Boolean(menuAnchor)}
            onClose={() => setMenuAnchor(null)}>
            <MenuItem onClick={() => void printQcDocument()}>
              <Print fontSize="small" sx={{ mr: 1 }} />
              พิมพ์ใบตรวจงาน
            </MenuItem>
          </Menu>
          <Button startIcon={<ArrowBack />} onClick={back}>
            กลับ
          </Button>
        </Stack>
        {loading ? (
          <Stack alignItems="center" sx={{ py: 8 }}>
            <CircularProgress />
          </Stack>
        ) : null}
        {inspectionQuery.isError ? (
          <Alert severity="error">ไม่สามารถโหลดข้อมูลใบงาน QC ได้</Alert>
        ) : null}
        {inspection ? (
          <Stack spacing={2}>
            <Accordion defaultExpanded sx={{ '&:before': { display: 'none' } }}>
              <AccordionSummary sx={{ px: { xs: 1.5, sm: 2 } }} expandIcon={<ExpandMore />}>
                <Typography variant="h6">ข้อมูลใบงาน QC</Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ px: { xs: 1.5, sm: 2 }, overflowX: 'auto' }}>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={4}>
                    <Typography color="text.secondary">เลขที่ใบงาน QC</Typography>
                    <Typography fontWeight={700}>{inspection.inspectionNo}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Typography color="text.secondary">วันที่ตรวจ</Typography>
                    <Typography>{formatDate(inspection.inspectionDate)}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Typography color="text.secondary">เปิดงานโดย</Typography>
                    <Typography>{inspection.createdByDisplayName || '-'}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Typography color="text.secondary">สถานะ</Typography>
                    <Chip
                      size="small"
                      label={statusLabel[inspection.status] || inspection.status}
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Typography color="text.secondary">ผลตรวจ</Typography>
                    <Chip
                      size="small"
                      label={
                        resultLabel[inspection.resultStatus || ''] || inspection.resultStatus || '-'
                      }
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Typography color="text.secondary">ประเภท</Typography>
                    <Typography>
                      {inspection.inspectionType === 'REINSPECTION' ? 'ตรวจซ้ำ' : 'ตรวจครั้งแรก'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography color="text.secondary">หมายเหตุ</Typography>
                    <Typography>{inspection.remark || '-'}</Typography>
                  </Grid>
                </Grid>
              </AccordionDetails>
            </Accordion>

            <Accordion sx={{ '&:before': { display: 'none' } }}>
              <AccordionSummary sx={{ px: { xs: 1.5, sm: 2 } }} expandIcon={<ExpandMore />}>
                <Typography variant="h6">ข้อมูลใบรับสินค้า</Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ px: { xs: 1.5, sm: 2 }, overflowX: 'auto' }}>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={4}>
                    <Typography color="text.secondary">เลขที่ใบรับสินค้า</Typography>
                    <Typography>
                      {receiptQuery.data?.receiptNo || inspection.receiptNo || '-'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Typography color="text.secondary">วันที่รับสินค้า</Typography>
                    <Typography>{formatDate(receiptQuery.data?.receivedDate)}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Typography color="text.secondary">สถานะ</Typography>
                    <Typography>
                      {receiptStatusLabel[receiptQuery.data?.status || ''] ||
                        receiptQuery.data?.status ||
                        '-'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="subtitle1" fontWeight={700} mb={1}>
                      รายการสินค้า
                    </Typography>
                    <Table size="small" component={Paper} variant="outlined">
                      <TableHead>
                        <TableRow>
                          <TableCell>สินค้า</TableCell>
                          <TableCell>ชิ้นส่วน/อะไหล่</TableCell>
                          <TableCell>Lot</TableCell>
                          <TableCell align="right">จำนวนส่ง</TableCell>
                          <TableCell align="right">จำนวนรับ</TableCell>
                          <TableCell>วันหมดอายุ</TableCell>
                          <TableCell>ตำแหน่งจัดเก็บ</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {receiptItems.length ? (
                          receiptItems.map((detail) => (
                            <TableRow key={detail.id || detail.deliveryDetailId}>
                              <TableCell>{detail.productName || '-'}</TableCell>
                              <TableCell>{detail.componentName || '-'}</TableCell>
                              <TableCell>{detail.lotNo || '-'}</TableCell>
                              <TableCell align="right">
                                {numberLabel(detail.shippedQuantity)}
                              </TableCell>
                              <TableCell align="right">
                                {numberLabel(detail.receivedQuantity)}
                              </TableCell>
                              <TableCell>{formatDate(detail.expiryDate)}</TableCell>
                              <TableCell>{detail.warehouseLocationId || '-'}</TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell colSpan={7} align="center">
                              ไม่พบรายการสินค้าที่เชื่อมกับใบงาน QC
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </Grid>
                </Grid>
              </AccordionDetails>
            </Accordion>

            <Accordion sx={{ '&:before': { display: 'none' } }}>
              <AccordionSummary sx={{ px: { xs: 1.5, sm: 2 } }} expandIcon={<ExpandMore />}>
                <Typography variant="h6">ข้อมูลใบส่งสินค้า</Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ px: { xs: 1.5, sm: 2 }, overflowX: 'auto' }}>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={4}>
                    <Typography color="text.secondary">เลขที่ PO</Typography>
                    <Typography>{inspection.purchaseOrderNo || '-'}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Typography color="text.secondary">เลขที่ใบส่งสินค้า</Typography>
                    <Typography>
                      {deliveryQuery.data?.deliveryNo || inspection.deliveryNo || '-'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Typography color="text.secondary">Tracking</Typography>
                    <Typography>{deliveryQuery.data?.trackingNumber || '-'}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Typography color="text.secondary">สถานะ</Typography>
                    <Typography>
                      {deliveryStatusLabel[deliveryQuery.data?.status || ''] ||
                        deliveryQuery.data?.status ||
                        '-'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="subtitle1" fontWeight={700} mb={1}>
                      รายการสินค้า
                    </Typography>
                    <Table size="small" component={Paper} variant="outlined">
                      <TableHead>
                        <TableRow>
                          <TableCell>สินค้า</TableCell>
                          <TableCell>ชิ้นส่วน/อะไหล่</TableCell>
                          <TableCell align="right">จำนวนส่ง</TableCell>
                          <TableCell align="right">จำนวนรับแล้ว</TableCell>
                          <TableCell>สถานะรับเข้า</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {deliveryItems.length ? (
                          deliveryItems.map((detail) => (
                            <TableRow key={detail.id}>
                              <TableCell>{detail.productName || '-'}</TableCell>
                              <TableCell>{detail.componentName || '-'}</TableCell>
                              <TableCell align="right">{numberLabel(detail.quantity)}</TableCell>
                              <TableCell align="right">
                                {numberLabel(detail.receivedQuantity)}
                              </TableCell>
                              <TableCell>
                                {receiveStatusLabel[detail.receiveStatus || ''] ||
                                  detail.receiveStatus ||
                                  '-'}
                              </TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell colSpan={5} align="center">
                              ไม่พบรายการสินค้าที่เชื่อมกับใบงาน QC
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </Grid>
                </Grid>
              </AccordionDetails>
            </Accordion>

            <Accordion defaultExpanded sx={{ '&:before': { display: 'none' } }}>
              <AccordionSummary sx={{ px: { xs: 1.5, sm: 2 } }} expandIcon={<ExpandMore />}>
                <Typography variant="h6">รายการตรวจ QC</Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ px: { xs: 1.5, sm: 2 }, overflowX: 'auto' }}>
                <Table size="small" component={Paper} variant="outlined">
                  <TableHead>
                    <TableRow>
                      <TableCell>รายการ</TableCell>
                      <TableCell>Lot</TableCell>
                      <TableCell align="right">ตรวจ</TableCell>
                      <TableCell align="right">ผ่าน</TableCell>
                      <TableCell align="right">NG</TableCell>
                      <TableCell align="right">พัก</TableCell>
                      <TableCell align="right">สูญเสีย</TableCell>
                      <TableCell>ผลตรวจ</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {(inspection.items || []).map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>{itemName(item)}</TableCell>
                        <TableCell>{item.lotNo || '-'}</TableCell>
                        <TableCell align="right">{numberLabel(item.inspectedQuantity)}</TableCell>
                        <TableCell align="right">{numberLabel(item.passQuantity)}</TableCell>
                        <TableCell align="right">{numberLabel(item.ngQuantity)}</TableCell>
                        <TableCell align="right">{numberLabel(item.holdQuantity)}</TableCell>
                        <TableCell align="right">{numberLabel(item.lostQuantity)}</TableCell>
                        <TableCell>{resultLabel[item.qcResult] || item.qcResult || '-'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </AccordionDetails>
            </Accordion>

            <Accordion defaultExpanded sx={{ '&:before': { display: 'none' } }}>
              <AccordionSummary sx={{ px: { xs: 1.5, sm: 2 } }} expandIcon={<ExpandMore />}>
                <Typography variant="h6">Issue Case</Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ px: { xs: 1.5, sm: 2 }, overflowX: 'auto' }}>
                {allIssues.length ? (
                  <Stack spacing={2}>
                    {(inspection.items || []).map((item) =>
                      item.issues?.length ? (
                        <Box key={item.id}>
                          <Typography fontWeight={700} mb={1}>
                            {itemName(item)}
                          </Typography>
                          <IssueTable issues={item.issues} />
                        </Box>
                      ) : null
                    )}
                  </Stack>
                ) : (
                  <Typography color="text.secondary">ไม่มี Issue Case</Typography>
                )}
              </AccordionDetails>
            </Accordion>
          </Stack>
        ) : null}
      </Wrapper>
    </Page>
  );
}
