const rateLimit = require('express-rate-limit');

const createLimiter = (windowMinutes, max, message) =>
  rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    max,
    message: { success: false, message },
    standardHeaders: true,
    legacyHeaders: false,
  });

// Strict limiter for auth routes
const authLimiter = createLimiter(15, 20, 'Too many auth attempts. Please try again in 15 minutes.');

// General API limiter
const apiLimiter = createLimiter(1, 200, 'Too many requests. Please slow down.');

// AI routes (expensive) – tighter limits
const aiLimiter = createLimiter(1, 30, 'AI request limit reached. Please wait a minute.');

module.exports = { authLimiter, apiLimiter, aiLimiter };
