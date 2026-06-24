const crypto = require('crypto');
const Session = require('../models/Session');

const hashToken = (token) => {
  if (!token) return '';
  return crypto.createHash('sha256').update(token).digest('hex');
};

const createSession = async (userId, refreshToken, ip, userAgent) => {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days matching JWT expiration
  return await Session.create({
    userId,
    refreshTokenHash: hashToken(refreshToken),
    ip,
    userAgent,
    expiresAt,
  });
};

const verifyAndRotateSession = async (oldRefreshToken, newRefreshToken, ip, userAgent) => {
  const oldHash = hashToken(oldRefreshToken);
  const session = await Session.findOne({ refreshTokenHash: oldHash, revoked: false });
  
  if (!session || session.expiresAt < new Date()) {
    if (session) {
      session.revoked = true;
      await session.save();
    }
    return false;
  }

  // Revoke old session
  session.revoked = true;
  await session.save();

  // Create new session
  await createSession(session.userId, newRefreshToken, ip, userAgent);
  return session.userId;
};

const revokeSession = async (refreshToken) => {
  const hash = hashToken(refreshToken);
  await Session.findOneAndUpdate({ refreshTokenHash: hash }, { revoked: true });
};

module.exports = {
  createSession,
  verifyAndRotateSession,
  revokeSession,
};
