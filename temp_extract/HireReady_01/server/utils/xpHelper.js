/**
 * xpHelper.js — XP, Level, Streak, and Badge Management
 */
const User = require('../models/User');

// Level thresholds: level N requires N*100 XP
const getLevelFromXP = (xp) => {
  return Math.floor(Math.sqrt(xp / 50)) + 1;
};

// Badge unlock conditions
const BADGE_DEFINITIONS = [
  { id: 'first_login', label: '🚀 First Login', condition: (u) => u.xp >= 0 },
  { id: 'first_interview', label: '🎤 First Interview', condition: (u) => u.xp >= 20 },
  { id: 'interview_ace', label: '🌟 Interview Ace', condition: (u) => u.xp >= 200 },
  { id: 'code_warrior', label: '⚔️ Code Warrior', condition: (u) => u.xp >= 100 },
  { id: 'aptitude_master', label: '🧠 Aptitude Master', condition: (u) => u.xp >= 150 },
  { id: 'streak_7', label: '🔥 7-Day Streak', condition: (u) => u.streak >= 7 },
  { id: 'streak_30', label: '💎 30-Day Streak', condition: (u) => u.streak >= 30 },
  { id: 'level_5', label: '🏅 Level 5', condition: (u) => u.level >= 5 },
  { id: 'level_10', label: '👑 Level 10', condition: (u) => u.level >= 10 },
  { id: 'gd_speaker', label: '🗣️ GD Speaker', condition: (u) => u.xp >= 80 },
];

/**
 * Award XP to user and check for level-up and badge unlocks.
 * @returns {Object} { newXP, newLevel, leveledUp, newBadges }
 */
const awardXP = async (userId, amount, reason = '') => {
  try {
    const user = await User.findById(userId);
    if (!user) return null;

    const oldLevel = user.level || 1;
    user.xp = (user.xp || 0) + amount;
    user.level = getLevelFromXP(user.xp);

    // Check for new badge unlocks
    const existingBadges = new Set(user.badges || []);
    const newBadges = [];
    for (const badge of BADGE_DEFINITIONS) {
      if (!existingBadges.has(badge.id) && badge.condition(user)) {
        user.badges = [...(user.badges || []), badge.id];
        newBadges.push({ id: badge.id, label: badge.label });
      }
    }

    await user.save({ validateBeforeSave: false });

    return {
      newXP: user.xp,
      newLevel: user.level,
      leveledUp: user.level > oldLevel,
      newBadges,
      reason,
    };
  } catch (err) {
    console.error('[xpHelper] awardXP error:', err.message);
    return null;
  }
};

/**
 * Update user's streak based on last active date.
 */
const updateStreak = async (userId) => {
  try {
    const user = await User.findById(userId);
    if (!user) return;

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const lastActive = user.lastActiveDate ? new Date(user.lastActiveDate) : null;

    if (lastActive) {
      const lastDay = new Date(lastActive.getFullYear(), lastActive.getMonth(), lastActive.getDate());
      const diffMs = today - lastDay;
      const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        // Consecutive day — increment streak
        user.streak = (user.streak || 0) + 1;
      } else if (diffDays > 1) {
        // Streak broken — reset
        user.streak = 1;
      }
      // diffDays === 0 means same day, no change
    } else {
      user.streak = 1;
    }

    user.lastActiveDate = now;
    await user.save({ validateBeforeSave: false });
    return user.streak;
  } catch (err) {
    console.error('[xpHelper] updateStreak error:', err.message);
  }
};

module.exports = { awardXP, updateStreak, getLevelFromXP, BADGE_DEFINITIONS };
