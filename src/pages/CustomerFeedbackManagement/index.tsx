import { Alert, Box, Button, Chip, Grid, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from '@mui/material';
import PageTitle from 'components/PageTitle';
import { GridSearchSection, Wrapper } from 'components/Styled';
import dayjs from 'dayjs';
import { Page } from 'layout/LayoutRoute';
import { useMemo, useState } from 'react';
import { useQuery } from 'react-query';
import { getCustomerFeedbackDashboard, getCustomerFeedbackList } from 'services/CustomerFeedback/customer-feedback-api';
import { CustomerFeedbackSurvey } from 'services/CustomerFeedback/customer-feedback-type';

const defaultRange = () => ({
  startDate: dayjs().subtract(29, 'day').format('YYYY-MM-DD'),
  endDate: dayjs().format('YYYY-MM-DD')
});

const statusLabel: Record<string, string> = {
  CREATED: 'สร้างแล้ว', SENT: 'ส่งแล้ว', OPENED: 'เปิดแล้ว', RESPONDED: 'ตอบแล้ว', EXPIRED: 'หมดอายุ', CANCELLED: 'ยกเลิก'
};

export default function CustomerFeedbackManagement(): JSX.Element {
  const initialRange = useMemo(defaultRange, []);
  const [startDate, setStartDate] = useState(initialRange.startDate);
  const [endDate, setEndDate] = useState(initialRange.endDate);
  const [range, setRange] = useState(initialRange);
  const dashboard = useQuery(['customer-feedback-dashboard', range], () => getCustomerFeedbackDashboard(range.startDate, range.endDate), { refetchOnWindowFocus: false });
  const list = useQuery(['customer-feedback-list', range], () => getCustomerFeedbackList(range.startDate, range.endDate), { refetchOnWindowFocus: false });
  const invalidRange = !startDate || !endDate || startDate > endDate;
  const metrics = dashboard.data;

  return (
    <Page>
      <PageTitle title="Customer Feedback Dashboard" />
      <Wrapper>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} justifyContent="flex-end" sx={{ mb: 2 }}>
          <TextField type="date" label="เริ่มต้น" value={startDate} onChange={(e) => setStartDate(e.target.value)} InputLabelProps={{ shrink: true }} />
          <TextField type="date" label="สิ้นสุด" value={endDate} onChange={(e) => setEndDate(e.target.value)} InputLabelProps={{ shrink: true }} />
          <Button variant="contained" disabled={invalidRange} onClick={() => setRange({ startDate, endDate })}>ค้นหา</Button>
        </Stack>
        {dashboard.isError ? <Alert severity="error">ไม่สามารถโหลด Dashboard ได้</Alert> : null}
        <Grid container spacing={2}>
          {[
            ['Survey ทั้งหมด', metrics?.totalSurveys || 0],
            ['ตอบแล้ว', metrics?.respondedSurveys || 0],
            ['คะแนนเฉลี่ย', Number(metrics?.averageRating || 0).toFixed(2)],
            ['Response Rate', `${Number(metrics?.responseRate || 0).toFixed(2)}%`]
          ].map(([label, value]) => (
            <Grid item xs={12} sm={6} md={3} key={String(label)}>
              <Paper sx={{ p: 2, height: '100%' }}><Typography color="text.secondary">{label}</Typography><Typography variant="h4" fontWeight={700}>{value}</Typography></Paper>
            </Grid>
          ))}
        </Grid>
        <GridSearchSection container sx={{ mt: 2 }}>
          <Grid item xs={12}><Typography variant="h6">รายการ Feedback</Typography></Grid>
          <Grid item xs={12}>
            <TableContainer component={Paper}>
              <Table size="small">
                <TableHead><TableRow><TableCell>Sales Order</TableCell><TableCell>ลูกค้า</TableCell><TableCell>สถานะ</TableCell><TableCell>คะแนน</TableCell><TableCell>ความคิดเห็น</TableCell></TableRow></TableHead>
                <TableBody>
                  {list.isLoading ? <TableRow><TableCell colSpan={5}>กำลังโหลด...</TableCell></TableRow> : null}
                  {(list.data || []).map((survey: CustomerFeedbackSurvey) => (
                    <TableRow key={survey.id}><TableCell>{survey.salesOrderNo}</TableCell><TableCell>{survey.customerName || '-'}</TableCell><TableCell><Chip size="small" label={statusLabel[survey.status] || survey.status} /></TableCell><TableCell>{survey.rating || '-'}</TableCell><TableCell>{survey.comment || '-'}</TableCell></TableRow>
                  ))}
                  {!list.isLoading && !(list.data || []).length ? <TableRow><TableCell colSpan={5}>ไม่พบข้อมูล</TableCell></TableRow> : null}
                </TableBody>
              </Table>
            </TableContainer>
          </Grid>
        </GridSearchSection>
      </Wrapper>
    </Page>
  );
}
