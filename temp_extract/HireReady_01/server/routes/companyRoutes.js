const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const { getCompanies, getCompanyBySlug, getCompanyQuestions } = require('../controllers/companyController');

router.use(protect);
router.get('/', getCompanies);
router.get('/:slug', getCompanyBySlug);
router.get('/:slug/questions', getCompanyQuestions);

module.exports = router;
