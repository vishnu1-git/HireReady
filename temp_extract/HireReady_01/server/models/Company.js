const mongoose = require('mongoose');

const CompanySchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  logo: { type: String, default: '' },
  description: { type: String, default: '' },
  industry: { type: String, default: 'Technology' },
  headquarters: { type: String, default: 'India' },
  founded: { type: Number },
  employees: { type: String, default: '1000+' },
  website: { type: String, default: '' },
  rating: { type: Number, default: 4.0, min: 0, max: 5 },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
  hiringProcess: [{
    round: { type: Number },
    name: { type: String },
    description: { type: String },
    duration: { type: String },
  }],
  roles: [{
    title: { type: String },
    skills: [String],
    ctcRange: { type: String },
    rounds: { type: Number },
  }],
  interviewStyle: { type: String, default: 'Structured Technical + HR' },
  prepTips: [String],
  tags: [String],
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Company', CompanySchema);
