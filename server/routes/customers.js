const express = require('express');
const router = express.Router();
const Customer = require('../models/Customer');
const axios = require('axios');
require('dotenv').config();

const ML_URL = process.env.ML_SERVICE_URL || 'http://localhost:8001';

// Get all customers with churn scores
router.get('/', async (req, res) => {
  try {
    const { segment, churnLabel, sort = 'churnRisk', order = 'desc' } = req.query;
    const filter = {};
    if (segment) filter.segment = segment;
    if (churnLabel) filter.churnLabel = churnLabel;

    const sortObj = { [sort]: order === 'desc' ? -1 : 1 };
    const customers = await Customer.find(filter).sort(sortObj);
    res.json(customers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Run churn prediction on all customers
router.post('/predict-churn', async (req, res) => {
  try {
    const customers = await Customer.find();
    const updated = [];

    for (let customer of customers) {
      const daysSinceOrder = customer.lastOrderDate
        ? Math.floor((Date.now() - new Date(customer.lastOrderDate)) / 86400000)
        : 999;

      try {
        const mlRes = await axios.post(`${ML_URL}/predict-churn`, {
          total_orders: customer.totalOrders,
          days_since_last_order: daysSinceOrder,
          avg_order_value: customer.avgOrderValue,
          order_frequency_days: customer.orderFrequencyDays,
          total_spent: customer.totalSpent
        });

        const { churn_probability, churn_label, segment } = mlRes.data;

        await Customer.findByIdAndUpdate(customer._id, {
          churnRisk: churn_probability,
          churnLabel: churn_label,
          segment
        });

        updated.push({ name: customer.name, churnRisk: churn_probability, churnLabel: churn_label });
      } catch (e) {
        console.error(`Churn prediction failed for ${customer.name}:`, e.message);
      }
    }

    res.json({ success: true, updated: updated.length, results: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get churn summary stats
router.get('/churn-stats', async (req, res) => {
  try {
    const stats = await Customer.aggregate([
      { $group: { _id: '$churnLabel', count: { $sum: 1 }, avgRisk: { $avg: '$churnRisk' } } }
    ]);
    const segmentStats = await Customer.aggregate([
      { $group: { _id: '$segment', count: { $sum: 1 } } }
    ]);
    res.json({ churnStats: stats, segmentStats });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
