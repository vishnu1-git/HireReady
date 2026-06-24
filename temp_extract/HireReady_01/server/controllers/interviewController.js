const InterviewSession = require('../models/InterviewSession');
const InterviewQuestion = require('../models/InterviewQuestion');
const InterviewFeedback = require('../models/InterviewFeedback');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendError, sendPaginated } = require('../utils/responseHelper');
const evaluationService = require('../services/evaluationService');
const { generate } = require('../utils/geminiClient');
const { awardXP, updateStreak } = require('../utils/xpHelper');

// ─── Helper: AI evaluation stub (Gemini integration point) ──────────────────
// Delegated to evaluationService
const evaluateAnswer = evaluationService.evaluateAnswer;

// ─── Start Interview Session ─────────────────────────────────────────────────
exports.startSession = asyncHandler(async (req, res) => {
  const { role, category, difficulty, domain, questionCount = 10, type } = req.body;

  // Validation: ensure type is one of allowed enums
  const allowedTypes = ['technical', 'behavioral', 'situational', 'hr', 'domain'];
  if (type && !allowedTypes.includes(type)) {
    return sendError(res, `Invalid type '${type}'. Allowed: ${allowedTypes.join(', ')}`, 400);
  }

  const filter = { isActive: true };
  if (category) filter.category = category;
  if (difficulty) filter.difficulty = difficulty;
  if (domain) filter.domain = domain;

  const questions = await InterviewQuestion.aggregate([
    { $match: filter },
    { $sample: { size: Number(questionCount) } },
  ]);

  if (questions.length === 0) {
    return sendError(res, 'No interview questions available for selected criteria.', 404);
  }

  const session = await InterviewSession.create({
    user: req.user._id,
    type: type || category || 'technical',
    role: role || 'General',
    domain: domain || 'general',
    status: 'active',
    totalQuestions: questions.length,
    interviewItems: questions.map((q) => ({
      question: q.text,
      rawPrompt: '', // will be filled on answer
    })),
  });

    return sendSuccess(
      res,
      {
        sessionId: session._id,
        questions: questions.map((q) => ({ _id: q._id, text: q.text, category: q.category, difficulty: q.difficulty })),
      },
      'Interview session started.',
      201
    );
});

// ─── Submit Answer to a Question ─────────────────────────────────────────────
exports.submitAnswer = asyncHandler(async (req, res) => {
  const { sessionId, questionId, questionText, userAnswer, timeTakenSeconds } = req.body;

  if (!sessionId || !userAnswer) {
    return sendError(res, 'sessionId and userAnswer are required.', 400);
  }

  const session = await InterviewSession.findOne({ _id: sessionId, user: req.user._id });
  if (!session) return sendError(res, 'Session not found.', 404);
  if (session.status === 'completed') return sendError(res, 'Session already completed.', 400);

  // Get question text
  let qText = questionText;
  if (questionId && !qText) {
    const q = await InterviewQuestion.findById(questionId);
    qText = q?.text || 'Unknown question';
  }

  // Evaluate answer using delegated service
  const evaluation = await evaluateAnswer(qText, userAnswer);

  // Compute weighted score (Technical Accuracy 50%, Communication 20%, Problem Solving 20%, Confidence 10%)
  const weightedScore = Math.round(
    evaluation.scores.relevance * 0.5 +
    evaluation.scores.communication * 0.2 +
    evaluation.scores.depth * 0.2 +
    evaluation.scores.clarity * 0.1
  );

  // Store interview item in session
  session.interviewItems.push({
    question: qText,
    answer: userAnswer,
    feedback: evaluation.aiRemark,
    score: weightedScore,
    rawPrompt: `Question: ${qText}\nAnswer: ${userAnswer}`,
    rawResponse: JSON.stringify(evaluation),
  });

  // Update answered count and possibly complete session
  session.answeredQuestions = (session.answeredQuestions || 0) + 1;
  if (session.answeredQuestions >= session.totalQuestions) {
    session.status = 'completed';
    session.completedAt = new Date();
    // Aggregate overall score from items (average)
    const total = session.interviewItems.reduce((sum, it) => sum + it.score, 0);
    session.overallScore = Math.round((total / session.interviewItems.length) * 10) / 10;
  }
  await session.save();

  // Persist feedback as separate document for history (optional)
  const feedbackDoc = await InterviewFeedback.create({
    session: sessionId,
    question: questionId || undefined,
    questionText: qText,
    userAnswer,
    scores: evaluation.scores,
    aiRemark: evaluation.aiRemark,
    suggestions: evaluation.suggestions,
    timeTakenSeconds: timeTakenSeconds || 0,
  });

  return sendSuccess(res, { feedback: feedbackDoc, weightedScore }, 'Answer evaluated.');
});

// ─── Complete Session (get summary) ──────────────────────────────────────────
exports.completeSession = asyncHandler(async (req, res) => {
  const session = await InterviewSession.findOne({ _id: req.params.id, user: req.user._id });
  if (!session) return sendError(res, 'Session not found.', 404);

  session.status = 'completed';
  session.completedAt = new Date();
  await session.save();

  const feedbacks = await InterviewFeedback.find({ session: session._id });

  // Compute overall weighted score from interviewItems if present
  let overallScore = session.overallScore;
  if (!overallScore && session.interviewItems && session.interviewItems.length) {
    const sum = session.interviewItems.reduce((a, it) => a + (it.score || 0), 0);
    overallScore = Math.round((sum / session.interviewItems.length) * 10) / 10;
    session.overallScore = overallScore;
    await session.save();
  }

  // Award XP for completing the interview
  await awardXP(req.user._id, 20, 'Completed interview session');
  await updateStreak(req.user._id);

  return sendSuccess(res, {
    session,
    feedbacks,
    overallScore,
    totalAnswered: feedbacks.length,
  });
});

// ─── Get My Sessions ─────────────────────────────────────────────────────────
exports.getMySessions = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const [sessions, total] = await Promise.all([
    InterviewSession.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    InterviewSession.countDocuments({ user: req.user._id }),
  ]);

  return sendPaginated(res, sessions, total, page, limit);
});

// ─── Get Session Detail ──────────────────────────────────────────────────────
exports.getSession = asyncHandler(async (req, res) => {
  const session = await InterviewSession.findOne({ _id: req.params.id, user: req.user._id });
  if (!session) return sendError(res, 'Session not found.', 404);

  const feedbacks = await InterviewFeedback.find({ session: session._id });
  return sendSuccess(res, { session, feedbacks });
});

// ─── Admin: Create Interview Question ────────────────────────────────────────
exports.createQuestion = asyncHandler(async (req, res) => {
  const question = await InterviewQuestion.create({ ...req.body, createdBy: req.user._id });
  return sendSuccess(res, { question }, 'Interview question created.', 201);
});

// ─── Admin: Bulk Seed Interview Questions ────────────────────────────────────
exports.bulkCreateQuestions = asyncHandler(async (req, res) => {
  const { questions } = req.body;
  if (!questions || !Array.isArray(questions) || questions.length === 0) {
    return sendError(res, 'Provide a non-empty questions array.', 400);
  }
  const enriched = questions.map((q) => ({ ...q, createdBy: req.user._id }));
  const created = await InterviewQuestion.insertMany(enriched, { ordered: false });
  return sendSuccess(res, { count: created.length }, `${created.length} questions seeded.`, 201);
});

// ─── Submit Session for Mentor Review ────────────────────────────────────────
exports.submitSessionForReview = asyncHandler(async (req, res) => {
  const session = await InterviewSession.findOne({ _id: req.params.id, user: req.user._id });
  if (!session) return sendError(res, 'Session not found.', 404);

  session.isSubmittedForReview = true;
  session.reviewStatus = 'Pending';
  await session.save();

  return sendSuccess(res, { session }, 'Interview session submitted to mentor queue.');
});

// ─── Get Mentor Review Queue (completed & submitted) ───────────────────────
exports.getReviewQueue = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const [sessions, total] = await Promise.all([
    InterviewSession.find({ isSubmittedForReview: true })
      .populate('user', 'name email')
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    InterviewSession.countDocuments({ isSubmittedForReview: true }),
  ]);

  return sendPaginated(res, sessions, total, page, limit);
});

// ─── Grade Session (mentor / admin) ──────────────────────────────────────────
exports.gradeSession = asyncHandler(async (req, res) => {
  const { rating, feedback, badgeAwarded } = req.body;

  const session = await InterviewSession.findById(req.params.id);
  if (!session) return sendError(res, 'Session not found.', 404);

  session.mentorRating = Number(rating);
  session.mentorFeedback = feedback;
  if (badgeAwarded) session.badgeAwarded = badgeAwarded;
  session.reviewStatus = 'Graded';
  await session.save();

  return sendSuccess(res, { session }, 'Session graded successfully.');
});

