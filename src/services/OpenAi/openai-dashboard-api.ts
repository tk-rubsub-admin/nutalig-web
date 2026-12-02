import { api } from 'api/api';
import { OpenAiDashboardSummary, OpenAiUsageSyncRun } from './openai-dashboard-type';

interface GeneralResponse<T> {
  data: T;
}

export const getOpenAiDashboardSummary = async (
  startDate: string,
  endDate: string
): Promise<OpenAiDashboardSummary> => {
  const response = await api.get<GeneralResponse<OpenAiDashboardSummary>>(
    '/v1/openai/dashboard/summary',
    { params: { startDate, endDate } }
  );
  return response.data.data;
};

export const syncOpenAiUsage = async (
  startDate: string,
  endDate: string
): Promise<OpenAiUsageSyncRun> => {
  const response = await api.post<GeneralResponse<OpenAiUsageSyncRun>>('/v1/openai/usage/sync', {
    startDate,
    endDate
  });
  return response.data.data;
};
