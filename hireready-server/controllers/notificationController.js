const Notification = require('../models/Notification');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendError, sendPaginated } = require('../utils/responseHelper');

// ─── Get My Notifications ────────────────────────────────────────────────────
exports.getMyNotifications = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const filter = { recipient: req.user._id };
  if (req.query.unread === 'true') filter.isRead = false;

  const [notifications, total] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Notification.countDocuments(filter),
  ]);

  const unreadCount = await Notification.countDocuments({ recipient: req.user._id, isRead: false });

  return sendPaginated(res, { notifications, unreadCount }, total, page, limit);
});

// ─── Mark as Read ────────────────────────────────────────────────────────────
exports.markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOne({ _id: req.params.id, recipient: req.user._id });
  if (!notification) return sendError(res, 'Notification not found.', 404);

  notification.isRead = true;
  notification.readAt = new Date();
  await notification.save();

  return sendSuccess(res, { notification }, 'Marked as read.');
});

// ─── Mark All as Read ────────────────────────────────────────────────────────
exports.markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { recipient: req.user._id, isRead: false },
    { isRead: true, readAt: new Date() }
  );
  return sendSuccess(res, null, 'All notifications marked as read.');
});

// ─── Delete Notification ─────────────────────────────────────────────────────
exports.deleteNotification = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndDelete({ _id: req.params.id, recipient: req.user._id });
  if (!notification) return sendError(res, 'Notification not found.', 404);
  return sendSuccess(res, null, 'Notification deleted.');
});
