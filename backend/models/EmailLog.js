const mongoose = require('mongoose');

const emailLogSchema = new mongoose.Schema({
  campaignId: { type: mongoose.Schema.Types.ObjectId, ref: 'Campaign', required: true },
  businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business' },
  businessName: { type: String, required: true },
  businessEmail: { type: String, required: true },
  subject: { type: String, required: true },
  body: { type: String, required: true },
  status: {
    type: String,
    enum: ['pending', 'sent', 'opened', 'replied', 'bounced', 'failed'],
    default: 'pending',
  },
  sendgridMessageId: { type: String },
  errorMessage: { type: String },
  sentAt: { type: Date },
  openedAt: { type: Date },
  repliedAt: { type: Date },
}, { timestamps: true });

emailLogSchema.index({ campaignId: 1, status: 1 });

module.exports = mongoose.model('EmailLog', emailLogSchema);
