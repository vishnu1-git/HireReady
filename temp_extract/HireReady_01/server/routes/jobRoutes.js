const router = require('express').Router();
const {
  getJobs, getJob, createJob, updateJob, deleteJob,
  applyToJob, getMyApplications, updateApplicationStatus,
} = require('../controllers/jobController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', protect, getJobs);
router.get('/my-applications', protect, getMyApplications);
router.get('/:id', protect, getJob);
router.post('/', protect, authorize('admin', 'mentor'), createJob);
router.put('/:id', protect, authorize('admin', 'mentor'), updateJob);
router.delete('/:id', protect, authorize('admin', 'mentor'), deleteJob);
router.post('/:id/apply', protect, applyToJob);
router.put('/applications/:id/status', protect, authorize('admin', 'mentor'), updateApplicationStatus);

module.exports = router;
