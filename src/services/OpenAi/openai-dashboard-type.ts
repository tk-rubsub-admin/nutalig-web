export interface OpenAiDashboardSummary {
  projectId: string;
  startDate: string;
  endDate: string;
  inputTokens: number;
  outputTokens: number;
  cachedInputTokens: number;
  totalTokens: number;
  totalRequests: number;
  actualCost: number | string;
  estimatedCost: number | string;
  currency: string;
  lastSyncedAt?: string | null;
  syncStatus?: string | null;
}

export interface OpenAiUsageSyncRun {
  id?: number;
  projectId?: string;
  startDate?: string;
  endDate?: string;
  status?: string;
  completedAt?: string | null;
  errorMessage?: string | null;
}
