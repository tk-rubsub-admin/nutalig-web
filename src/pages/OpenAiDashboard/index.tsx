import DisabledByDefault from '@mui/icons-material/DisabledByDefault';
import Search from '@mui/icons-material/Search';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Grid,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import PageTitle from 'components/PageTitle';
import { Wrapper } from 'components/Styled';
import dayjs from 'dayjs';
import { Page } from 'layout/LayoutRoute';
import { useMemo, useState } from 'react';
import { useQuery } from 'react-query';
import { getOpenAiDashboardSummary, syncOpenAiUsage } from 'services/OpenAi/openai-dashboard-api';
import { OpenAiDashboardSummary } from 'services/OpenAi/openai-dashboard-type';
import { DASHBOARD_BRAND } from 'pages/Dashboard/chartColors';

const numberFormatter = new Intl.NumberFormat('en-US');

function defaultDateRange() {
  return {
    startDate: dayjs().subtract(29, 'day').format('YYYY-MM-DD'),
    endDate: dayjs().format('YYYY-MM-DD')
  };
}

function formatNumber(value?: number | string | null) {
  return numberFormatter.format(Number(value || 0));
}

function formatCost(value: number | string | null | undefined, currency = 'usd') {
  const amount = Number(value || 0);
  return `${currency.toUpperCase()} ${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 6
  })}`;
}

function formatDateTime(value?: string | null) {
  if (!value) return '-';
  const date = dayjs(value);
  return date.isValid() ? date.format('DD/MM/YYYY HH:mm') : value;
}

function MetricCard({ title, value, detail }: { title: string; value: string; detail: string }) {
  return (
    <Box
      sx={{
        p: 2.5,
        minHeight: 150,
        height: '100%',
        borderRadius: 3,
        background: DASHBOARD_BRAND.ivory,
        border: `1px solid ${DASHBOARD_BRAND.sand}`,
        boxShadow: '0 10px 30px rgba(31, 42, 28, 0.06)'
      }}>
      <Stack spacing={1.25}>
        <Typography variant="overline" sx={{ color: DASHBOARD_BRAND.terracotta, fontWeight: 700 }}>
          {title}
        </Typography>
        <Typography variant="h3" sx={{ color: DASHBOARD_BRAND.green, fontWeight: 700 }}>
          {value}
        </Typography>
        <Typography variant="body2" sx={{ color: DASHBOARD_BRAND.charcoal }}>
          {detail}
        </Typography>
      </Stack>
    </Box>
  );
}

export default function OpenAiDashboard(): JSX.Element {
  const initialRange = useMemo(defaultDateRange, []);
  const [startDate, setStartDate] = useState(initialRange.startDate);
  const [endDate, setEndDate] = useState(initialRange.endDate);
  const [appliedRange, setAppliedRange] = useState(initialRange);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  const rangeError = !startDate || !endDate || startDate > endDate;
  const { data, isLoading, isFetching, isError, refetch } = useQuery<OpenAiDashboardSummary>(
    ['openai-dashboard-summary', appliedRange.startDate, appliedRange.endDate],
    () => getOpenAiDashboardSummary(appliedRange.startDate, appliedRange.endDate),
    { refetchOnWindowFocus: false, retry: false }
  );

  const applyRange = () => {
    if (rangeError) return;
    setSyncMessage(null);
    setSyncError(null);
    setAppliedRange({ startDate, endDate });
  };

  const handleSync = async () => {
    setSyncing(true);
    setSyncMessage(null);
    setSyncError(null);
    try {
      const result = await syncOpenAiUsage(appliedRange.startDate, appliedRange.endDate);
      setSyncMessage(`Sync สำเร็จ${result?.status ? ` (${result.status})` : ''}`);
      await refetch();
    } catch (error: any) {
      setSyncError(error?.response?.data?.message || 'ไม่สามารถ Sync ข้อมูล OpenAI ได้');
    } finally {
      setSyncing(false);
    }
  };

  const summary = data;
  const status = summary?.syncStatus || 'UNKNOWN';
  const statusColor =
    status === 'SUCCESS' || status === 'COMPLETED'
      ? 'success'
      : status === 'FAILED'
        ? 'error'
        : 'default';

  return (
    <Page>
      <PageTitle title="OpenAI Dashboard" />
      <Wrapper
        sx={{
          background: DASHBOARD_BRAND.ivory,
          border: `1px solid ${DASHBOARD_BRAND.sand}`
        }}>
        <Stack spacing={2}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1}
            alignItems={{ sm: 'center' }}
            justifyContent="flex-end"
            sx={{ width: '100%' }}>
            <Chip
              label={`Sync ล่าสุด: ${formatDateTime(summary?.lastSyncedAt)}`}
              size="small"
              variant="outlined"
              sx={{ alignSelf: { xs: 'flex-start', sm: 'auto' } }}
            />
          </Stack>

          <Grid container spacing={1} alignItems="center">
            <Grid item xs={12} sm={4} md={3}>
              <TextField
                fullWidth
                type="date"
                label="วันที่เริ่มต้น"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
                InputLabelProps={{ shrink: true }}
                error={Boolean(startDate && endDate && startDate > endDate)}
              />
            </Grid>
            <Grid item xs={12} sm={4} md={3}>
              <TextField
                fullWidth
                type="date"
                label="วันที่สิ้นสุด"
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
                InputLabelProps={{ shrink: true }}
                error={Boolean(startDate && endDate && startDate > endDate)}
              />
            </Grid>
            <Grid item sm={4} md={6} />
            <Grid item xs={12} sm={4} md={3}>
              <Button
                variant="contained"
                startIcon={<Search />}
                onClick={applyRange}
                disabled={rangeError}>
                แสดงข้อมูล
              </Button>
              <Button
                variant="contained"
                className="btn-amber-orange"
                startIcon={<DisabledByDefault />}
                sx={{ ml: 1 }}
                onClick={() => {
                  setStartDate(initialRange.startDate);
                  setEndDate(initialRange.endDate);
                  setAppliedRange(initialRange);
                }}>
                ล้างค่า
              </Button>
            </Grid>
          </Grid>

          {rangeError && <Alert severity="warning">กรุณาระบุช่วงวันที่ให้ถูกต้อง</Alert>}
          {isError && <Alert severity="error">ไม่สามารถโหลดข้อมูล OpenAI Dashboard ได้</Alert>}
          {syncMessage && <Alert severity="success">{syncMessage}</Alert>}
          {syncError && <Alert severity="error">{syncError}</Alert>}

          {isLoading ? (
            <Box display="flex" justifyContent="center" py={6}>
              <CircularProgress />
            </Box>
          ) : (
            <>
              <Wrapper sx={{ mt: 1 }}>
                <Typography variant="h6" sx={{ mb: 2, color: DASHBOARD_BRAND.green }}>
                  Usage & Cost Summary
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6} md={3}>
                    <MetricCard
                      title="Total Requests"
                      value={formatNumber(summary?.totalRequests)}
                      detail={''}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <MetricCard
                      title="Total Tokens"
                      value={formatNumber(summary?.totalTokens)}
                      detail={''}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <MetricCard
                      title="Input Tokens"
                      value={formatNumber(summary?.inputTokens)}
                      detail={''}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <MetricCard
                      title="Output Tokens"
                      value={formatNumber(summary?.outputTokens)}
                      detail={''}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <MetricCard
                      title="Actual Cost"
                      value={`$ ` + formatNumber(summary?.actualCost)}
                      detail={''}
                    />
                  </Grid>
                </Grid>
              </Wrapper>
            </>
          )}
        </Stack>
      </Wrapper>
    </Page>
  );
}
