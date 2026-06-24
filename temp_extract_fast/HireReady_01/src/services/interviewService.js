import { api } from './api';

export const interviewService = {
  startSession: async (category, difficulty, domain, questionCount = 5) => {
    return api.post('/interview/session', {
      category,
      difficulty,
      domain,
      questionCount,
    });
  },

  submitAnswer: async (sessionId, questionId, questionText, userAnswer, timeTakenSeconds = 0) => {
    return api.post('/interview/answer', {
      sessionId,
      questionId,
      questionText,
      userAnswer,
      timeTakenSeconds,
    });
  },

  completeSession: async (sessionId) => {
    return api.put(`/interview/session/${sessionId}/complete`);
  },

  getMySessions: async (page = 1, limit = 10) => {
    return api.get(`/interview/sessions?page=${page}&limit=${limit}`);
  },

  getSession: async (sessionId) => {
    return api.get(`/interview/session/${sessionId}`);
  },

  submitSessionForReview: async (sessionId) => {
    return api.put(`/interview/session/${sessionId}/submit-review`);
  },

  getReviewQueue: async (page = 1, limit = 20) => {
    return api.get(`/interview/review-queue?page=${page}&limit=${limit}`);
  },

  gradeSession: async (sessionId, rating, feedback, badgeAwarded = '') => {
    return api.put(`/interview/session/${sessionId}/grade`, {
      rating,
      feedback,
      badgeAwarded,
    });
  },
};
