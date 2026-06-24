import { api } from './api';

export const aptitudeService = {
  generateTest: async (category, difficulty, count = 20) => {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (difficulty) params.append('difficulty', difficulty);
    params.append('count', count);
    return api.get(`/aptitude/test?${params.toString()}`);
  },

  submitTest: async (testId, answers, category, difficulty, timeTakenSeconds) => {
    return api.post('/aptitude/submit', {
      testId,
      answers,
      category,
      difficulty,
      timeTakenSeconds,
    });
  },

  getMyResults: async (page = 1, limit = 10) => {
    return api.get(`/aptitude/results?page=${page}&limit=${limit}`);
  },

  getResult: async (id) => {
    return api.get(`/aptitude/results/${id}`);
  },

  getCategoryStats: async () => {
    return api.get('/aptitude/stats');
  },

  createQuestion: async (questionData) => {
    return api.post('/aptitude/questions', questionData);
  },

  deleteQuestion: async (id) => {
    return api.delete(`/aptitude/questions/${id}`);
  },

  getAllQuestions: async () => {
    return api.get('/aptitude/questions');
  },
};
