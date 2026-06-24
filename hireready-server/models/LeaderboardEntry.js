const mongoose = require('mongoose');

const leaderboardEntrySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    score: { type: Number, required: true },
    category: { type: String, enum: ['algorithms', 'data_structures', 'databases', 'misc'], default: 'misc' },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    // type of leaderboard: global, category, difficulty – stored for quick queries
    type: { type: String, enum: ['global', 'category', 'difficulty'], default: 'global' },
  },
  { timestamps: true }
);

leaderboardEntrySchema.index({ score: -1 });
leaderboardEntrySchema.index({ user: 1, type: 1 });

module.exports = mongoose.model('LeaderboardEntry', leaderboardEntrySchema);
