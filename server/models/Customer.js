const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  name: String,
  totalOrders: { type: Number, default: 0 },
  totalSpent: { type: Number, default: 0 },
  avgOrderValue: { type: Number, default: 0 },
  lastOrderDate: Date,
  firstOrderDate: Date,
  orderFrequencyDays: { type: Number, default: 0 },
  favouriteCategory: String,
  churnRisk: { type: Number, default: 0 },
  churnLabel: { type: String, enum: ['low', 'medium', 'high'], default: 'low' },
  segment: { type: String, enum: ['new', 'occasional', 'loyal', 'champion', 'at_risk'], default: 'new' }
}, { timestamps: true });

module.exports = mongoose.model('Customer', customerSchema);
