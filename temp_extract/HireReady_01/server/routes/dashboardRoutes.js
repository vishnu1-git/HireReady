const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const { getStats, getTrends } = require('../controllers/dashboardController');

router.use(protect);
router.get('/stats', getStats);
router.get('/trends', getTrends);

module.exports = router;
