const mongoose = require('mongoose');

const aptitudeResultSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    testId: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: [
        'quantitative',
        'logical',
        'verbal',
        'data_interpretation',
        'technical',
        'general_knowledge',
        'mixed',
      ],
      default: 'mixed',
    },
    totalQuestions: {
      type: Number,
      required: true,
    },
    attempted: {
      type: Number,
      default: 0,
    },
    correct: {
      type: Number,
      default: 0,
    },
    wrong: {
      type: Number,
      default: 0,
    },
    skipped: {
      type: Number,
      default: 0,
    },
    score: {
      type: Number,
      default: 0,
    },
    maxScore: {
      type: Number,
      required: true,
    },
    percentile: {
      type: Number,
      default: 0,
    },
    timeTakenSeconds: {
      type: Number,
      default: 0,
    },
    answers: [
      {
        question: { type: mongoose.Schema.Types.ObjectId, ref: 'AptitudeQuestion' },
        selectedOption: { type: String },
        isCorrect: { type: Boolean },
        timeTakenSeconds: { type: Number, default: 0 },
      },
    ],
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard', 'mixed'],
      default: 'mixed',
    },
  },
  { timestamps: true }
);

aptitudeResultSchema.index({ user: 1, createdAt: -1 });
aptitudeResultSchema.index({ testId: 1 });

module.exports = mongoose.model('AptitudeResult', aptitudeResultSchema);
