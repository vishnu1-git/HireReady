import { api } from './api';

export const gdService = {
  createRoom: async (roomData) => {
    return api.post('/gd', roomData);
  },

  getRooms: async (status = 'scheduled', page = 1, limit = 10) => {
    return api.get(`/gd?status=${status}&page=${page}&limit=${limit}`);
  },

  getRoom: async (id) => {
    return api.get(`/gd/${id}`);
  },

  joinRoom: async (id) => {
    return api.post(`/gd/${id}/join`, {});
  },

  sendMessage: async (id, content) => {
    return api.post(`/gd/${id}/message`, { content });
  },

  endDiscussion: async (id) => {
    return api.put(`/gd/${id}/end`, {});
  },
};
