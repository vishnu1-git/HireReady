import { api } from './api';

export const dashboardService = {
  getStats: () => api.get('/dashboard/stats'),
  getTrends: (days = 30) => api.get(`/dashboard/trends?days=${days}`),
};
