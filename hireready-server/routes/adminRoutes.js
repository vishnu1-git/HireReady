const router = require('express').Router();
const {
  getDashboardStats, getUsers, updateUser, updateUserRole, deleteUser, getAuditLogs, getStudentActivity,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect); // All admin routes require auth

router.get('/stats', authorize('admin'), getDashboardStats);
router.get('/users', authorize('admin'), getUsers);
router.put('/users/:id', authorize('admin'), updateUser);
router.patch('/users/:id/role', authorize('admin'), updateUserRole);
router.delete('/users/:id', authorize('admin'), deleteUser);
router.get('/audit-logs', authorize('admin'), getAuditLogs);
router.get('/students/activity', authorize('admin', 'mentor'), getStudentActivity);

module.exports = router;
