export interface ScheduledJobStatus {
  jobName: string;
  jobGroup?: string;
  schedule?: string;
  enabled?: boolean;
  latestStatus?: string | null;
  latestStartedAt?: string | null;
  latestCompletedAt?: string | null;
  latestDurationMs?: number | null;
  latestProcessedCount?: number | null;
  latestSuccessCount?: number | null;
  latestFailedCount?: number | null;
  latestErrorMessage?: string | null;
}

export interface ScheduledJobExecution {
  id: number;
  jobName: string;
  jobGroup?: string;
  status: string;
  triggerType: string;
  startedAt: string;
  completedAt?: string | null;
  durationMs?: number | null;
  processedCount?: number | null;
  successCount?: number | null;
  failedCount?: number | null;
  errorMessage?: string | null;
}

export interface ScheduledJobExecutionPage {
  records: ScheduledJobExecution[];
  pagination: {
    page: number;
    size: number;
    totalPage: number;
    totalRecords: number;
  };
}
