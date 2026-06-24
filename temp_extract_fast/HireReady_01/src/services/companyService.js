import { api } from './api';

export const companyService = {
  getCompanies: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/companies${qs ? '?' + qs : ''}`);
  },
  getCompanyBySlug: (slug) => api.get(`/companies/${slug}`),
  getCompanyQuestions: (slug, params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/companies/${slug}/questions${qs ? '?' + qs : ''}`);
  },
};
