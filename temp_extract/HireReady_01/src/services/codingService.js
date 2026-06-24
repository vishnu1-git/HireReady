import { api } from './api';

export const codingService = {
  getProblems: async (difficulty, tag) => {
    const params = new URLSearchParams();
    if (difficulty) params.append('difficulty', difficulty);
    if (tag) params.append('tag', tag);
    return api.get(`/coding/problems?${params.toString()}`);
  },

  getProblemById: async (id) => {
    return api.get(`/coding/problems/${id}`);
  },

  runCode: async (language, code, stdin) => {
    return api.post('/coding/run', { language, code, stdin });
  },

  submitCode: async (questionId, language, code, timeTakenSeconds) => {
    return api.post('/coding/submit', { questionId, language, code, timeTakenSeconds });
  },

  getSubmissions: async () => {
    return api.get('/coding/submissions');
  }
};
