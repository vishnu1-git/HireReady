const mongoose = require('mongoose');

const groupDiscussionSchema = new mongoose.Schema(
  {
    topic: {
      type: String,
      required: [true, 'Discussion topic is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    category: {
      type: String,
      enum: ['current_affairs', 'technology', 'business', 'social', 'abstract', 'factual'],
      default: 'general',
    },
    status: {
      type: String,
      enum: ['scheduled', 'active', 'completed', 'cancelled'],
      default: 'scheduled',
    },
    scheduledAt: {
      type: Date,
    },
    startedAt: {
      type: Date,
    },
    endedAt: {
      type: Date,
    },
    durationMinutes: {
      type: Number,
      default: 30,
    },
    maxParticipants: {
      type: Number,
      default: 10,
    },
    participants: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        joinedAt: { type: Date, default: Date.now },
        role: { type: String, enum: ['participant', 'moderator'], default: 'participant' },
      },
    ],
    messages: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        content: { type: String, trim: true },
        timestamp: { type: Date, default: Date.now },
        wordCount: { type: Number, default: 0 },
      },
    ],
    summary: {
      type: String,
      trim: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    roomCode: {
      type: String,
      unique: true,
      sparse: true,
    },
    isPublic: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

groupDiscussionSchema.index({ status: 1, scheduledAt: 1 });
groupDiscussionSchema.index({ roomCode: 1 });

module.exports = mongoose.model('GroupDiscussion', groupDiscussionSchema);
