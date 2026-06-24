const mongoose = require('mongoose');

const testCaseSchema = new mongoose.Schema({
  input: { type: String, required: true },
  output: { type: String, required: true },
  // If true the test case is not sent to the client (used for evaluation only)
  hidden: { type: Boolean, default: false },
});

const codingQuestionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true }, // markdown
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      required: true,
    },
    tags: [{ type: String, trim: true }],
    language: {
      type: String,
      enum: ['javascript', 'python', 'java'],
      required: true,
    },
    starterCode: { type: String, default: '' },
    timeLimitSeconds: { type: Number, default: 300 }, // per question limit
    testCases: [testCaseSchema],
    marks: { type: Number, default: 10 },
    // negativeMarks not used for coding MVP (set to 0)
    negativeMarks: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

// Indexes for efficient filtering
codingQuestionSchema.index({ language: 1, difficulty: 1, isActive: 1 });

module.exports = mongoose.model('CodingQuestion', codingQuestionSchema);
