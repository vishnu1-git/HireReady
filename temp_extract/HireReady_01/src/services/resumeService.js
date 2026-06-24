import { api } from './api';

export const resumeService = {
  uploadResume: async (file) => {
    const formData = new FormData();
    formData.append('resume', file);
    return api.upload('/resume/upload', formData);
  },

  getMyResumes: async () => {
    return api.get('/resume');
  },

  getResume: async (id) => {
    return api.get(`/resume/${id}`);
  },

  deleteResume: async (id) => {
    return api.delete(`/resume/${id}`);
  },
};
