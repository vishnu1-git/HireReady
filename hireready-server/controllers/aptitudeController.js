const AptitudeQuestion = require('../models/AptitudeQuestion');
const AptitudeResult = require('../models/AptitudeResult');
const { v4: uuidv4 } = require('uuid');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendError, sendPaginated } = require('../utils/responseHelper');
const { awardXP, updateStreak } = require('../utils/xpHelper');

// ─── Get Questions (generate a test) ─────────────────────────────────────────
exports.generateTest = asyncHandler(async (req, res) => {
  const { category, difficulty, count = 20 } = req.query;

  const filter = { isActive: true };
  if (category && category !== 'mixed') filter.category = category;
  if (difficulty && difficulty !== 'mixed') filter.difficulty = difficulty;

  const questions = await AptitudeQuestion.aggregate([
    { $match: filter },
    { $sample: { size: Number(count) } },
    {
      $project: {
        correctOption: 0,
        explanation: 0,
      },
    },
  ]);

  if (questions.length === 0) {
    return sendError(res, 'No questions available for the selected criteria.', 404);
  }

  const testId = uuidv4();

  return sendSuccess(res, {
    testId,
    questions,
    totalQuestions: questions.length,
    category: category || 'mixed',
    difficulty: difficulty || 'mixed',
  });
});

// ─── Submit Test ─────────────────────────────────────────────────────────────
exports.submitTest = asyncHandler(async (req, res) => {
  const { testId, answers, category, difficulty, timeTakenSeconds } = req.body;

  if (!testId || !answers || !Array.isArray(answers)) {
    return sendError(res, 'testId and answers array are required.', 400);
  }

  const questionIds = answers.map((a) => a.questionId);
  const questions = await AptitudeQuestion.find({ _id: { $in: questionIds } });

  const questionMap = {};
  questions.forEach((q) => {
    questionMap[q._id.toString()] = q;
  });

  let correct = 0;
  let wrong = 0;
  let skipped = 0;
  let score = 0;
  let maxScore = 0;

  const evaluatedAnswers = answers.map((a) => {
    const q = questionMap[a.questionId];
    if (!q) return { question: a.questionId, selectedOption: a.selectedOption, isCorrect: false };

    maxScore += q.marks;

    if (!a.selectedOption) {
      skipped++;
      return { question: q._id, selectedOption: null, isCorrect: false, timeTakenSeconds: a.timeTakenSeconds || 0 };
    }

    const isCorrect = a.selectedOption === q.correctOption;
    if (isCorrect) {
      correct++;
      score += q.marks;
    } else {
      wrong++;
      score -= q.negativeMarks;
    }

    return {
      question: q._id,
      selectedOption: a.selectedOption,
      isCorrect,
      timeTakenSeconds: a.timeTakenSeconds || 0,
    };
  });

  score = Math.max(score, 0);

  const result = await AptitudeResult.create({
    user: req.user._id,
    testId,
    category: category || 'mixed',
    difficulty: difficulty || 'mixed',
    totalQuestions: answers.length,
    attempted: correct + wrong,
    correct,
    wrong,
    skipped,
    score,
    maxScore: maxScore || answers.length,
    timeTakenSeconds: timeTakenSeconds || 0,
    answers: evaluatedAnswers,
  });

  // Award 5 XP per correct answer
  if (correct > 0) {
    await awardXP(req.user._id, correct * 5, `Aptitude test: ${correct} correct answers`);
    await updateStreak(req.user._id);
  }

  return sendSuccess(res, { result }, 'Test submitted and evaluated.', 201);
});

// ─── Get My Results ──────────────────────────────────────────────────────────
exports.getMyResults = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const [results, total] = await Promise.all([
    AptitudeResult.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    AptitudeResult.countDocuments({ user: req.user._id }),
  ]);

  return sendPaginated(res, results, total, page, limit);
});

// ─── Get Single Result (with explanations) ──────────────────────────────────
exports.getResult = asyncHandler(async (req, res) => {
  const result = await AptitudeResult.findOne({
    _id: req.params.id,
    user: req.user._id,
  }).populate('answers.question');

  if (!result) return sendError(res, 'Result not found.', 404);
  return sendSuccess(res, { result });
});

// ─── Admin: Seed / Create Question ──────────────────────────────────────────
exports.createQuestion = asyncHandler(async (req, res) => {
  const question = await AptitudeQuestion.create({
    ...req.body,
    createdBy: req.user._id,
  });
  return sendSuccess(res, { question }, 'Question created.', 201);
});

// ─── Admin: Bulk Seed ────────────────────────────────────────────────────────
exports.bulkCreateQuestions = asyncHandler(async (req, res) => {
  const { questions } = req.body;
  if (!questions || !Array.isArray(questions) || questions.length === 0) {
    return sendError(res, 'Provide a non-empty questions array.', 400);
  }

  const enriched = questions.map((q) => ({ ...q, createdBy: req.user._id }));
  const created = await AptitudeQuestion.insertMany(enriched, { ordered: false });

  return sendSuccess(res, { count: created.length }, `${created.length} questions seeded.`, 201);
});

// ─── Get Question Categories Stats ──────────────────────────────────────────
exports.getCategoryStats = asyncHandler(async (req, res) => {
  const stats = await AptitudeQuestion.aggregate([
    { $match: { isActive: true } },
    {
      $group: {
        _id: { category: '$category', difficulty: '$difficulty' },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.category': 1, '_id.difficulty': 1 } },
  ]);

  return sendSuccess(res, { stats });
});

// ─── Admin: Delete Question ──────────────────────────────────────────────────
exports.deleteQuestion = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const question = await AptitudeQuestion.findById(id);
  if (!question) return sendError(res, 'Question not found.', 404);

  question.isDeleted = true;
  question.isActive = false;
  await question.save({ validateBeforeSave: false });

  return sendSuccess(res, null, 'Question deleted successfully.');
});

// ─── Admin: Get All Questions ────────────────────────────────────────────────
exports.getAllQuestions = asyncHandler(async (req, res) => {
  const filter = { isDeleted: { $ne: true } };
  const questions = await AptitudeQuestion.find(filter)
    .sort({ createdAt: -1 })
    .lean();
  
  const mapped = questions.map(q => ({
    id: q._id,
    category: q.category.charAt(0).toUpperCase() + q.category.slice(1),
    question: q.text,
    options: q.options ? q.options.map(opt => opt.text) : [],
    correctIndex: ['A', 'B', 'C', 'D'].indexOf(q.correctOption),
    explanation: q.explanation || 'No explanation.'
  }));

  return sendSuccess(res, mapped);
});
