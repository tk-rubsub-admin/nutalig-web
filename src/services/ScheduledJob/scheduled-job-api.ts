import { api } from 'api/api';
import {
  ScheduledJobExecution,
  ScheduledJobExecutionPage,
  ScheduledJobStatus
} from './scheduled-job-type';

interface GeneralResponse<T> {
  data: T;
}

export const getScheduledJobStatuses = async (): Promise<ScheduledJobStatus[]> => {
  const response = await api.get<GeneralResponse<ScheduledJobStatus[]>>('/v1/admin/scheduled-jobs');
  return response.data.data;
};

export const getScheduledJobExecutions = async (
  jobName: string,
  page = 1,
  pageSize = 20
): Promise<ScheduledJobExecutionPage> => {
  const response = await api.get<GeneralResponse<ScheduledJobExecutionPage>>(
    `/v1/admin/scheduled-jobs/${encodeURIComponent(jobName)}/executions`,
    { params: { page, pageSize } }
  );
  return response.data.data;
};

export const runScheduledJob = async (jobName: string): Promise<ScheduledJobExecution> => {
  const response = await api.post<GeneralResponse<ScheduledJobExecution>>(
    `/v1/admin/scheduled-jobs/${encodeURIComponent(jobName)}/run`
  );
  return response.data.data;
};
