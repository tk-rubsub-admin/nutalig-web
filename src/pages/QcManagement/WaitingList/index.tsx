import { KeyboardArrowDown, KeyboardArrowUp, OpenInNew, Refresh } from '@mui/icons-material';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Collapse,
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
import { Fragment, useState } from 'react';

const formatDate = (value?: string | null) => (value ? dayjs(value).format('DD/MM/YYYY') : '-');
const formatQuantity = (value?: number | null) =>
  Number(value || 0).toLocaleString('th-TH', { maximumFractionDigits: 5 });
const productLabel = (item: QcWaitingItem) => item.productName || '-';

export default function QcWaitingList() {
  const history = useHistory();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const query = useQuery(['qc-waiting-items'], getQcWaitingItems, {
    refetchOnWindowFocus: false
  });
  const items = query.data || [];
  const [selectedItem, setSelectedItem] = useState<QcWaitingItem | null>(null);
  const [qcQuantities, setQcQuantities] = useState<Record<number, string>>({});
  const [expandedReceipts, setExpandedReceipts] = useState<Record<string, boolean>>({});
  const [isCreating, setIsCreating] = useState(false);

  const openQcDialog = (item: QcWaitingItem) => {
    setSelectedItem(item);
    setQcQuantities(
      Object.fromEntries(
        item.details.map((detail) => [detail.goodReceiptDetailId, String(detail.availableQuantity)])
      )
    );
  };

  const closeQcDialog = () => {
    if (isCreating) return;
    setSelectedItem(null);
    setQcQuantities({});
  };

  const toggleReceipt = (receiptNo: string) => {
    setExpandedReceipts((current) => ({
      ...current,
      [receiptNo]: !current[receiptNo]
    }));
  };

  const handleCreateQc = async () => {
    if (!selectedItem) return;
    const inspectionItems = selectedItem.details.map((detail) => ({
      detail,
      quantity: Number(qcQuantities[detail.goodReceiptDetailId] || 0)
    }));
    if (
      inspectionItems.every(({ quantity }) => quantity <= 0) ||
      inspectionItems.some(
        ({ detail, quantity }) =>
          !Number.isFinite(quantity) || quantity < 0 || quantity > detail.availableQuantity
      )
    ) {
      toast.error('กรุณาระบุจำนวนที่ตรวจให้ถูกต้อง');
      return;
    }

    setIsCreating(true);
    try {
      await toast.promise(
        createQcInspection(selectedItem.purchaseOrderNo, selectedItem.deliveryId, {
          receiptNo: selectedItem.receiptNo,
          inspectionDate: dayjs().format('YYYY-MM-DD'),
          items: inspectionItems
            .filter(({ quantity }) => quantity > 0)
            .map(({ detail, quantity }) => ({
              goodReceiptDetailId: detail.goodReceiptDetailId,
              inspectedQuantity: quantity,
              passQuantity: 0,
              ngQuantity: 0,
              holdQuantity: 0,
              lostQuantity: 0
            }))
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
              <Paper key={item.receiptNo} variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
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
                  </Stack>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      รายการ
                    </Typography>
                    <Typography fontWeight={600} sx={{ wordBreak: 'break-word' }}>
                      {productLabel(item)}
                    </Typography>
                  </Box>
                  <Button
                    size="small"
                    variant="text"
                    startIcon={
                      expandedReceipts[item.receiptNo] ? <KeyboardArrowUp /> : <KeyboardArrowDown />
                    }
                    onClick={() => toggleReceipt(item.receiptNo)}
                    sx={{ alignSelf: 'flex-start' }}>
                    {expandedReceipts[item.receiptNo]
                      ? 'ซ่อนรายละเอียด'
                      : 'ดูรายละเอียดสินค้า (' + item.details.length + ')'}
                  </Button>
                  <Collapse in={Boolean(expandedReceipts[item.receiptNo])}>
                    <TableContainer component={Paper} variant="outlined">
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>สินค้า</TableCell>
                            <TableCell>Component</TableCell>
                            <TableCell align="right">รับเข้า</TableCell>
                            <TableCell align="right">คงเหลือ</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {item.details.map((detail) => (
                            <TableRow key={detail.goodReceiptDetailId}>
                              <TableCell>{detail.productName || '-'}</TableCell>
                              <TableCell>{detail.componentName || '-'}</TableCell>
                              <TableCell align="right">
                                {formatQuantity(detail.receivedQuantity)}
                              </TableCell>
                              <TableCell align="right">
                                {formatQuantity(detail.availableQuantity)}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Collapse>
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
                  <TableCell padding="checkbox" />
                  <TableCell>วันที่นัด QC</TableCell>
                  <TableCell>เลขที่ใบรับสินค้า</TableCell>
                  <TableCell>เลขที่ PO</TableCell>
                  <TableCell>รายการ</TableCell>
                  <TableCell align="center">สถานะ</TableCell>
                  <TableCell align="center">จัดการ</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {items.map((item) => (
                  <Fragment key={item.receiptNo}>
                    <TableRow hover>
                      <TableCell padding="checkbox">
                        <IconButton
                          size="small"
                          aria-label="แสดงรายละเอียดสินค้า"
                          onClick={() => toggleReceipt(item.receiptNo)}>
                          {expandedReceipts[item.receiptNo] ? (
                            <KeyboardArrowUp />
                          ) : (
                            <KeyboardArrowDown />
                          )}
                        </IconButton>
                      </TableCell>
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
                    <TableRow>
                      <TableCell
                        colSpan={11}
                        sx={{
                          p: 0,
                          borderBottom: expandedReceipts[item.receiptNo] ? undefined : 0
                        }}>
                        <Collapse
                          in={Boolean(expandedReceipts[item.receiptNo])}
                          timeout="auto"
                          unmountOnExit>
                          <Box sx={{ p: 2, bgcolor: '#f8fafc' }}>
                            <Typography variant="subtitle2" mb={1}>
                              รายละเอียดสินค้าในใบรับสินค้า
                            </Typography>
                            <Table size="small">
                              <TableHead>
                                <TableRow>
                                  <TableCell>สินค้า</TableCell>
                                  <TableCell>Component</TableCell>
                                  <TableCell>Lot</TableCell>
                                  <TableCell align="right">รับเข้า</TableCell>
                                  <TableCell align="right">จัดสรร QC แล้ว</TableCell>
                                  <TableCell align="right">คงเหลือ</TableCell>
                                </TableRow>
                              </TableHead>
                              <TableBody>
                                {item.details.map((detail) => (
                                  <TableRow key={detail.goodReceiptDetailId}>
                                    <TableCell>{detail.productName || '-'}</TableCell>
                                    <TableCell>{detail.componentName || '-'}</TableCell>
                                    <TableCell>{detail.lotNo || '-'}</TableCell>
                                    <TableCell align="right">
                                      {formatQuantity(detail.receivedQuantity)}
                                    </TableCell>
                                    <TableCell align="right">
                                      {formatQuantity(detail.allocatedQuantity)}
                                    </TableCell>
                                    <TableCell align="right">
                                      {formatQuantity(detail.availableQuantity)}
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </Box>
                        </Collapse>
                      </TableCell>
                    </TableRow>
                  </Fragment>
                ))}
                {!items.length ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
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
                จำนวนคงเหลือรวมให้ตรวจ:{' '}
                <strong>{formatQuantity(selectedItem?.availableQuantity)}</strong>
              </Typography>
              {selectedItem?.details.map((detail) => (
                <Stack key={detail.goodReceiptDetailId} spacing={0.5}>
                  <Typography variant="body2" fontWeight={600}>
                    {[detail.productName, detail.componentName].filter(Boolean).join(' / ') || '-'}
                  </Typography>
                  <TextField
                    fullWidth
                    type="number"
                    label="จำนวนที่จะตรวจ"
                    value={qcQuantities[detail.goodReceiptDetailId] || ''}
                    onChange={(event) =>
                      setQcQuantities((values) => ({
                        ...values,
                        [detail.goodReceiptDetailId]: event.target.value
                      }))
                    }
                    inputProps={{ min: 0, max: detail.availableQuantity, step: 'any' }}
                    InputLabelProps={{ shrink: true }}
                  />
                </Stack>
              ))}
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
