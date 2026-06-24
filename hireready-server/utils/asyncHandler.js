/**
 * Async handler wrapper to avoid repetitive try-catch in controllers.
 * @param {Function} fn - Express async route handler
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
