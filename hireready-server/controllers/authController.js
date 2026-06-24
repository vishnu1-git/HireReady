const crypto = require('crypto');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendError } = require('../utils/responseHelper');
const sendEmail = require('../utils/emailService');
const { createSession, verifyAndRotateSession, revokeSession } = require('../utils/sessionHelper');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} = require('../utils/jwt');

const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  path: '/api/auth',
};

// Hash helper for reset/verify tokens
const hashToken = (token) => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

// ─── Register ────────────────────────────────────────────────────────────────
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return sendError(res, 'Name, email and password are required.', 400);
  }

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    return sendError(res, 'An account with this email already exists.', 409);
  }

  // Only allow student self-registration; mentor/admin are assigned by admins
  const allowedRole = 'student';
  const emailVerifyToken = crypto.randomBytes(32).toString('hex');
  const hashedVerifyToken = hashToken(emailVerifyToken);

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    role: allowedRole,
    emailVerifyToken: hashedVerifyToken,
    emailVerified: false,
    isVerified: false
  });

  // Send verification email
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const verifyUrl = `${clientUrl}/verify-email/${emailVerifyToken}`;

  const message = `Welcome to HireReady!\n\nPlease verify your email by clicking the link below:\n\n${verifyUrl}\n\nThis link will expire soon.`;
  const html = `<div style="font-family: sans-serif; padding: 20px; color: #333;">
    <h2>Welcome to HireReady!</h2>
    <p>Please click the button below to verify your email address and activate your account:</p>
    <a href="${verifyUrl}" style="display: inline-block; padding: 10px 20px; background-color: #6366f1; color: white; text-decoration: none; border-radius: 6px; font-weight: bold; margin: 10px 0;">Verify Email</a>
    <p>If the button doesn't work, copy and paste this link into your browser:</p>
    <p><a href="${verifyUrl}">${verifyUrl}</a></p>
  </div>`;

  try {
    await sendEmail({
      email: user.email,
      subject: 'HireReady — Verify Your Email Address',
      message,
      html
    });
  } catch (emailErr) {
    console.error('Failed to send verification email:', emailErr);
  }

  return sendSuccess(
    res,
    {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        emailVerified: user.emailVerified
      }
    },
    'Registration successful. Please verify your email address.',
    201
  );
});

// ─── Login ───────────────────────────────────────────────────────────────────
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return sendError(res, 'Email and password are required.', 400);
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user) {
    return sendError(res, 'Invalid email or password.', 401);
  }

  if (!user.isActive) {
    return sendError(res, 'Your account has been deactivated. Contact support.', 403);
  }

  // Block login if email is not verified (only for student role or when flag is false)
  if (user.role === 'student' && !user.emailVerified) {
    return sendError(res, 'Please verify your email', 403);
  }

  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    return sendError(res, 'Invalid email or password.', 401);
  }

  const accessToken = generateAccessToken({ id: user._id, role: user.role });
  const refreshToken = generateRefreshToken({ id: user._id });

  // Save session to Sessions collection (for refresh token rotation)
  await createSession(user._id, refreshToken, req.ip, req.headers['user-agent']);

  res.cookie('refreshToken', refreshToken, REFRESH_COOKIE_OPTIONS);

  return sendSuccess(res, {
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      xp: user.xp,
      level: user.level,
      streak: user.streak,
      badges: user.badges,
      hasCompletedOnboarding: user.hasCompletedOnboarding
    },
    accessToken,
  });
});

// ─── Refresh Token ───────────────────────────────────────────────────────────
exports.refreshAccessToken = asyncHandler(async (req, res) => {
  const token = req.cookies.refreshToken;
  if (!token) {
    return sendError(res, 'No refresh token provided.', 401);
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch {
    return sendError(res, 'Invalid or expired refresh token.', 401);
  }

  // Rotate tokens and verify Session collection in DB
  const newRefreshToken = generateRefreshToken({ id: decoded.id });
  const userId = await verifyAndRotateSession(token, newRefreshToken, req.ip, req.headers['user-agent']);
  
  if (!userId) {
    res.clearCookie('refreshToken', { path: '/api/auth' });
    return sendError(res, 'Refresh token is invalid or session has expired. Please log in again.', 401);
  }

  const user = await User.findById(userId);
  if (!user) {
    return sendError(res, 'User not found.', 401);
  }

  const accessToken = generateAccessToken({ id: user._id, role: user.role });
  res.cookie('refreshToken', newRefreshToken, REFRESH_COOKIE_OPTIONS);

  return sendSuccess(res, { accessToken }, 'Token refreshed.');
});

// ─── Logout ──────────────────────────────────────────────────────────────────
exports.logout = asyncHandler(async (req, res) => {
  const token = req.cookies.refreshToken;
  if (token) {
    await revokeSession(token);
  }

  res.clearCookie('refreshToken', { path: '/api/auth' });
  return sendSuccess(res, null, 'Logged out successfully.');
});

// ─── Get Current User (me) ──────────────────────────────────────────────────
exports.getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    return sendError(res, 'User not found.', 404);
  }
  return sendSuccess(res, { user });
});

// ─── Email Verification ──────────────────────────────────────────────────────
exports.verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const hashedToken = hashToken(token);

  const user = await User.findOne({ emailVerifyToken: hashedToken });
  if (!user) {
    return sendError(res, 'Invalid or expired email verification token.', 400);
  }

  user.emailVerified = true;
  user.isVerified = true;
  user.emailVerifyToken = undefined;
  await user.save({ validateBeforeSave: false });

  return sendSuccess(res, null, 'Email successfully verified.');
});

// ─── Forgot Password ─────────────────────────────────────────────────────────
exports.forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return sendError(res, 'Email address is required.', 400);
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    return sendError(res, 'No account found with this email.', 404);
  }

  const resetToken = crypto.randomBytes(32).toString('hex');
  user.passwordResetToken = hashToken(resetToken);
  user.passwordResetExpires = Date.now() + 60 * 60 * 1000; // 1 hour

  await user.save({ validateBeforeSave: false });

  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const resetUrl = `${clientUrl}/reset-password/${resetToken}`;

  const message = `You are receiving this email because you (or someone else) requested a password reset.\n\nPlease click the link below to reset your password:\n\n${resetUrl}\n\nIf you did not request this, please ignore this email.`;
  const html = `<div style="font-family: sans-serif; padding: 20px; color: #333;">
    <h2>Password Reset Request</h2>
    <p>You requested a password reset for your HireReady account. Please click the button below to set a new password:</p>
    <a href="${resetUrl}" style="display: inline-block; padding: 10px 20px; background-color: #6366f1; color: white; text-decoration: none; border-radius: 6px; font-weight: bold; margin: 10px 0;">Reset Password</a>
    <p>This link is valid for 1 hour. If you did not request this, please ignore this email.</p>
  </div>`;

  try {
    await sendEmail({
      email: user.email,
      subject: 'HireReady — Password Reset Link',
      message,
      html
    });
    return sendSuccess(res, null, 'Check your email for reset link');
  } catch (err) {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save({ validateBeforeSave: false });
    return sendError(res, 'Failed to send reset email. Try again later.', 500);
  }
});

// ─── Reset Password ──────────────────────────────────────────────────────────
exports.resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  if (!password || password.length < 6) {
    return sendError(res, 'Password must be at least 6 characters long.', 400);
  }

  const hashedToken = hashToken(token);
  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() }
  });

  if (!user) {
    return sendError(res, 'Reset token is invalid or has expired.', 400);
  }

  // Update password and clear reset fields
  user.password = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  return sendSuccess(res, null, 'Password successfully reset.');
});
