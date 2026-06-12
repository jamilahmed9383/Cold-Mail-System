const mongoose = require('mongoose');

const businessSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true, lowercase: true },
  email: { type: String, required: true, lowercase: true },
  phone: { type: String },
  address: { type: String },
  city: { type: String },
  website: { type: String },
  source: {
    type: String,
    enum: ['csv', 'google_places', 'manual', 'mock'],
    default: 'mock',
  },
}, { timestamps: true });

businessSchema.index({ category: 1, city: 1 });

module.exports = mongoose.model('Business', businessSchema);
