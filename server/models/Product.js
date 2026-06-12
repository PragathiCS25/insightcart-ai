const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: String,
  category: String,
  price: Number,
  stock: Number,
  reorderPoint: { type: Number, default: 10 },
  dailySalesRate: { type: Number, default: 0 },
  weeklySales: { type: Number, default: 0 },
  monthlySales: { type: Number, default: 0 },
  cartAbandonmentRate: { type: Number, default: 0 },
  revenue: { type: Number, default: 0 },
  stockoutPrediction: { type: Number, default: null },
  suggestedPrice: { type: Number, default: null },
  stockStatus: { type: String, enum: ['ok', 'low', 'critical', 'out'], default: 'ok' }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
