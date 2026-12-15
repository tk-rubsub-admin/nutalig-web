import { OpenInNew, Refresh } from '@mui/icons-material';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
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
import { Page } from 'layout/LayoutRoute';
import toast from 'react-hot-toast';
import { useQuery } from 'react-query';
import { useHistory } from 'react-router-dom';
import { ROUTE_PATHS } from 'routes';
import {
  createQcInspection,
  getQcWaitingItems,
  QcWaitingItem
} from 'services/PurchaseOrder/good-receipt-api';
import { useState } from 'react';

const formatDate = (value?: string | null) => (value ? dayjs(value).format('DD/MM/YYYY') : '-');
const formatQuantity = (value?: number | null) =>
  Number(value || 0).toLocaleString('th-TH', { maximumFractionDigits: 5 });
const productLabel = (item: QcWaitingItem) =>
  [item.productName, item.componentName].filter(Boolean).join(' / ') || '-';

export default function QcWaitingList() {
  const history = useHistory();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const query = useQuery(['qc-waiting-items'], getQcWaitingItems, {
    refetchOnWindowFocus: false
  });
  const items = query.data || [];
  const [selectedItem, setSelectedItem] = useState<QcWaitingItem | null>(null);
  const [qcQuantity, setQcQuantity] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const openQcDialog = (item: QcWaitingItem) => {
    setSelectedItem(item);
    setQcQuantity(String(item.availableQuantity));
  };

  const closeQcDialog = () => {
    if (isCreating) return;
    setSelectedItem(null);
    setQcQuantity('');
  };

  const handleCreateQc = async () => {
    if (!selectedItem) return;
    const quantity = Number(qcQuantity);
    if (!Number.isFinite(quantity) || quantity <= 0 || quantity > selectedItem.availableQuantity) {
      toast.error('กรุณาระบุจำนวนที่ตรวจให้ถูกต้อง');
      return;
    }

    setIsCreating(true);
    try {
      await toast.promise(
        createQcInspection(selectedItem.purchaseOrderNo, selectedItem.deliveryId, {
          receiptNo: selectedItem.receiptNo,
          inspectionDate: dayjs().format('YYYY-MM-DD'),
          items: [
            {
              goodReceiptDetailId: selectedItem.goodReceiptDetailId,
              inspectedQuantity: quantity,
              passQuantity: 0,
              ngQuantity: 0,
              holdQuantity: 0,
              lostQuantity: 0
            }
          ]
        }),
        {
          loading: 'กำลังเปิดงาน QC',
          success: 'เปิดงาน QC เป็น DRAFT แล้ว',
          error: 'ไม่สามารถเปิดงาน QC ได้'
        }
      );
      closeQcDialog();
      await query.refetch();
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Page>
      <PageTitle title="รายการรอ QC" />
      <Box sx={{ p: { xs: 1, sm: 2 } }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          spacing={1}
          mb={2}>
          <Typography color="text.secondary">
            รายการชิ้นส่วน/อะไหล่ที่มีวันที่นัด QC และยังมีจำนวนคงเหลือให้ตรวจ
          </Typography>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={() => void query.refetch()}
            disabled={query.isFetching}>
            รีเฟรช
          </Button>
        </Stack>
        {query.isError ? <Alert severity="error">ไม่สามารถโหลดรายการรอ QC ได้</Alert> : null}
        {query.isLoading ? (
          <Stack alignItems="center" py={6}>
            <CircularProgress />
          </Stack>
        ) : isMobile ? (
          <Stack spacing={1.5}>
            {items.map((item) => (
              <Paper
                key={item.goodReceiptDetailId}
                variant="outlined"
                sx={{ p: 1.5, borderRadius: 2 }}>
                <Stack spacing={1.25}>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    spacing={1}
                    alignItems="flex-start">
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="caption" color="text.secondary">
                        วันที่นัด QC
                      </Typography>
                      <Typography fontWeight={700}>{formatDate(item.scheduledQcDate)}</Typography>
                    </Box>
                    <Chip
                      size="small"
                      color={item.qcStatus === 'WAITING_QC' ? 'warning' : 'info'}
                      label={item.qcStatus === 'WAITING_QC' ? 'รอเปิดงาน QC' : 'กำลังตรวจ'}
                    />
                  </Stack>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      รายการ
                    </Typography>
                    <Typography fontWeight={600} sx={{ wordBreak: 'break-word' }}>
                      {productLabel(item)}
                    </Typography>
                  </Box>
                  <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        ใบรับสินค้า
                      </Typography>
                      <Typography variant="body2">{item.receiptNo}</Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        PO
                      </Typography>
                      <Typography variant="body2">{item.purchaseOrderNo}</Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Lot
                      </Typography>
                      <Typography variant="body2">{item.lotNo || '-'}</Typography>
                    </Box>
                  </Stack>
                  <Stack direction="row" spacing={1}>
                    <Box sx={{ flex: 1, p: 1, borderRadius: 1.5, bgcolor: '#f8fafc' }}>
                      <Typography variant="caption" color="text.secondary">
                        รับเข้า
                      </Typography>
                      <Typography fontWeight={600}>
                        {formatQuantity(item.receivedQuantity)}
                      </Typography>
                    </Box>
                    <Box sx={{ flex: 1, p: 1, borderRadius: 1.5, bgcolor: '#f8fafc' }}>
                      <Typography variant="caption" color="text.secondary">
                        จัดสรรแล้ว
                      </Typography>
                      <Typography fontWeight={600}>
                        {formatQuantity(item.allocatedQuantity)}
                      </Typography>
                    </Box>
                    <Box sx={{ flex: 1, p: 1, borderRadius: 1.5, bgcolor: '#fff7ed' }}>
                      <Typography variant="caption" color="text.secondary">
                        คงเหลือ
                      </Typography>
                      <Typography fontWeight={700} color="warning.dark">
                        {formatQuantity(item.availableQuantity)}
                      </Typography>
                    </Box>
                  </Stack>
                  <Stack direction="row" spacing={1}>
                    <Button
                      fullWidth
                      variant="outlined"
                      sx={{ flex: 1, minWidth: 0, whiteSpace: 'nowrap' }}
                      endIcon={<OpenInNew />}
                      onClick={() =>
                        history.push(
                          ROUTE_PATHS.GOOD_RECEIPT_DETAIL.replace(
                            ':receiptNo',
                            encodeURIComponent(item.receiptNo)
                          )
                        )
                      }>
                      ดูใบรับสินค้า
                    </Button>
                    <Button
                      fullWidth
                      variant="contained"
                      color="primary"
                      sx={{ flex: 1, minWidth: 0, whiteSpace: 'nowrap' }}
                      onClick={() => openQcDialog(item)}>
                      เปิดงาน QC
                    </Button>
                  </Stack>
                </Stack>
              </Paper>
            ))}
            {!items.length ? (
              <Paper variant="outlined" sx={{ p: 3, textAlign: 'center' }}>
                ไม่พบรายการรอ QC
              </Paper>
            ) : null}
          </Stack>
        ) : (
          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>วันที่นัด QC</TableCell>
                  <TableCell>เลขที่ใบรับสินค้า</TableCell>
                  <TableCell>เลขที่ PO</TableCell>
                  <TableCell>รายการ</TableCell>
                  <TableCell>Lot</TableCell>
                  <TableCell align="right">รับเข้า</TableCell>
                  <TableCell align="right">จัดสรร QC แล้ว</TableCell>
                  <TableCell align="right">คงเหลือให้ตรวจ</TableCell>
                  <TableCell align="center">สถานะ</TableCell>
                  <TableCell align="center">จัดการ</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item.goodReceiptDetailId} hover>
                    <TableCell>{formatDate(item.scheduledQcDate)}</TableCell>
                    <TableCell>
                      {item.receiptNo}{' '}
                      <IconButton
                        size="small"
                        onClick={() =>
                          history.push(
                            ROUTE_PATHS.GOOD_RECEIPT_DETAIL.replace(
                              ':receiptNo',
                              encodeURIComponent(item.receiptNo)
                            )
                          )
                        }>
                        <OpenInNew fontSize="small" />
                      </IconButton>
                    </TableCell>
                    <TableCell>{item.purchaseOrderNo}</TableCell>
                    <TableCell>{productLabel(item)}</TableCell>
                    <TableCell>{item.lotNo || '-'}</TableCell>
                    <TableCell align="right">{formatQuantity(item.receivedQuantity)}</TableCell>
                    <TableCell align="right">{formatQuantity(item.allocatedQuantity)}</TableCell>
                    <TableCell align="right">{formatQuantity(item.availableQuantity)}</TableCell>
                    <TableCell align="center">
                      <Chip
                        size="small"
                        color={item.qcStatus === 'WAITING_QC' ? 'warning' : 'info'}
                        label={item.qcStatus === 'WAITING_QC' ? 'รอเปิดงาน QC' : 'กำลังตรวจ'}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Button
                        size="small"
                        variant="contained"
                        color="primary"
                        onClick={() => openQcDialog(item)}>
                        เปิดงาน QC
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {!items.length ? (
                  <TableRow>
                    <TableCell colSpan={10} align="center">
                      ไม่พบรายการรอ QC
                    </TableCell>
                  </TableRow>
                ) : null}
              </TableBody>
            </Table>
          </TableContainer>
        )}
        <Dialog open={Boolean(selectedItem)} onClose={closeQcDialog} fullWidth maxWidth="xs">
          <DialogTitle>เปิดงาน QC</DialogTitle>
          <DialogContent>
            <Stack spacing={2} pt={1}>
              <Typography variant="body1">
                {selectedItem ? productLabel(selectedItem) : '-'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                จำนวนคงเหลือให้ตรวจ:{' '}
                <strong>{formatQuantity(selectedItem?.availableQuantity)}</strong>
              </Typography>
              <TextField
                fullWidth
                type="number"
                label="จำนวนที่จะตรวจ"
                value={qcQuantity}
                onChange={(event) => setQcQuantity(event.target.value)}
                inputProps={{ min: 0, max: selectedItem?.availableQuantity || 0, step: 'any' }}
                InputLabelProps={{ shrink: true }}
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={closeQcDialog} disabled={isCreating}>
              ยกเลิก
            </Button>
            <Button variant="contained" onClick={() => void handleCreateQc()} disabled={isCreating}>
              เปิดงาน QC
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Page>
  );
}
