const Profile = require('../models/Profile');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendError } = require('../utils/responseHelper');

// ─── Get My Profile ──────────────────────────────────────────────────────────
exports.getMyProfile = asyncHandler(async (req, res) => {
  let profile = await Profile.findOne({ user: req.user._id }).populate('user', 'name email role');
  if (!profile) {
    profile = await Profile.create({ user: req.user._id });
    profile = await Profile.findById(profile._id).populate('user', 'name email role');
  }
  return sendSuccess(res, { profile });
});

// ─── Update My Profile ──────────────────────────────────────────────────────
exports.updateMyProfile = asyncHandler(async (req, res) => {
  const allowedFields = [
    'phone', 'bio', 'college', 'degree', 'graduationYear', 'department',
    'skills', 'languages', 'linkedin', 'github', 'portfolio',
    'location', 'avatarUrl', 'preferredRoles', 'experience',
  ];

  const updates = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  const profile = await Profile.findOneAndUpdate(
    { user: req.user._id },
    { $set: updates },
    { new: true, runValidators: true, upsert: true }
  ).populate('user', 'name email role');

  return sendSuccess(res, { profile }, 'Profile updated.');
});

// ─── Get Profile By User ID (public) ─────────────────────────────────────────
exports.getProfileByUserId = asyncHandler(async (req, res) => {
  const profile = await Profile.findOne({ user: req.params.userId }).populate('user', 'name email role');
  if (!profile) {
    return sendError(res, 'Profile not found.', 404);
  }
  return sendSuccess(res, { profile });
});
