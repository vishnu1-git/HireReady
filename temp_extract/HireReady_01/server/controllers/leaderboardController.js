const AptitudeResult = require('../models/AptitudeResult');
const InterviewSession = require('../models/InterviewSession');
const DiscussionScore = require('../models/DiscussionScore');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/responseHelper');

// Weight configuration for composite score
const WEIGHTS = {
  aptitude: 0.30,
  interview: 0.40,
  gd: 0.15,
  consistency: 0.15,
};

// ─── Get Leaderboard ─────────────────────────────────────────────────────────
exports.getLeaderboard = asyncHandler(async (req, res) => {
  const { limit = 50, timeframe } = req.query;

  // Date filter
  let dateFilter = {};
  if (timeframe === 'week') {
    dateFilter = { createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } };
  } else if (timeframe === 'month') {
    dateFilter = { createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } };
  }

  // Get all students
  const students = await User.find({ role: 'student', isActive: true }).select('name email').lean();
  const studentIds = students.map((s) => s._id);

  // Aggregate aptitude scores
  const aptitudeScores = await AptitudeResult.aggregate([
    { $match: { user: { $in: studentIds }, ...dateFilter } },
    {
      $group: {
        _id: '$user',
        avgScore: { $avg: { $multiply: [{ $divide: ['$score', { $max: ['$maxScore', 1] }] }, 100] } },
        totalTests: { $sum: 1 },
        bestScore: { $max: { $multiply: [{ $divide: ['$score', { $max: ['$maxScore', 1] }] }, 100] } },
      },
    },
  ]);

  // Aggregate interview scores
  const interviewScores = await InterviewSession.aggregate([
    { $match: { user: { $in: studentIds }, status: 'completed', ...dateFilter } },
    {
      $group: {
        _id: '$user',
        avgScore: { $avg: { $multiply: ['$overallScore', 10] } },
        totalSessions: { $sum: 1 },
      },
    },
  ]);

  // Aggregate GD scores
  const gdScores = await DiscussionScore.aggregate([
    { $match: { user: { $in: studentIds }, ...dateFilter } },
    {
      $group: {
        _id: '$user',
        avgScore: { $avg: { $multiply: ['$scores.overall', 10] } },
        totalGDs: { $sum: 1 },
      },
    },
  ]);

  // Build maps
  const aptMap = {};
  aptitudeScores.forEach((a) => { aptMap[a._id.toString()] = a; });
  const intMap = {};
  interviewScores.forEach((i) => { intMap[i._id.toString()] = i; });
  const gdMap = {};
  gdScores.forEach((g) => { gdMap[g._id.toString()] = g; });

  // Calculate composite score
  const leaderboard = students.map((student) => {
    const sid = student._id.toString();
    const apt = aptMap[sid] || { avgScore: 0, totalTests: 0, bestScore: 0 };
    const int = intMap[sid] || { avgScore: 0, totalSessions: 0 };
    const gd = gdMap[sid] || { avgScore: 0, totalGDs: 0 };

    // Consistency: how many different activities
    const activities = [apt.totalTests > 0, int.totalSessions > 0, gd.totalGDs > 0].filter(Boolean).length;
    const consistencyScore = (activities / 3) * 100;

    const compositeScore = Math.round(
      WEIGHTS.aptitude * (apt.avgScore || 0) +
      WEIGHTS.interview * (int.avgScore || 0) +
      WEIGHTS.gd * (gd.avgScore || 0) +
      WEIGHTS.consistency * consistencyScore
    );

    return {
      user: { _id: student._id, name: student.name, email: student.email },
      compositeScore,
      breakdown: {
        aptitude: Math.round(apt.avgScore || 0),
        interview: Math.round(int.avgScore || 0),
        gd: Math.round(gd.avgScore || 0),
        consistency: Math.round(consistencyScore),
      },
      activity: {
        totalTests: apt.totalTests || 0,
        totalInterviews: int.totalSessions || 0,
        totalGDs: gd.totalGDs || 0,
      },
    };
  });

  // Sort descending and rank
  leaderboard.sort((a, b) => b.compositeScore - a.compositeScore);
  leaderboard.forEach((entry, i) => { entry.rank = i + 1; });

  return sendSuccess(res, {
    leaderboard: leaderboard.slice(0, Number(limit)),
    weights: WEIGHTS,
  });
});

// ─── Get My Rank ─────────────────────────────────────────────────────────────
exports.getMyRank = asyncHandler(async (req, res) => {
  // Simplified: get full leaderboard and find user's position
  const students = await User.find({ role: 'student', isActive: true }).select('_id').lean();
  const studentIds = students.map((s) => s._id);

  const aptitudeScores = await AptitudeResult.aggregate([
    { $match: { user: { $in: studentIds } } },
    { $group: { _id: '$user', avgScore: { $avg: { $multiply: [{ $divide: ['$score', { $max: ['$maxScore', 1] }] }, 100] } } } },
  ]);
  const interviewScores = await InterviewSession.aggregate([
    { $match: { user: { $in: studentIds }, status: 'completed' } },
    { $group: { _id: '$user', avgScore: { $avg: { $multiply: ['$overallScore', 10] } } } },
  ]);

  const aptMap = {};
  aptitudeScores.forEach((a) => { aptMap[a._id.toString()] = a.avgScore || 0; });
  const intMap = {};
  interviewScores.forEach((i) => { intMap[i._id.toString()] = i.avgScore || 0; });

  const scores = studentIds.map((id) => ({
    userId: id.toString(),
    score: Math.round(WEIGHTS.aptitude * (aptMap[id.toString()] || 0) + WEIGHTS.interview * (intMap[id.toString()] || 0)),
  }));

  scores.sort((a, b) => b.score - a.score);
  const myIndex = scores.findIndex((s) => s.userId === req.user._id.toString());

  return sendSuccess(res, {
    rank: myIndex + 1,
    totalParticipants: scores.length,
    score: myIndex >= 0 ? scores[myIndex].score : 0,
    percentile: myIndex >= 0 ? Math.round(((scores.length - myIndex) / scores.length) * 100) : 0,
  });
});
