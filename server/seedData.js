const mongoose = require('mongoose');
require('dotenv').config();
const Customer = require('./models/Customer');
const Product = require('./models/Product');
const Order = require('./models/Order');
const Alert = require('./models/Alert');

const customers = [
  { name: 'Sara Ahmed',    totalOrders: 12, totalSpent: 1450, avgOrderValue: 120, lastOrderDate: new Date(Date.now() - 3*86400000),  firstOrderDate: new Date(Date.now() - 180*86400000), orderFrequencyDays: 15, favouriteCategory: 'Shoes',       segment: 'champion',   churnRisk: 0.08, churnLabel: 'low' },
  { name: 'Priya Sharma',  totalOrders: 3,  totalSpent: 255,  avgOrderValue: 85,  lastOrderDate: new Date(Date.now() - 45*86400000), firstOrderDate: new Date(Date.now() - 90*86400000),  orderFrequencyDays: 30, favouriteCategory: 'Clothing',    segment: 'at_risk',    churnRisk: 0.82, churnLabel: 'high' },
  { name: 'Nurul Huda',    totalOrders: 8,  totalSpent: 1600, avgOrderValue: 200, lastOrderDate: new Date(Date.now() - 7*86400000),  firstOrderDate: new Date(Date.now() - 120*86400000), orderFrequencyDays: 15, favouriteCategory: 'Electronics', segment: 'loyal',      churnRisk: 0.15, churnLabel: 'low' },
  { name: 'Aisha Malik',   totalOrders: 1,  totalSpent: 45,   avgOrderValue: 45,  lastOrderDate: new Date(Date.now() - 60*86400000), firstOrderDate: new Date(Date.now() - 60*86400000),  orderFrequencyDays: 0,  favouriteCategory: 'Beauty',      segment: 'at_risk',    churnRisk: 0.91, churnLabel: 'high' },
  { name: 'Mei Lin',       totalOrders: 5,  totalSpent: 750,  avgOrderValue: 150, lastOrderDate: new Date(Date.now() - 20*86400000), firstOrderDate: new Date(Date.now() - 100*86400000), orderFrequencyDays: 20, favouriteCategory: 'Home',        segment: 'occasional', churnRisk: 0.35, churnLabel: 'medium' },
  { name: 'Fatimah Zahra', totalOrders: 15, totalSpent: 2200, avgOrderValue: 146, lastOrderDate: new Date(Date.now() - 5*86400000),  firstOrderDate: new Date(Date.now() - 200*86400000), orderFrequencyDays: 13, favouriteCategory: 'Clothing',    segment: 'champion',   churnRisk: 0.05, churnLabel: 'low' },
  { name: 'Rina Lestari',  totalOrders: 2,  totalSpent: 130,  avgOrderValue: 65,  lastOrderDate: new Date(Date.now() - 50*86400000), firstOrderDate: new Date(Date.now() - 70*86400000),  orderFrequencyDays: 35, favouriteCategory: 'Beauty',      segment: 'at_risk',    churnRisk: 0.75, churnLabel: 'high' },
  { name: 'Diana Putri',   totalOrders: 7,  totalSpent: 980,  avgOrderValue: 140, lastOrderDate: new Date(Date.now() - 12*86400000), firstOrderDate: new Date(Date.now() - 150*86400000), orderFrequencyDays: 21, favouriteCategory: 'Shoes',       segment: 'loyal',      churnRisk: 0.20, churnLabel: 'low' },
];

const products = [
  { name: 'Nike Air Max 270',     category: 'Shoes',       price: 180, stock: 4,   reorderPoint: 10, dailySalesRate: 2.1, weeklySales: 15, monthlySales: 58, cartAbandonmentRate: 0.22, revenue: 10440, stockStatus: 'critical', stockoutPrediction: 2 },
  { name: 'Floral Summer Dress',  category: 'Clothing',    price: 65,  stock: 28,  reorderPoint: 15, dailySalesRate: 1.2, weeklySales: 8,  monthlySales: 32, cartAbandonmentRate: 0.35, revenue: 2080,  stockStatus: 'ok',       stockoutPrediction: 23 },
  { name: 'Samsung Galaxy Buds',  category: 'Electronics', price: 120, stock: 6,   reorderPoint: 10, dailySalesRate: 1.8, weeklySales: 12, monthlySales: 45, cartAbandonmentRate: 0.18, revenue: 5400,  stockStatus: 'critical', stockoutPrediction: 3 },
  { name: 'Vitamin C Serum',      category: 'Beauty',      price: 45,  stock: 52,  reorderPoint: 20, dailySalesRate: 3.5, weeklySales: 24, monthlySales: 95, cartAbandonmentRate: 0.12, revenue: 4275,  stockStatus: 'ok',       stockoutPrediction: 15 },
  { name: 'Ceramic Vase Set',     category: 'Home',        price: 90,  stock: 18,  reorderPoint: 8,  dailySalesRate: 0.8, weeklySales: 5,  monthlySales: 22, cartAbandonmentRate: 0.28, revenue: 1980,  stockStatus: 'ok',       stockoutPrediction: 22 },
  { name: 'Adidas Ultraboost',    category: 'Shoes',       price: 160, stock: 0,   reorderPoint: 10, dailySalesRate: 1.5, weeklySales: 10, monthlySales: 42, cartAbandonmentRate: 0.20, revenue: 6720,  stockStatus: 'out',      stockoutPrediction: 0 },
  { name: 'Silk Blouse',          category: 'Clothing',    price: 85,  stock: 35,  reorderPoint: 12, dailySalesRate: 0.9, weeklySales: 6,  monthlySales: 25, cartAbandonmentRate: 0.30, revenue: 2125,  stockStatus: 'ok',       stockoutPrediction: 38 },
  { name: 'Moisturising Cream',   category: 'Beauty',      price: 35,  stock: 80,  reorderPoint: 25, dailySalesRate: 4.2, weeklySales: 29, monthlySales: 112, cartAbandonmentRate: 0.10, revenue: 3920, stockStatus: 'ok',       stockoutPrediction: 19 },
];

function randDate(daysAgo) {
  return new Date(Date.now() - Math.random() * daysAgo * 86400000);
}

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('🌱 Seeding InsightCart AI database...');

  await Promise.all([Customer.deleteMany({}), Product.deleteMany({}), Order.deleteMany({}), Alert.deleteMany({})]);

  const createdCustomers = await Customer.insertMany(customers);
  const createdProducts = await Product.insertMany(products);
  console.log(`✅ ${createdCustomers.length} customers created`);
  console.log(`✅ ${createdProducts.length} products created`);

  // Generate orders
  const categories = ['Shoes', 'Clothing', 'Electronics', 'Beauty', 'Home'];
  const orders = [];
  for (let i = 0; i < 120; i++) {
    const customer = createdCustomers[Math.floor(Math.random() * createdCustomers.length)];
    const product = createdProducts[Math.floor(Math.random() * createdProducts.length)];
    const qty = Math.floor(Math.random() * 3) + 1;
    orders.push({
      customerId: customer._id,
      customerName: customer.name,
      items: [{ productName: product.name, category: product.category, price: product.price, quantity: qty }],
      totalValue: product.price * qty,
      status: 'completed',
      orderDate: randDate(60)
    });
  }
  await Order.insertMany(orders);
  console.log(`✅ ${orders.length} orders created`);

  // Seed alerts
  const alerts = [
    { type: 'stockout', severity: 'critical', title: 'Adidas Ultraboost out of stock', message: 'Adidas Ultraboost is completely OUT OF STOCK. Reorder immediately — selling 1.5 units/day.', relatedName: 'Adidas Ultraboost' },
    { type: 'stockout', severity: 'warning',  title: 'Nike Air Max 270 critical stock', message: 'Nike Air Max 270 has only 4 units left. Will stock out in 2 days at current sales rate.', relatedName: 'Nike Air Max 270' },
    { type: 'churn',    severity: 'warning',  title: 'Aisha Malik high churn risk', message: 'Aisha Malik has 91% churn probability. Last order was 60 days ago.', relatedName: 'Aisha Malik' },
    { type: 'churn',    severity: 'warning',  title: 'Priya Sharma at risk', message: 'Priya Sharma has 82% churn probability. Last order was 45 days ago.', relatedName: 'Priya Sharma' },
    { type: 'insight',  severity: 'info',     title: 'Beauty category trending up', message: 'Beauty products sold 136 units this month — your fastest growing category.', relatedName: 'Beauty' },
    { type: 'revenue',  severity: 'info',     title: 'Weekend sales spike detected', message: 'Friday-Sunday drives 58% of your weekly revenue. Consider running weekend promotions.', relatedName: 'Revenue' },
  ];
  await Alert.insertMany(alerts);
  console.log(`✅ ${alerts.length} alerts created`);

  console.log('\n🎉 Database seeded successfully!');
  console.log('👉 Run: npm run dev');
  await mongoose.disconnect();
}

seed().catch(console.error);
