const Job = require('../models/Job');
const Application = require('../models/Application');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendError, sendPaginated } = require('../utils/responseHelper');

// ─── List Jobs (with filters) ────────────────────────────────────────────────
exports.getJobs = asyncHandler(async (req, res) => {
  const {
    page = 1, limit = 12, search, type, mode, domain, skills, sort = '-createdAt',
  } = req.query;

  const filter = { status: 'active' };
  if (type) filter.type = type;
  if (mode) filter.mode = mode;
  if (domain) filter.domain = { $regex: domain, $options: 'i' };
  if (skills) filter.skills = { $in: skills.split(',').map((s) => s.trim()) };
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { company: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [jobs, total] = await Promise.all([
    Job.find(filter).sort(sort).skip(skip).limit(Number(limit)).lean(),
    Job.countDocuments(filter),
  ]);

  return sendPaginated(res, jobs, total, page, limit);
});

// ─── Get Single Job ──────────────────────────────────────────────────────────
exports.getJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id).populate('postedBy', 'name email');
  if (!job) return sendError(res, 'Job not found.', 404);
  return sendSuccess(res, { job });
});

// ─── Create Job (admin / mentor) ─────────────────────────────────────────────
exports.createJob = asyncHandler(async (req, res) => {
  const job = await Job.create({ ...req.body, postedBy: req.user._id });
  return sendSuccess(res, { job }, 'Job created.', 201);
});

// ─── Update Job ──────────────────────────────────────────────────────────────
exports.updateJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) return sendError(res, 'Job not found.', 404);

  if (job.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return sendError(res, 'Not authorised to update this job.', 403);
  }

  Object.assign(job, req.body);
  await job.save();
  return sendSuccess(res, { job }, 'Job updated.');
});

// ─── Delete Job ──────────────────────────────────────────────────────────────
exports.deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) return sendError(res, 'Job not found.', 404);

  if (job.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return sendError(res, 'Not authorised to delete this job.', 403);
  }

  await Job.findByIdAndDelete(job._id);
  return sendSuccess(res, null, 'Job deleted.');
});

// ─── Apply to Job ────────────────────────────────────────────────────────────
exports.applyToJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) return sendError(res, 'Job not found.', 404);
  if (job.status !== 'active') return sendError(res, 'This job is no longer accepting applications.', 400);

  const existingApp = await Application.findOne({ job: job._id, applicant: req.user._id });
  if (existingApp) return sendError(res, 'You have already applied to this job.', 409);

  const application = await Application.create({
    job: job._id,
    applicant: req.user._id,
    resume: req.body.resumeId || undefined,
    coverLetter: req.body.coverLetter || '',
    statusHistory: [{ status: 'applied', changedBy: req.user._id }],
  });

  // Increment applications count
  job.applicationsCount += 1;
  await job.save();

  return sendSuccess(res, { application }, 'Application submitted.', 201);
});

// ─── My Applications ────────────────────────────────────────────────────────
exports.getMyApplications = asyncHandler(async (req, res) => {
  const apps = await Application.find({ applicant: req.user._id })
    .populate('job', 'title company location type status')
    .sort({ createdAt: -1 });
  return sendSuccess(res, { applications: apps });
});

// ─── Update Application Status (admin/mentor) ──────────────────────────────
exports.updateApplicationStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  const app = await Application.findById(req.params.id);
  if (!app) return sendError(res, 'Application not found.', 404);

  app.status = status;
  app.statusHistory.push({ status, changedBy: req.user._id, note: note || '' });
  await app.save();

  return sendSuccess(res, { application: app }, 'Application status updated.');
});
