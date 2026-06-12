const express = require('express');
const router = express.Router();
const Alert = require('../models/Alert');
const Customer = require('../models/Customer');

router.get('/', async (req, res) => {
  try {
    const alerts = await Alert.find().sort({ createdAt: -1 }).limit(20);
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id/read', async (req, res) => {
  try {
    await Alert.findByIdAndUpdate(req.params.id, { isRead: true });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/read-all', async (req, res) => {
  try {
    await Alert.updateMany({ isRead: false }, { isRead: true });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Generate churn alerts
router.post('/generate-churn-alerts', async (req, res) => {
  try {
    const highRiskCustomers = await Customer.find({ churnLabel: 'high' });
    let created = 0;
    for (let c of highRiskCustomers) {
      await Alert.findOneAndUpdate(
        { relatedId: c._id.toString(), type: 'churn', isRead: false },
        {
          type: 'churn',
          severity: 'warning',
          title: `${c.name} at high churn risk`,
          message: `${c.name} has ${(c.churnRisk * 100).toFixed(0)}% churn probability. Last order ${Math.floor((Date.now() - new Date(c.lastOrderDate)) / 86400000)} days ago.`,
          relatedId: c._id.toString(),
          relatedName: c.name,
          isRead: false,
          createdAt: new Date()
        },
        { upsert: true }
      );
      created++;
    }
    res.json({ success: true, created });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
