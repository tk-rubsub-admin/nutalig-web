export type CustomerFeedbackSurveyStatus =
  | 'CREATED'
  | 'SENT'
  | 'OPENED'
  | 'RESPONDED'
  | 'EXPIRED'
  | 'CANCELLED';

export interface CustomerFeedbackSurvey {
  id?: number;
  salesOrderNo: string;
  customerId?: string | null;
  customerName?: string | null;
  status: CustomerFeedbackSurveyStatus;
  channel?: 'EMAIL' | 'LINE' | null;
  recipientSnapshot?: string | null;
  expiresAt?: string | null;
  respondedAt?: string | null;
  rating?: number | null;
  comment?: string | null;
}

export interface CustomerFeedbackDashboard {
  startDate: string;
  endDate: string;
  totalSurveys: number;
  respondedSurveys: number;
  pendingSurveys: number;
  expiredSurveys: number;
  averageRating: number | string;
  responseRate: number | string;
}
