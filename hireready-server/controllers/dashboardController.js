/**
 * dashboardController.js — Real-time dashboard stats & trends from MongoDB
 */
const User = require('../models/User');
const InterviewSession = require('../models/InterviewSession');
const AptitudeResult = require('../models/AptitudeResult');
const CodingResult = require('../models/CodingResult');
const GroupDiscussion = require('../models/GroupDiscussion');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendError } = require('../utils/responseHelper');

// ─── GET /api/dashboard/stats ─────────────────────────────────────────────────
exports.getStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [user, interviews, aptitudeResults, codingResults, gdRooms] = await Promise.all([
    User.findById(userId).lean(),
    InterviewSession.find({ user: userId }).sort({ createdAt: -1 }).lean(),
    AptitudeResult.find({ user: userId }).sort({ createdAt: -1 }).lean(),
    CodingResult.find({ user: userId }).sort({ createdAt: -1 }).lean(),
    GroupDiscussion.find({ 'participants.user': userId, status: 'completed' }).sort({ createdAt: -1 }).lean(),
  ]);

  if (!user) return sendError(res, 'User not found.', 404);

  // Interview stats
  const totalInterviews = interviews.length;
  const completedInterviews = interviews.filter(s => s.status === 'completed').length;
  const avgInterviewScore = completedInterviews > 0
    ? Math.round(interviews
        .filter(s => s.status === 'completed' && s.overallScore)
        .reduce((sum, s) => sum + (s.overallScore * 10), 0) / Math.max(completedInterviews, 1))
    : 0;

  // Aptitude stats
  const totalAptitude = aptitudeResults.length;
  const avgAptitudeScore = totalAptitude > 0
    ? Math.round(aptitudeResults.reduce((sum, r) => sum + ((r.correct / Math.max(r.totalQuestions, 1)) * 100), 0) / totalAptitude)
    : 0;

  // Coding stats
  const totalCoding = codingResults.length;
  const solvedProblems = [...new Set(codingResults.filter(r => r.totalScore >= r.maxScore * 0.7).map(r => r.question?.toString()))].length;

  // GD stats
  const totalGD = gdRooms.length;

  // Readiness score (weighted composite)
  let readinessScore = 30; // base
  if (user.resumeUploaded) readinessScore += 15;
  if (completedInterviews > 0) readinessScore += Math.min(avgInterviewScore * 0.25, 25);
  if (totalAptitude > 0) readinessScore += Math.min(avgAptitudeScore * 0.15, 15);
  if (solvedProblems > 0) readinessScore += Math.min(solvedProblems * 2, 10);
  if (totalGD > 0) readinessScore += 5;
  readinessScore = Math.min(Math.round(readinessScore), 100);

  return sendSuccess(res, {
    user: {
      name: user.name,
      xp: user.xp || 0,
      level: user.level || 1,
      streak: user.streak || 0,
      badges: user.badges || [],
      hasCompletedOnboarding: user.hasCompletedOnboarding || false,
    },
    readinessScore,
    interviews: {
      total: totalInterviews,
      completed: completedInterviews,
      avgScore: avgInterviewScore,
      recent: interviews.slice(0, 5).map(s => ({
        _id: s._id,
        type: s.type,
        domain: s.domain,
        overallScore: (s.overallScore || 0) * 10,
        status: s.status,
        createdAt: s.createdAt,
      })),
    },
    aptitude: {
      total: totalAptitude,
      avgScore: avgAptitudeScore,
      recent: aptitudeResults.slice(0, 5).map(r => ({
        _id: r._id,
        category: r.category,
        correct: r.correct,
        total: r.totalQuestions,
        score: Math.round((r.correct / Math.max(r.totalQuestions, 1)) * 100),
        createdAt: r.createdAt,
      })),
    },
    coding: {
      total: totalCoding,
      solved: solvedProblems,
      recent: codingResults.slice(0, 5),
    },
    groupDiscussion: {
      total: totalGD,
    },
  });
});

// ─── GET /api/dashboard/trends ────────────────────────────────────────────────
exports.getTrends = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const days = parseInt(req.query.days) || 30;
  const since = new Date();
  since.setDate(since.getDate() - days);

  const [interviews, aptitudeResults, codingResults] = await Promise.all([
    InterviewSession.find({ user: userId, createdAt: { $gte: since }, status: 'completed' })
      .select('createdAt overallScore')
      .lean(),
    AptitudeResult.find({ user: userId, createdAt: { $gte: since } })
      .select('createdAt correct totalQuestions')
      .lean(),
    CodingResult.find({ user: userId, createdAt: { $gte: since } })
      .select('createdAt totalScore maxScore')
      .lean(),
  ]);

  // Build daily aggregated trends
  const trendMap = {};
  const addToMap = (date, field, value) => {
    const key = date.toISOString().split('T')[0];
    if (!trendMap[key]) trendMap[key] = { date: key, interview: null, aptitude: null, coding: null };
    if (!trendMap[key][field]) trendMap[key][field] = { total: 0, sum: 0 };
    trendMap[key][field].total += 1;
    trendMap[key][field].sum += value;
  };

  interviews.forEach(s => addToMap(new Date(s.createdAt), 'interview', (s.overallScore || 0) * 10));
  aptitudeResults.forEach(r => addToMap(new Date(r.createdAt), 'aptitude', Math.round((r.correct / Math.max(r.totalQuestions, 1)) * 100)));
  codingResults.forEach(r => addToMap(new Date(r.createdAt), 'coding', Math.round((r.totalScore / Math.max(r.maxScore, 1)) * 100)));

  const trends = Object.values(trendMap)
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .map(day => ({
      date: day.date,
      interviewScore: day.interview ? Math.round(day.interview.sum / day.interview.total) : null,
      aptitudeScore: day.aptitude ? Math.round(day.aptitude.sum / day.aptitude.total) : null,
      codingScore: day.coding ? Math.round(day.coding.sum / day.coding.total) : null,
    }));

  return sendSuccess(res, { trends, days });
});
