const mongoose = require('mongoose');

const interviewFeedbackSchema = new mongoose.Schema(
  {
    session: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'InterviewSession',
      required: true,
    },
    question: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'InterviewQuestion',
    },
    questionText: {
      type: String,
      required: true,
    },
    userAnswer: {
      type: String,
      default: '',
    },
    scores: {
      clarity: { type: Number, min: 0, max: 10, default: 0 },
      relevance: { type: Number, min: 0, max: 10, default: 0 },
      depth: { type: Number, min: 0, max: 10, default: 0 },
      communication: { type: Number, min: 0, max: 10, default: 0 },
      overall: { type: Number, min: 0, max: 10, default: 0 },
    },
    aiRemark: {
      type: String,
      default: '',
    },
    suggestions: [{ type: String }],
    isSkipped: {
      type: Boolean,
      default: false,
    },
    timeTakenSeconds: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

interviewFeedbackSchema.index({ session: 1 });

module.exports = mongoose.model('InterviewFeedback', interviewFeedbackSchema);
