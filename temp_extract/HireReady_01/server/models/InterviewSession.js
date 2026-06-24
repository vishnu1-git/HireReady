const mongoose = require('mongoose');

const interviewSessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: ['technical', 'behavioral', 'situational', 'hr', 'domain'],
      default: 'technical',
    },
    // New field – role specific (e.g., "Software Engineer")
    role: {
      type: String,
      required: true,
    },
    domain: {
      type: String,
      default: 'general',
    },
    status: {
      type: String,
      enum: ['active', 'completed', 'abandoned'],
      default: 'active',
    },
    totalQuestions: {
      type: Number,
      default: 5,
    },
    answeredQuestions: {
      type: Number,
      default: 0,
    },
    overallScore: {
      type: Number,
      min: 0,
      max: 10,
      default: 0,
    },
    // Interview items – each contains question, answer, feedback, score, raw prompt/response
    interviewItems: [
      {
        question: { type: String },
        answer: { type: String },
        feedback: { type: String },
        score: { type: Number }, // final weighted score for this item (0‑10)
        rawPrompt: { type: String },
        rawResponse: { type: String },
      },
    ],
    completedAt: {
      type: Date,
    },
    durationSeconds: {
      type: Number,
      default: 0,
    },
    isSubmittedForReview: {
      type: Boolean,
      default: false,
    },
    mentorFeedback: {
      type: String,
      default: '',
    },
    mentorRating: {
      type: Number,
      default: 0,
    },
    reviewStatus: {
      type: String,
      enum: ['Pending', 'Graded'],
      default: 'Pending',
    },
    badgeAwarded: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

interviewSessionSchema.index({ user: 1, createdAt: -1 });
interviewSessionSchema.index({ status: 1 });

module.exports = mongoose.model('InterviewSession', interviewSessionSchema);
