const { validationResult } = require('express-validator');

/**
 * Middleware to run validation chains and return 400 with errors if any.
 * Usage: router.post('/path', [validationChain...], validate, handler)
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors.array().map(err => ({ param: err.param, msg: err.msg, value: err.value }));
    return res.status(400).json({ success: false, message: 'Validation failed', errors: formatted });
  }
  next();
};

module.exports = validate;
