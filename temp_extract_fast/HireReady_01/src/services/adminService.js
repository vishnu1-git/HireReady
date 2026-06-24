import { api } from './api';

export const adminService = {
  getDashboardStats: async () => {
    return api.get('/admin/stats');
  },

  getUsers: async (filters = {}) => {
    const params = new URLSearchParams();
    Object.keys(filters).forEach((key) => {
      if (filters[key] !== undefined) params.append(key, filters[key]);
    });
    return api.get(`/admin/users?${params.toString()}`);
  },

  updateUser: async (id, userData) => {
    return api.put(`/admin/users/${id}`, userData);
  },

  deleteUser: async (id) => {
    return api.delete(`/admin/users/${id}`);
  },

  getAuditLogs: async (filters = {}) => {
    const params = new URLSearchParams();
    Object.keys(filters).forEach((key) => {
      if (filters[key]) params.append(key, filters[key]);
    });
    return api.get(`/admin/audit-logs?${params.toString()}`);
  },

  getStudentActivity: async () => {
    return api.get('/admin/students/activity');
  },
};
