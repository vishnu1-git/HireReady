const mongoose = require('mongoose');

const interviewQuestionSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: [true, 'Question text is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: ['technical', 'behavioral', 'situational', 'hr', 'domain'],
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'medium',
    },
    tags: [{ type: String, trim: true }],
    domain: {
      type: String,
      trim: true,
      default: 'general',
    },
    sampleAnswer: {
      type: String,
      trim: true,
    },
    evaluationCriteria: [{ type: String, trim: true }],
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

interviewQuestionSchema.index({ category: 1, difficulty: 1 });
interviewQuestionSchema.index({ tags: 1 });

module.exports = mongoose.model('InterviewQuestion', interviewQuestionSchema);
