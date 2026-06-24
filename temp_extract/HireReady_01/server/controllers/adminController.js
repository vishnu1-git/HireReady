const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const AptitudeQuestion = require('../models/AptitudeQuestion');
const InterviewQuestion = require('../models/InterviewQuestion');
const InterviewSession = require('../models/InterviewSession');
const AptitudeResult = require('../models/AptitudeResult');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Resume = require('../models/Resume');
const GroupDiscussion = require('../models/GroupDiscussion');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendError, sendPaginated } = require('../utils/responseHelper');

// ─── Dashboard Stats ─────────────────────────────────────────────────────────
exports.getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    totalStudents,
    totalMentors,
    totalJobs,
    totalApplications,
    totalInterviews,
    totalAptitudeTests,
    totalResumes,
    totalAptitudeQuestions,
    totalInterviewQuestions,
    totalGdRooms,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'mentor' }),
    Job.countDocuments(),
    Application.countDocuments(),
    InterviewSession.countDocuments(),
    AptitudeResult.countDocuments(),
    Resume.countDocuments(),
    AptitudeQuestion.countDocuments(),
    InterviewQuestion.countDocuments(),
    GroupDiscussion.countDocuments(),
  ]);

  // Recent registrations (last 7 days)
  const recentUsers = await User.countDocuments({
    createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
  });

  return sendSuccess(res, {
    totalUsers,
    totalStudents,
    totalMentors,
    totalJobs,
    totalApplications,
    totalInterviews,
    totalAptitudeTests,
    totalResumes,
    totalAptitudeQuestions,
    totalInterviewQuestions,
    totalGdRooms,
    recentRegistrations: recentUsers,
  });
});

// ─── List Users ──────────────────────────────────────────────────────────────
exports.getUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, role, search, isActive } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (isActive !== undefined) filter.isActive = isActive === 'true';
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [users, total] = await Promise.all([
    User.find(filter).select('-password -refreshToken').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)).lean(),
    User.countDocuments(filter),
  ]);

  return sendPaginated(res, users, total, page, limit);
});

// ─── Update User Role / Status ──────────────────────────────────────────────
exports.updateUser = asyncHandler(async (req, res) => {
  const { role, isActive } = req.body;
  const user = await User.findById(req.params.id);
  if (!user) return sendError(res, 'User not found.', 404);

  if (role) user.role = role;
  if (isActive !== undefined) user.isActive = isActive;
  await user.save({ validateBeforeSave: false });

  // Audit log
  await AuditLog.create({
    actor: req.user._id,
    actorEmail: req.user.email,
    action: 'user_update',
    resource: 'User',
    resourceId: user._id,
    details: { role, isActive },
    ipAddress: req.ip,
    userAgent: req.headers['user-agent'],
  });

  return sendSuccess(res, { user: { _id: user._id, name: user.name, email: user.email, role: user.role, isActive: user.isActive } }, 'User updated.');
});

// ─── Update User Role ────────────────────────────────────────────────────────
exports.updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!role || !['student', 'mentor', 'admin'].includes(role)) {
    return sendError(res, 'Invalid or missing role parameter.', 400);
  }

  const user = await User.findById(req.params.id);
  if (!user) return sendError(res, 'User not found.', 404);

  const oldRole = user.role;
  user.role = role;
  await user.save({ validateBeforeSave: false });

  // Audit log
  await AuditLog.create({
    actor: req.user._id,
    actorEmail: req.user.email,
    action: 'user_role_update',
    resource: 'User',
    resourceId: user._id,
    details: { oldRole, newRole: role },
    ipAddress: req.ip,
    userAgent: req.headers['user-agent'],
  });

  return sendSuccess(res, { user: { _id: user._id, name: user.name, email: user.email, role: user.role } }, 'User role updated.');
});

// ─── Delete User ─────────────────────────────────────────────────────────────
exports.deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return sendError(res, 'User not found.', 404);

  // Soft-delete: deactivate instead of hard delete
  user.isActive = false;
  await user.save({ validateBeforeSave: false });

  await AuditLog.create({
    actor: req.user._id,
    actorEmail: req.user.email,
    action: 'user_deactivate',
    resource: 'User',
    resourceId: user._id,
    ipAddress: req.ip,
    severity: 'warning',
  });

  return sendSuccess(res, null, 'User deactivated.');
});

// ─── Audit Logs ──────────────────────────────────────────────────────────────
exports.getAuditLogs = asyncHandler(async (req, res) => {
  const { page = 1, limit = 30, severity, action } = req.query;
  const filter = {};
  if (severity) filter.severity = severity;
  if (action) filter.action = { $regex: action, $options: 'i' };

  const skip = (Number(page) - 1) * Number(limit);

  const [logs, total] = await Promise.all([
    AuditLog.find(filter)
      .populate('actor', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean(),
    AuditLog.countDocuments(filter),
  ]);

  return sendPaginated(res, logs, total, page, limit);
});

// ─── Mentor: Get Assigned Students Activity ──────────────────────────────────
exports.getStudentActivity = asyncHandler(async (req, res) => {
  const students = await User.find({ role: 'student', isActive: true }).select('name email').lean();

  const activity = await Promise.all(
    students.slice(0, 50).map(async (student) => {
      const [interviews, aptitude, resumes] = await Promise.all([
        InterviewSession.countDocuments({ user: student._id }),
        AptitudeResult.countDocuments({ user: student._id }),
        Resume.countDocuments({ user: student._id }),
      ]);
      return {
        user: student,
        interviews,
        aptitudeTests: aptitude,
        resumes,
      };
    })
  );

  return sendSuccess(res, { students: activity });
});
