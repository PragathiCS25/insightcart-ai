const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Customer = require('../models/Customer');
const Product = require('../models/Product');
const Alert = require('../models/Alert');

router.get('/', async (req, res) => {
  try {
    const now = new Date();
    const weekAgo = new Date(now - 7 * 24 * 3600000);
    const monthAgo = new Date(now - 30 * 24 * 3600000);
    const prevWeekStart = new Date(now - 14 * 24 * 3600000);

    const [
      totalRevenue, weekRevenue, prevWeekRevenue,
      totalOrders, weekOrders,
      totalCustomers, atRiskCustomers,
      criticalStock, totalProducts,
      unreadAlerts,
      revenueByDay, revenueByCategory, topProducts
    ] = await Promise.all([
      Order.aggregate([{ $group: { _id: null, total: { $sum: '$totalValue' } } }]),
      Order.aggregate([{ $match: { orderDate: { $gte: weekAgo } } }, { $group: { _id: null, total: { $sum: '$totalValue' } } }]),
      Order.aggregate([{ $match: { orderDate: { $gte: prevWeekStart, $lt: weekAgo } } }, { $group: { _id: null, total: { $sum: '$totalValue' } } }]),
      Order.countDocuments(),
      Order.countDocuments({ orderDate: { $gte: weekAgo } }),
      Customer.countDocuments(),
      Customer.countDocuments({ churnLabel: 'high' }),
      Product.countDocuments({ stockStatus: { $in: ['critical', 'out'] } }),
      Product.countDocuments(),
      Alert.countDocuments({ isRead: false }),

      // Revenue last 7 days
      Order.aggregate([
        { $match: { orderDate: { $gte: weekAgo } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$orderDate' } }, revenue: { $sum: '$totalValue' }, orders: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ]),

      // Revenue by category
      Order.aggregate([
        { $match: { orderDate: { $gte: monthAgo } } },
        { $unwind: '$items' },
        { $group: { _id: '$items.category', revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } } } },
        { $sort: { revenue: -1 } }
      ]),

      // Top products
      Order.aggregate([
        { $match: { orderDate: { $gte: monthAgo } } },
        { $unwind: '$items' },
        { $group: { _id: '$items.productName', revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }, units: { $sum: '$items.quantity' } } },
        { $sort: { revenue: -1 } },
        { $limit: 5 }
      ])
    ]);

    const weekRev = weekRevenue[0]?.total || 0;
    const prevRev = prevWeekRevenue[0]?.total || 0;
    const weekGrowth = prevRev > 0 ? (((weekRev - prevRev) / prevRev) * 100).toFixed(1) : 0;

    res.json({
      kpis: {
        totalRevenue: totalRevenue[0]?.total || 0,
        weekRevenue: weekRev,
        weekGrowth,
        totalOrders,
        weekOrders,
        totalCustomers,
        atRiskCustomers,
        criticalStock,
        totalProducts,
        unreadAlerts
      },
      revenueByDay,
      revenueByCategory,
      topProducts
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
