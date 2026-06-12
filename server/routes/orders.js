const express = require('express');
const router = express.Router();
const Order = require('../models/Order');

router.get('/', async (req, res) => {
  try {
    const orders = await Order.find().sort({ orderDate: -1 }).limit(50);
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/weekly-trend', async (req, res) => {
  try {
    const weeks = [];
    for (let i = 3; i >= 0; i--) {
      const start = new Date(Date.now() - (i + 1) * 7 * 86400000);
      const end = new Date(Date.now() - i * 7 * 86400000);
      const result = await Order.aggregate([
        { $match: { orderDate: { $gte: start, $lt: end } } },
        { $group: { _id: null, revenue: { $sum: '$totalValue' }, orders: { $sum: 1 } } }
      ]);
      weeks.push({
        week: `Week ${4 - i}`,
        revenue: result[0]?.revenue || 0,
        orders: result[0]?.orders || 0
      });
    }
    res.json(weeks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
