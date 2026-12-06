import { api } from 'api/api';
import { CustomerFeedbackDashboard, CustomerFeedbackSurvey } from './customer-feedback-type';

interface GeneralResponse<T> {
  data: T;
}

export const getPublicCustomerFeedback = async (token: string): Promise<CustomerFeedbackSurvey> => {
  const response = await api.get<GeneralResponse<CustomerFeedbackSurvey>>(`/v1/public/customer-feedback/${token}`);
  return response.data.data;
};

export const submitCustomerFeedback = async (
  token: string,
  payload: { rating: number; comment?: string }
): Promise<CustomerFeedbackSurvey> => {
  const response = await api.post<GeneralResponse<CustomerFeedbackSurvey>>(
    `/v1/public/customer-feedback/${token}/response`,
    payload
  );
  return response.data.data;
};

export const getCustomerFeedbackDashboard = async (
  startDate: string,
  endDate: string
): Promise<CustomerFeedbackDashboard> => {
  const response = await api.get<GeneralResponse<CustomerFeedbackDashboard>>('/v1/customer-feedback/dashboard', {
    params: { startDate, endDate }
  });
  return response.data.data;
};

export const getCustomerFeedbackList = async (
  startDate: string,
  endDate: string
): Promise<CustomerFeedbackSurvey[]> => {
  const response = await api.get<GeneralResponse<CustomerFeedbackSurvey[]>>('/v1/customer-feedback', {
    params: { startDate, endDate }
  });
  return response.data.data;
};
