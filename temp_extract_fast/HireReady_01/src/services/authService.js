import { api } from './api';

export const authService = {
  register: async (name, email, password, role) => {
    const res = await api.post('/auth/register', { name, email, password, role });
    if (res.success && res.data.accessToken) {
      localStorage.setItem('accessToken', res.data.accessToken);
    }
    return res;
  },

  login: async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    if (res.success && res.data.accessToken) {
      localStorage.setItem('accessToken', res.data.accessToken);
    }
    return res;
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch (e) {
      console.error('Logout error on backend:', e);
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('user');
    }
  },

  getMe: async () => {
    return api.get('/auth/me');
  },

  forgotPassword: async (email) => {
    return api.post('/auth/forgot-password', { email });
  },

  resetPassword: async (token, password) => {
    return api.post(`/auth/reset-password/${token}`, { password });
  },

  verifyEmail: async (token) => {
    return api.get(`/auth/verify-email/${token}`);
  },
};
