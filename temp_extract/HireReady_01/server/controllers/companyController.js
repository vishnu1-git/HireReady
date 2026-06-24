const Company = require('../models/Company');
const CompanyQuestion = require('../models/CompanyQuestion');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendError } = require('../utils/responseHelper');

// ─── GET /api/companies ───────────────────────────────────────────────────────
exports.getCompanies = asyncHandler(async (req, res) => {
  const { industry, difficulty, search } = req.query;
  const filter = { isActive: true };
  if (industry) filter.industry = industry;
  if (difficulty) filter.difficulty = difficulty;
  if (search) filter.name = { $regex: search, $options: 'i' };

  const companies = await Company.find(filter)
    .select('name slug logo description industry difficulty rating tags hiringProcess roles')
    .sort({ name: 1 })
    .lean();

  return sendSuccess(res, companies, 'Companies retrieved.');
});

// ─── GET /api/companies/:slug ─────────────────────────────────────────────────
exports.getCompanyBySlug = asyncHandler(async (req, res) => {
  const company = await Company.findOne({ slug: req.params.slug, isActive: true });
  if (!company) return sendError(res, 'Company not found.', 404);

  const questions = await CompanyQuestion.find({ company: company._id, isActive: true })
    .sort({ difficulty: 1, round: 1 })
    .lean();

  return sendSuccess(res, { company, questions }, 'Company details retrieved.');
});

// ─── GET /api/companies/:slug/questions ───────────────────────────────────────
exports.getCompanyQuestions = asyncHandler(async (req, res) => {
  const company = await Company.findOne({ slug: req.params.slug });
  if (!company) return sendError(res, 'Company not found.', 404);

  const { round, difficulty, type } = req.query;
  const filter = { company: company._id, isActive: true };
  if (round) filter.round = round;
  if (difficulty) filter.difficulty = difficulty;
  if (type) filter.type = type;

  const questions = await CompanyQuestion.find(filter).sort({ round: 1 }).lean();
  return sendSuccess(res, questions, 'Company questions retrieved.');
});
