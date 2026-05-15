// ============================================
// CAREERSPHERE — APPLICATION MODEL
// backend/models/Application.js
// ============================================

const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    job:      { type: mongoose.Schema.Types.ObjectId, ref: 'Job',  required: true },
    applicant:{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    coverLetter: { type: String, default: '' },
    resumeUrl:   { type: String, default: null },
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'shortlisted', 'interview', 'offered', 'rejected'],
      default: 'pending',
    },
    notes:      { type: String, default: '' }, // recruiter internal notes
    matchScore: { type: Number, default: 0 },  // AI match score 0–100
  },
  { timestamps: true }
);

// One application per job per user
applicationSchema.index({ job: 1, applicant: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);