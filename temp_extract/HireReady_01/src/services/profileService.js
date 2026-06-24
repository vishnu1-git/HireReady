import { api } from './api';

export const profileService = {
  getMyProfile: async () => {
    return api.get('/profile');
  },

  updateMyProfile: async (profileData) => {
    return api.put('/profile', profileData);
  },

  getProfileByUserId: async (userId) => {
    return api.get(`/profile/${userId}`);
  },
};
