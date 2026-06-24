const mongoose = require('mongoose');

const discussionScoreSchema = new mongoose.Schema(
  {
    discussion: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'GroupDiscussion',
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    scores: {
      participation: { type: Number, min: 0, max: 10, default: 0 },
      communication: { type: Number, min: 0, max: 10, default: 0 },
      leadership: { type: Number, min: 0, max: 10, default: 0 },
      contentQuality: { type: Number, min: 0, max: 10, default: 0 },
      teamwork: { type: Number, min: 0, max: 10, default: 0 },
      overall: { type: Number, min: 0, max: 10, default: 0 },
    },
    messageCount: {
      type: Number,
      default: 0,
    },
    totalWords: {
      type: Number,
      default: 0,
    },
    aiRemark: {
      type: String,
      trim: true,
    },
    suggestions: [{ type: String }],
    gradedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    gradingMethod: {
      type: String,
      enum: ['ai', 'mentor', 'hybrid'],
      default: 'ai',
    },
  },
  { timestamps: true }
);

discussionScoreSchema.index({ discussion: 1, user: 1 }, { unique: true });

module.exports = mongoose.model('DiscussionScore', discussionScoreSchema);
