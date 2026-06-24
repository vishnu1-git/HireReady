import { api } from './api';

export const jobService = {
  getJobs: async (filters = {}) => {
    const params = new URLSearchParams();
    Object.keys(filters).forEach((key) => {
      if (filters[key]) params.append(key, filters[key]);
    });
    return api.get(`/jobs?${params.toString()}`);
  },

  getJob: async (id) => {
    return api.get(`/jobs/${id}`);
  },

  createJob: async (jobData) => {
    return api.post('/jobs', jobData);
  },

  updateJob: async (id, jobData) => {
    return api.put(`/jobs/${id}`, jobData);
  },

  deleteJob: async (id) => {
    return api.delete(`/jobs/${id}`);
  },

  applyToJob: async (id, resumeId, coverLetter = '') => {
    return api.post(`/jobs/${id}/apply`, { resumeId, coverLetter });
  },

  getMyApplications: async () => {
    return api.get('/jobs/my-applications');
  },

  updateApplicationStatus: async (applicationId, status, note = '') => {
    return api.put(`/jobs/applications/${applicationId}/status`, { status, note });
  },
};
