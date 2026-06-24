import { api } from './api';

export const notificationService = {
  getMyNotifications: async () => {
    return api.get('/notifications');
  },

  markAsRead: async (id) => {
    return api.put(`/notifications/${id}/read`, {});
  },

  markAllAsRead: async () => {
    return api.put('/notifications/read-all', {});
  },

  deleteNotification: async (id) => {
    return api.delete(`/notifications/${id}`);
  },
};
