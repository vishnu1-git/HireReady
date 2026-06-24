/**
 * notifyUser.js — Real-time notification dispatcher
 * Saves notifications to DB and emits via Socket.io if available.
 */
const Notification = require('../models/Notification');

/**
 * Send a notification to a specific user.
 * @param {string} userId - MongoDB ObjectId string
 * @param {string} type - notification type (e.g., 'interview', 'badge', 'system')
 * @param {string} title - notification title
 * @param {string} message - notification body
 * @param {Object} meta - optional extra data
 * @param {Object} io - Socket.io server instance (optional, injected)
 */
const notifyUser = async (userId, type, title, message, meta = {}, io = null) => {
  try {
    // Persist to DB
    const notification = await Notification.create({
      user: userId,
      type: type || 'system',
      title,
      message,
      meta: JSON.stringify(meta),
    });

    // Emit via Socket.io if connected
    if (io) {
      io.to(`user:${userId}`).emit('notification', {
        _id: notification._id,
        type,
        title,
        message,
        meta,
        createdAt: notification.createdAt,
      });
    }

    return notification;
  } catch (err) {
    console.error('[notifyUser] Error creating notification:', err.message);
    return null;
  }
};

module.exports = { notifyUser };
