const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Alert = require('../models/Alert');
const axios = require('axios');
require('dotenv').config();

const ML_URL = process.env.ML_SERVICE_URL || 'http://localhost:8001';

router.get('/', async (req, res) => {
  try {
    const { stockStatus, category } = req.query;
    const filter = {};
    if (stockStatus) filter.stockStatus = stockStatus;
    if (category) filter.category = category;
    const products = await Product.find(filter).sort({ stockoutPrediction: 1, stock: 1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Run stock-out predictions on all products
router.post('/predict-stockout', async (req, res) => {
  try {
    const products = await Product.find();
    const results = [];

    for (let product of products) {
      try {
        const mlRes = await axios.post(`${ML_URL}/predict-stockout`, {
          current_stock: product.stock,
          daily_sales_rate: product.dailySalesRate,
          weekly_sales: product.weeklySales,
          reorder_point: product.reorderPoint,
          price: product.price,
          cart_abandonment_rate: product.cartAbandonmentRate
        });

        const { days_until_stockout, stock_status, suggested_price } = mlRes.data;

        await Product.findByIdAndUpdate(product._id, {
          stockoutPrediction: days_until_stockout,
          stockStatus: stock_status,
          suggestedPrice: suggested_price
        });

        // Create alert if critical
        if (stock_status === 'critical' || stock_status === 'out') {
          await Alert.findOneAndUpdate(
            { relatedId: product._id.toString(), type: 'stockout', isRead: false },
            {
              type: 'stockout',
              severity: stock_status === 'out' ? 'critical' : 'warning',
              title: `${product.name} stock alert`,
              message: stock_status === 'out'
                ? `${product.name} is OUT OF STOCK`
                : `${product.name} will stock out in ${days_until_stockout} days`,
              relatedId: product._id.toString(),
              relatedName: product.name,
              isRead: false,
              createdAt: new Date()
            },
            { upsert: true }
          );
        }

        results.push({ name: product.name, days_until_stockout, stock_status, suggested_price });
      } catch (e) {
        console.error(`Stock prediction failed for ${product.name}:`, e.message);
      }
    }

    res.json({ success: true, results });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
