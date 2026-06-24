import { api } from './api';

export const leaderboardService = {
  getLeaderboard: async (timeframe = 'all', limit = 50) => {
    return api.get(`/leaderboard?timeframe=${timeframe}&limit=${limit}`);
  },

  getMyRank: async () => {
    return api.get('/leaderboard/my-rank');
  },
};
