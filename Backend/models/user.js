// ============================================
// CAREERSPHERE — USER MODEL
// backend/models/User.js
// ============================================

const mongoose = require('mongoose');

const experienceSchema = new mongoose.Schema({
  title:    { type: String, required: true },
  company:  { type: String, required: true },
  location: String,
  type: {
    type: String,
    enum: ['Full Time', 'Part Time', 'Internship', 'Freelance', 'Contract'],
  },
  startDate:   Date,
  endDate:     Date,
  current:     { type: Boolean, default: false },
  description: String,
});

const educationSchema = new mongoose.Schema({
  degree:    { type: String, required: true },
  school:    { type: String, required: true },
  field:     String,
  startYear: Number,
  endYear:   Number,
  grade:     String,
});

const skillSchema = new mongoose.Schema({
  name:       { type: String, required: true },
  endorsedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
});

const userSchema = new mongoose.Schema(
  {
    name:      { type: String, required: true, trim: true },
    email:     { type: String, required: true, unique: true, lowercase: true, trim: true },
    password:  { type: String, select: false }, // Optional for OAuth users
    googleId:  { type: String, sparse: true }, // For Google OAuth
    linkedinId: { type: String, sparse: true }, // For LinkedIn OAuth
    role:      { type: String, enum: ['jobseeker', 'recruiter', 'admin'], default: 'jobseeker' },
    avatar:    { type: String, default: null },
    headline:  { type: String, default: '' },
    about:     { type: String, default: '' },
    location:  { type: String, default: '' },
    phone:     { type: String, default: '' },
    linkedin:  { type: String, default: '' },
    github:    { type: String, default: '' },
    website:   { type: String, default: '' },
    resumeUrl: { type: String, default: null },
    skills:    [skillSchema],
    experience:[experienceSchema],
    education: [educationSchema],
    connections:  [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    openToWork:   { type: Boolean, default: false },
    profileViews: { type: Number, default: 0 },
    lastLogin:    { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Virtual: connection count
userSchema.virtual('connectionCount').get(function () {
  return this.connections.length;
});

module.exports = mongoose.model('User', userSchema);