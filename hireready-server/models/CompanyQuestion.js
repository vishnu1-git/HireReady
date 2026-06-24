const mongoose = require('mongoose');

const CompanyQuestionSchema = new mongoose.Schema({
  company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  questionText: { type: String, required: true },
  topic: { type: String, default: 'General' },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
  round: { type: String, default: 'Technical' },
  type: { type: String, enum: ['technical', 'behavioral', 'hr', 'coding', 'system_design'], default: 'technical' },
  answer: { type: String, default: '' },
  verified: { type: Boolean, default: true },
  source: { type: String, enum: ['seeded', 'crowdsourced', 'ai_generated'], default: 'seeded' },
  upvotes: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('CompanyQuestion', CompanyQuestionSchema);
