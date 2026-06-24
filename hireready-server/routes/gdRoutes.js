const router = require('express').Router();
const {
  createRoom, getRooms, joinRoom, sendMessage, endDiscussion, getRoom,
} = require('../controllers/gdController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', protect, getRooms);
router.get('/:id', protect, getRoom);
router.post('/', protect, createRoom);
router.post('/:id/join', protect, joinRoom);
router.post('/:id/message', protect, sendMessage);
router.put('/:id/end', protect, endDiscussion);

module.exports = router;
