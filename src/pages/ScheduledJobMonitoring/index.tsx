import PlayArrow from '@mui/icons-material/PlayArrow';
import Refresh from '@mui/icons-material/Refresh';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography
} from '@mui/material';
import PageTitle from 'components/PageTitle';
import { Wrapper } from 'components/Styled';
import dayjs from 'dayjs';
import { Page } from 'layout/LayoutRoute';
import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from 'react-query';
import {
  getScheduledJobExecutions,
  getScheduledJobStatuses,
  runScheduledJob
} from 'services/ScheduledJob/scheduled-job-api';
import { ScheduledJobStatus } from 'services/ScheduledJob/scheduled-job-type';

const statusColor = (status?: string | null): 'success' | 'error' | 'warning' | 'default' => {
  if (status === 'SUCCESS') return 'success';
  if (status === 'FAILED') return 'error';
  if (status === 'RUNNING') return 'warning';
  return 'default';
};

const formatDateTime = (value?: string | null) => {
  if (!value) return '-';
  const date = dayjs(value);
  return date.isValid() ? date.format('DD/MM/YYYY HH:mm:ss') : value;
};

const formatDuration = (value?: number | null) => {
  if (value == null) return '-';

  const totalSeconds = value / 1000;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return minutes > 0
    ? `${minutes} นาที ${seconds.toFixed(2)} วินาที`
    : `${seconds.toFixed(2)} วินาที`;
};

const getJobLabel = (jobName: string) =>
((
  {
    RFQ_AUTO_ASSIGNMENT: 'RFQ Auto Assignment',
    RFQ_PENDING_ACCEPTANCE: 'RFQ Pending Acceptance',
    RFQ_PENDING_SUPPLIER_QUOTED: 'RFQ Pending Supplier Quoted',
    OPENAI_USAGE_SYNC: 'OpenAI Usage Sync'
  } as Record<string, string>
)[jobName] || jobName);

export default function ScheduledJobMonitoring(): JSX.Element {
  const queryClient = useQueryClient();
  const [selectedJob, setSelectedJob] = useState<string>('');
  const statusesQuery = useQuery('scheduled-job-statuses', getScheduledJobStatuses, {
    refetchInterval: 30000,
    refetchOnWindowFocus: false,
    onSuccess: (data) => {
      if (!selectedJob && data.length > 0) setSelectedJob(data[0].jobName);
    }
  });
  const statuses = statusesQuery.data || [];
  const activeJob = selectedJob || statuses[0]?.jobName || '';
  const executionsQuery = useQuery(
    ['scheduled-job-executions', activeJob],
    () => getScheduledJobExecutions(activeJob),
    { enabled: Boolean(activeJob), refetchInterval: 30000, refetchOnWindowFocus: false }
  );
  const runMutation = useMutation((jobName: string) => runScheduledJob(jobName), {
    onSuccess: () => {
      queryClient.invalidateQueries('scheduled-job-statuses');
      queryClient.invalidateQueries(['scheduled-job-executions', activeJob]);
    }
  });
  const selectedStatus = useMemo<ScheduledJobStatus | undefined>(
    () => statuses.find((item) => item.jobName === activeJob),
    [statuses, activeJob]
  );

  return (
    <Page>
      <PageTitle title="Scheduled Job Monitoring" />
      <Wrapper>
        <Stack spacing={2}>
          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={1}>
            <Box>
              <Typography variant="h6">สถานะการทำงานของระบบ</Typography>
              <Typography variant="body2" color="text.secondary">
                ตรวจสอบผลการทำงานของ Scheduled Job และสั่งรันซ้ำได้
              </Typography>
            </Box>
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={() => {
                statusesQuery.refetch();
                executionsQuery.refetch();
              }}>
              รีเฟรช
            </Button>
          </Stack>

          {statusesQuery.isError && (
            <Alert severity="error">ไม่สามารถโหลดสถานะ Scheduled Job ได้</Alert>
          )}
          {runMutation.isError && <Alert severity="error">ไม่สามารถสั่งรัน Job ได้</Alert>}

          {statusesQuery.isLoading ? (
            <Box display="flex" justifyContent="center" py={6}>
              <CircularProgress />
            </Box>
          ) : (
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Job</TableCell>
                    <TableCell>Schedule</TableCell>
                    <TableCell>เปิดใช้งาน</TableCell>
                    <TableCell>สถานะล่าสุด</TableCell>
                    <TableCell>เริ่มล่าสุด</TableCell>
                    <TableCell>จำนวน</TableCell>
                    <TableCell align="right">จัดการ</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {statuses.map((job) => (
                    <TableRow
                      hover
                      key={job.jobName}
                      selected={activeJob === job.jobName}
                      onClick={() => setSelectedJob(job.jobName)}
                      sx={{ cursor: 'pointer' }}>
                      <TableCell>{getJobLabel(job.jobName)}</TableCell>
                      <TableCell>{job.schedule || '-'}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={job.enabled ? 'เปิด' : 'ปิด'}
                          color={job.enabled ? 'success' : 'default'}
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={job.latestStatus || 'ยังไม่เคยรัน'}
                          color={statusColor(job.latestStatus)}
                        />
                      </TableCell>
                      <TableCell>{formatDateTime(job.latestStartedAt)}</TableCell>
                      <TableCell>{job.latestProcessedCount ?? '-'}</TableCell>
                      <TableCell align="right">
                        <Button
                          size="small"
                          startIcon={<PlayArrow />}
                          disabled={runMutation.isLoading}
                          onClick={(event) => {
                            event.stopPropagation();
                            runMutation.mutate(job.jobName);
                          }}>
                          Run
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}

          {selectedStatus?.latestErrorMessage && (
            <Alert severity="error">
              <strong>{getJobLabel(activeJob)}</strong>: {selectedStatus.latestErrorMessage}
            </Alert>
          )}

          <Typography variant="h6">ประวัติการทำงาน: {getJobLabel(activeJob)}</Typography>
          {executionsQuery.isLoading ? (
            <CircularProgress size={24} />
          ) : (
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>เริ่มทำงาน</TableCell>
                    <TableCell>สิ้นสุด</TableCell>
                    <TableCell>Trigger</TableCell>
                    <TableCell>สถานะ</TableCell>
                    <TableCell>จำนวน</TableCell>
                    <TableCell>ระยะเวลา</TableCell>
                    <TableCell>Error</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(executionsQuery.data?.records || []).map((execution) => (
                    <TableRow key={execution.id}>
                      <TableCell>{formatDateTime(execution.startedAt)}</TableCell>
                      <TableCell>{formatDateTime(execution.completedAt)}</TableCell>
                      <TableCell>{execution.triggerType}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={execution.status}
                          color={statusColor(execution.status)}
                        />
                      </TableCell>
                      <TableCell>{execution.processedCount ?? '-'}</TableCell>
                      <TableCell>{formatDuration(execution.durationMs)}</TableCell>
                      <TableCell sx={{ maxWidth: 320, whiteSpace: 'normal' }}>
                        {execution.errorMessage || '-'}
                      </TableCell>
                    </TableRow>
                  ))}
                  {!executionsQuery.data?.records?.length && (
                    <TableRow>
                      <TableCell colSpan={7} align="center">
                        ยังไม่มีประวัติการทำงาน
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Stack>
      </Wrapper>
    </Page>
  );
}
