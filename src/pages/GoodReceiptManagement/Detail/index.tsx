import { ArrowBack, Cancel, ReceiptLong } from '@mui/icons-material';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  useMediaQuery,
  useTheme
} from '@mui/material';
import dayjs from 'dayjs';
import { useState } from 'react';
import { useHistory, useLocation, useParams } from 'react-router-dom';
import { useQuery } from 'react-query';
import toast from 'react-hot-toast';
import ConfirmDialog from 'components/ConfirmDialog';
import LoadingDialog from 'components/LoadingDialog';
import PageTitle from 'components/PageTitle';
import { Wrapper } from 'components/Styled';
import { Page } from 'layout/LayoutRoute';
import { ROUTE_PATHS } from 'routes';
import { getGoodReceipt, cancelGoodReceipt } from 'services/PurchaseOrder/good-receipt-api';

const statusLabel = (status?: string | null) => (status === 'CANCELLED' ? 'ยกเลิก' : 'ยืนยันแล้ว');
const formatDate = (value?: string | null) => (value ? dayjs(value).format('DD/MM/YYYY') : '-');
const numberLabel = (value?: number | null) =>
  value == null ? '-' : Number(value).toLocaleString('th-TH');

export default function GoodReceiptDetail() {
  const history = useHistory();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { receiptNo = '' } = useParams<{ receiptNo: string }>();
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const { data, isLoading, isError, refetch } = useQuery(
    ['good-receipt-detail', receiptNo],
    () => getGoodReceipt(receiptNo),
    { enabled: Boolean(receiptNo), refetchOnWindowFocus: false }
  );

  const receipt = data;
  const handleBack = () => {
    const returnToList = (location.state as any)?.returnToList;
    if (returnToList?.pathname) {
      history.push({
        pathname: returnToList.pathname,
        search: returnToList.search || ''
      });
      return;
    }
    history.push(ROUTE_PATHS.GOOD_RECEIPT_LIST);
  };
  const handleCancel = async () => {
    setCancelling(true);
    try {
      await cancelGoodReceipt(receiptNo);
      toast.success('ยกเลิกใบรับสินค้าแล้ว');
      setCancelOpen(false);
      await refetch();
    } catch {
      toast.error('ยกเลิกใบรับสินค้าไม่สำเร็จ');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <Page>
      <LoadingDialog open={isLoading || cancelling} />
      <PageTitle title={`ใบรับสินค้าเลขที่ ${receiptNo}`} />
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
          {receipt?.status !== 'CANCELLED' ? (
            <Button
              variant="contained"
              startIcon={<Cancel />}
              onClick={() => setCancelOpen(true)}>
              ยกเลิกใบรับสินค้า
            </Button>
          ) : null}
          <Button startIcon={<ArrowBack />} onClick={handleBack}>
            กลับ
          </Button>
        </Stack>
        <Box>
          {isError ? <Alert severity="error">ไม่สามารถโหลดข้อมูลใบรับสินค้าได้</Alert> : null}
          {receipt ? (
            <Stack spacing={2}>
              <Card variant="outlined">
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={4}>
                      <Typography color="text.secondary">เลขที่ใบรับสินค้า</Typography>
                      <Typography fontWeight={700}>{receipt.receiptNo || '-'}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <Typography color="text.secondary">เลขที่ PO</Typography>
                      <Typography>{receipt.purchaseOrderNo}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <Typography color="text.secondary">เที่ยวส่ง</Typography>
                      <Typography>{receipt.deliveryNo || receipt.deliveryId}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <Typography color="text.secondary">วันที่รับสินค้า</Typography>
                      <Typography>{formatDate(receipt.receivedDate)}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <Typography color="text.secondary">รับโดย</Typography>
                      <Typography>
                        {receipt.receivedBy?.displayName || receipt.receivedBy?.username || receipt.receivedBy?.id || '-'}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <Typography color="text.secondary">สถานะ</Typography>
                      <Chip
                        size="small"
                        label={statusLabel(receipt.status)}
                        color={receipt.status === 'CANCELLED' ? 'default' : 'success'}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <Typography color="text.secondary">หมายเหตุ</Typography>
                      <Typography>{receipt.remark || '-'}</Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
              {isMobile ? (
                <Stack spacing={1}>
                  {(receipt.details || []).map((detail) => (
                    <Card key={detail.id || detail.deliveryDetailId} variant="outlined">
                      <CardContent>
                        <Stack spacing={0.75}>
                          <Typography fontWeight={700}>{detail.productName || '-'}</Typography>
                          <Typography variant="body2">
                            ชิ้นส่วน/อะไหล่: {detail.componentName || '-'}
                          </Typography>
                          <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
                            <Typography variant="body2">
                              จำนวนส่ง: {numberLabel(detail.shippedQuantity)}
                            </Typography>
                            <Typography variant="body2">
                              จำนวนรับ: {numberLabel(detail.receivedQuantity)}
                            </Typography>
                          </Stack>
                          <Typography variant="body2">Lot: {detail.lotNo || '-'}</Typography>
                          <Typography variant="body2">
                            วันหมดอายุ: {formatDate(detail.expiryDate)}
                          </Typography>
                          <Typography variant="body2">
                            ตำแหน่งจัดเก็บ: {detail.warehouseLocationId || '-'}
                          </Typography>
                        </Stack>
                      </CardContent>
                    </Card>
                  ))}
                </Stack>
              ) : (
                <Table component={Paper} variant="outlined">
                  <TableHead>
                    <TableRow>
                      <TableCell>สินค้า</TableCell>
                      <TableCell>ชิ้นส่วน/อะไหล่</TableCell>
                      <TableCell align="right">จำนวนส่ง</TableCell>
                      <TableCell align="right">จำนวนรับ</TableCell>
                      <TableCell>Lot</TableCell>
                      <TableCell>วันหมดอายุ</TableCell>
                      <TableCell>ตำแหน่งจัดเก็บ</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {(receipt.details || []).map((detail) => (
                      <TableRow key={detail.id || detail.deliveryDetailId}>
                        <TableCell>{detail.productName || '-'}</TableCell>
                        <TableCell>{detail.componentName || '-'}</TableCell>
                        <TableCell align="right">{numberLabel(detail.shippedQuantity)}</TableCell>
                        <TableCell align="right">{numberLabel(detail.receivedQuantity)}</TableCell>
                        <TableCell>{detail.lotNo || '-'}</TableCell>
                        <TableCell>{formatDate(detail.expiryDate)}</TableCell>
                        <TableCell>{detail.warehouseLocationId || '-'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </Stack>
          ) : null}
          <ConfirmDialog
            open={cancelOpen}
            title="ยืนยันยกเลิกใบรับสินค้า"
            message="ต้องการยกเลิกใบรับสินค้านี้หรือไม่? ระบบจะ reverse stock movement ที่เกี่ยวข้อง"
            confirmText="ยืนยันยกเลิก"
            cancelText="ยกเลิก"
            isShowCancelButton
            isShowConfirmButton
            confirmDisabled={cancelling}
            onCancel={() => setCancelOpen(false)}
            onConfirm={() => void handleCancel()}
          />
        </Box>
      </Wrapper>
    </Page>
  );
}
