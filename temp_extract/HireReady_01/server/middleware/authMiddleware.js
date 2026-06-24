const { sendError } = require('../utils/responseHelper');
const { verifyAccessToken } = require('../utils/jwt');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Protect routes – verifies Bearer access token.
 */
const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return sendError(res, 'Not authorised. No token provided.', 401);
  }

  const token = authHeader.split(' ')[1];
  const decoded = verifyAccessToken(token); // throws if expired/invalid

  const user = await User.findById(decoded.id).select('-password');
  if (!user) {
    return sendError(res, 'User belonging to this token no longer exists.', 401);
  }
  if (!user.isActive) {
    return sendError(res, 'Your account has been deactivated.', 403);
  }

  req.user = user;
  next();
});

/**
 * Role-based access control – must be used after `protect`.
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return sendError(
        res,
        `Role '${req.user.role}' is not permitted to access this resource.`,
        403
      );
    }
    next();
  };
};

module.exports = { protect, authorize };
