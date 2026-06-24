const router = require('express').Router();
const {
  getProblems,
  getProblemById,
  runCode,
  submitCode,
  getSubmissions,
  getLeaderboard
} = require('../controllers/codingController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect); // All coding practice routes require auth

router.get('/problems', getProblems);
router.get('/problems/:id', getProblemById);
router.post('/run', runCode);
router.post('/submit', submitCode);
router.get('/submissions', getSubmissions);
router.get('/leaderboard', getLeaderboard);

module.exports = router;

