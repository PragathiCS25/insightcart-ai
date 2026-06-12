const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  type: { type: String, enum: ['stockout', 'churn', 'pricing', 'insight', 'revenue'], required: true },
  severity: { type: String, enum: ['critical', 'warning', 'info'], default: 'info' },
  title: String,
  message: String,
  relatedId: String,
  relatedName: String,
  isRead: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Alert', alertSchema);
