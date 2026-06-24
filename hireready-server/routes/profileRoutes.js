const router = require('express').Router();
const { getMyProfile, updateMyProfile, getProfileByUserId } = require('../controllers/profileController');
const { protect } = require('../middleware/authMiddleware');

router.get('/me', protect, getMyProfile);
router.get('/', protect, getMyProfile);
router.put('/me', protect, updateMyProfile);
router.put('/', protect, updateMyProfile);
router.get('/user/:userId', protect, getProfileByUserId);

module.exports = router;
