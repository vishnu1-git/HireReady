const router = require('express').Router();
const {
  startSession,
  submitAnswer,
  completeSession,
  getMySessions,
  getSession,
  createQuestion,
  bulkCreateQuestions,
  submitSessionForReview,
  getReviewQueue,
  gradeSession,
} = require('../controllers/interviewController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { aiLimiter } = require('../middleware/rateLimiter');

router.post('/session', protect, aiLimiter, startSession);
router.post('/answer', protect, aiLimiter, submitAnswer);
router.put('/session/:id/complete', protect, completeSession);
router.get('/sessions', protect, getMySessions);
router.get('/session/:id', protect, getSession);

// Mentor/Admin review flows
router.put('/session/:id/submit-review', protect, submitSessionForReview);
router.get('/review-queue', protect, authorize('admin', 'mentor'), getReviewQueue);
router.put('/session/:id/grade', protect, authorize('admin', 'mentor'), gradeSession);

// Admin / Mentor question endpoints
router.post('/questions', protect, authorize('admin', 'mentor'), createQuestion);
router.post('/questions/bulk', protect, authorize('admin'), bulkCreateQuestions);

module.exports = router;
