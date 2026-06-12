const express = require('express');
const router = express.Router();
const axios = require('axios');
const Order = require('../models/Order');
const Customer = require('../models/Customer');
const Product = require('../models/Product');
const Alert = require('../models/Alert');
require('dotenv').config();

router.post('/', async (req, res) => {
  try {
    const { question } = req.body;
    if (!question) return res.status(400).json({ error: 'Question is required' });

    const now = new Date();
    const weekAgo = new Date(now - 7 * 86400000);
    const prevWeekAgo = new Date(now - 14 * 86400000);

    const [
      weekRevenue, prevWeekRevenue, weekOrders,
      totalCustomers, highRiskCustomers,
      criticalProducts, topProducts,
      recentOrders, categoryRevenue
    ] = await Promise.all([
      Order.aggregate([{ $match: { orderDate: { $gte: weekAgo } } }, { $group: { _id: null, total: { $sum: '$totalValue' }, count: { $sum: 1 } } }]),
      Order.aggregate([{ $match: { orderDate: { $gte: prevWeekAgo, $lt: weekAgo } } }, { $group: { _id: null, total: { $sum: '$totalValue' } } }]),
      Order.countDocuments({ orderDate: { $gte: weekAgo } }),
      Customer.countDocuments(),
      Customer.find({ churnLabel: 'high' }).select('name churnRisk lastOrderDate totalSpent').limit(5),
      Product.find({ stockStatus: { $in: ['critical', 'out'] } }).select('name stock stockoutPrediction dailySalesRate').limit(5),
      Order.aggregate([
        { $match: { orderDate: { $gte: weekAgo } } },
        { $unwind: '$items' },
        { $group: { _id: '$items.productName', revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }, units: { $sum: '$items.quantity' } } },
        { $sort: { revenue: -1 } }, { $limit: 5 }
      ]),
      Order.find({ orderDate: { $gte: weekAgo } }).select('customerName totalValue orderDate items').limit(10),
      Order.aggregate([
        { $match: { orderDate: { $gte: weekAgo } } },
        { $unwind: '$items' },
        { $group: { _id: '$items.category', revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } } } },
        { $sort: { revenue: -1 } }
      ])
    ]);

    const weekRev = weekRevenue[0]?.total || 0;
    const prevRev = prevWeekRevenue[0]?.total || 0;
    const growth = prevRev > 0 ? (((weekRev - prevRev) / prevRev) * 100).toFixed(1) : 'N/A';

    const storeContext = `
STORE DATA SUMMARY (as of today):

REVENUE:
- This week: $${weekRev.toFixed(2)}
- Last week: $${prevRev.toFixed(2)}
- Week-over-week growth: ${growth}%
- This week orders: ${weekOrders}

CUSTOMERS:
- Total customers: ${totalCustomers}
- High churn risk customers (${highRiskCustomers.length}):
${highRiskCustomers.map(c => `  • ${c.name}: ${(c.churnRisk * 100).toFixed(0)}% churn risk, last order ${Math.floor((Date.now() - new Date(c.lastOrderDate)) / 86400000)} days ago, total spent $${c.totalSpent}`).join('\n')}

PRODUCTS AT RISK:
${criticalProducts.length > 0 ? criticalProducts.map(p => `  • ${p.name}: ${p.stock} units left, stocks out in ${p.stockoutPrediction} days (selling ${p.dailySalesRate}/day)`).join('\n') : '  • No critical stock issues'}

TOP PRODUCTS THIS WEEK:
${topProducts.map(p => `  • ${p._id}: $${p.revenue.toFixed(2)} revenue, ${p.units} units sold`).join('\n')}

REVENUE BY CATEGORY THIS WEEK:
${categoryRevenue.map(c => `  • ${c._id}: $${c.revenue.toFixed(2)}`).join('\n')}
`;

    // Call Gemini API
    const geminiRes = await axios.post(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.ANTHROPIC_API_KEY}`,
      {
        contents: [
          {
            parts: [
              {
                text: `You are InsightCart AI, an intelligent business analyst for an ecommerce store owner.
You have access to real store data. Answer questions clearly and concisely.
Give specific, actionable insights based on the data. Use numbers from the data.
Keep answers under 150 words. Use bullet points for multiple insights.
Never make up data — only use what is provided.

Store Data:
${storeContext}

Owner's Question: ${question}`
              }
            ]
          }
        ]
      }
    );

    const answer = geminiRes.data.candidates[0].content.parts[0].text;
    res.json({ question, answer, context: { weekRevenue: weekRev, weekGrowth: growth, highRiskCount: highRiskCustomers.length, criticalStockCount: criticalProducts.length } });
  } catch (err) {
    console.error('AI Query error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// Suggested questions
router.get('/suggestions', (req, res) => {
  res.json([
    "Why did sales drop this week?",
    "Which customers are about to leave?",
    "What products should I restock urgently?",
    "What is my best performing category?",
    "How can I improve my revenue this week?",
    "Which products should I discount?",
    "What day of the week has the highest sales?",
    "Give me a full store health summary"
  ]);
});

module.exports = router;