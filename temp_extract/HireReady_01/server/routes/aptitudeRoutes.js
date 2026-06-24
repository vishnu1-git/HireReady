const router = require('express').Router();
const {
  generateTest,
  submitTest,
  getMyResults,
  getResult,
  createQuestion,
  bulkCreateQuestions,
  getCategoryStats,
  deleteQuestion,
  getAllQuestions,
} = require('../controllers/aptitudeController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/test', protect, generateTest);
router.post('/submit', protect, submitTest);
router.get('/results', protect, getMyResults);
router.get('/results/:id', protect, getResult);
router.get('/stats', protect, getCategoryStats);

// Admin-only
router.get('/questions', protect, authorize('admin', 'mentor'), getAllQuestions);
router.post('/questions', protect, authorize('admin', 'mentor'), createQuestion);
router.post('/questions/bulk', protect, authorize('admin'), bulkCreateQuestions);
router.delete('/questions/:id', protect, authorize('admin', 'mentor'), deleteQuestion);

module.exports = router;
