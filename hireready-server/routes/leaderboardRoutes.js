const router = require('express').Router();
const { getLeaderboard, getMyRank } = require('../controllers/leaderboardController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getLeaderboard);
router.get('/my-rank', protect, getMyRank);

module.exports = router;
