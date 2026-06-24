const mongoose = require('mongoose');

const codingResultSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    question: { type: mongoose.Schema.Types.ObjectId, ref: 'CodingQuestion', required: true },
    submittedCode: { type: String, required: true },
    language: { type: String, enum: ['javascript', 'python', 'java'], required: true },
    testResults: [
      {
        caseId: { type: Number, required: true },
        passed: { type: Boolean, required: true },
        runtimeMs: { type: Number, default: 0 },
        memoryKb: { type: Number, default: 0 },
        error: { type: String, default: '' },
      },
    ],
    totalScore: { type: Number, default: 0 },
    maxScore: { type: Number, required: true },
    percentile: { type: Number, default: 0 },
    timeTakenSeconds: { type: Number, default: 0 },
    // Attempt history fields – each submission creates a new result, linking via user
    attempts: { type: Number, default: 1 },
  },
  { timestamps: true }
);

codingResultSchema.index({ user: 1, createdAt: -1 });
codingResultSchema.index({ question: 1 });

module.exports = mongoose.model('CodingResult', codingResultSchema);
