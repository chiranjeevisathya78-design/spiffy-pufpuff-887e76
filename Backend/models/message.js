// ============================================
// CAREERSPHERE — MESSAGE MODEL
// backend/models/Message.js
// ============================================

const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    sender:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text:     { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['text', 'file', 'jobShare'],
      default: 'text',
    },
    fileUrl: { type: String, default: null },
    read:    { type: Boolean, default: false },
    readAt:  { type: Date,    default: null },
  },
  { timestamps: true }
);

// Index for fast conversation lookups
messageSchema.index({ sender: 1, receiver: 1, createdAt: -1 });

module.exports = mongoose.model('Message', messageSchema);