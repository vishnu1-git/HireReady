const mongoose = require('mongoose');

const aptitudeQuestionSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: [true, 'Question text is required'],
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
      ],
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'medium',
    },
    options: [
      {
        label: { type: String, required: true },
        text: { type: String, required: true },
      },
    ],
    correctOption: {
      type: String,
      required: [true, 'Correct option label is required'],
    },
    explanation: {
      type: String,
      trim: true,
    },
    tags: [{ type: String, trim: true }],
    marks: {
      type: Number,
      default: 1,
    },
    negativeMarks: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    // New soft‑delete flag – true means the record is logically removed
    isDeleted: {
      type: Boolean,
      default: false,
    },
    timeLimitSeconds: {
      type: Number,
      default: 60,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

aptitudeQuestionSchema.index({ category: 1, difficulty: 1, isDeleted: 1 });
aptitudeQuestionSchema.index({ isActive: 1, isDeleted: 1 });

module.exports = mongoose.model('AptitudeQuestion', aptitudeQuestionSchema);
