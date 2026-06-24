const router = require('express').Router();
const passport = require('../config/passport');
const { 
  register, login, refreshAccessToken, logout, getMe,
  forgotPassword, resetPassword, verifyEmail
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { authLimiter } = require('../middleware/rateLimiter');
const { generateAccessToken, generateRefreshToken } = require('../utils/jwt');
const { createSession } = require('../utils/sessionHelper');

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/refresh', refreshAccessToken);
router.post('/logout', logout);
router.get('/me', protect, getMe);

// Email verification & Password resets
router.get('/verify-email/:token', verifyEmail);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);

// Google OAuth
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'], session: false }));
router.get(
  '/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: 'http://localhost:5173/auth?error=oauth_failed' }),
  async (req, res) => {
    try {
      const user = req.user;
      const accessToken = generateAccessToken({ id: user._id, role: user.role });
      const refreshToken = generateRefreshToken({ id: user._id });

      // Save session
      await createSession(user._id, refreshToken, req.ip, req.headers['user-agent']);

      res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        path: '/api/auth',
      });

      const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
      res.redirect(`${clientUrl}/dashboard?token=${accessToken}`);
    } catch (e) {
      console.error(e);
      res.redirect('http://localhost:5173/auth?error=oauth_failed');
    }
  }
);

// Gemini Study Roadmap (for Onboarding Wizard)
router.post('/generate-roadmap', protect, async (req, res) => {
  try {
    const { generateStudyRoadmap } = require('../services/aiService');
    const roadmapData = await generateStudyRoadmap({ ...req.body, name: req.user.name });
    res.json({ success: true, data: { roadmap: roadmapData.roadmap, ...roadmapData } });
  } catch (e) {
    console.error('[generate-roadmap]', e.message);
    res.status(500).json({ success: false, message: 'Failed to generate roadmap.' });
  }
});

module.exports = router;

