const mongoose = require('mongoose');

const campaignSchema = new mongoose.Schema({
  name: { type: String, required: true },
  senderName: { type: String, required: true },
  senderContact: { type: String, required: true },
  serviceDescription: { type: String, required: true },
  category: { type: String, required: true },
  location: { type: String, required: true },
  ctaType: {
    type: String,
    enum: ['reply', 'call', 'demo', 'visit'],
    default: 'call',
  },
  status: {
    type: String,
    enum: ['draft', 'running', 'completed', 'paused', 'failed'],
    default: 'draft',
  },
  totalBusinesses: { type: Number, default: 0 },
  sentCount: { type: Number, default: 0 },
  openedCount: { type: Number, default: 0 },
  failedCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  completedAt: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Campaign', campaignSchema);
