const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    originalFilename: {
      type: String,
      required: true,
    },
    storagePath: {
      type: String,
    },
    cloudinaryUrl: {
      type: String,
    },
    fileSize: {
      type: Number,
    },
    mimeType: {
      type: String,
    },
    parsedText: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['uploaded', 'parsing', 'parsed', 'failed'],
      default: 'uploaded',
    },
    atsScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    keywords: [{ type: String }],
    suggestions: [{ type: String }],
    experienceLevel: {
      type: String,
      enum: ['Fresher', 'Intermediate', 'Experienced'],
      default: 'Fresher',
    },
    suggestedRoles: [{ type: String }],
  },
  { timestamps: true }
);

resumeSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Resume', resumeSchema);
