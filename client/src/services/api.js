import axios from 'axios';
const API = axios.create({ baseURL: '/api' });

export const getDashboard   = () => API.get('/dashboard');
export const getCustomers   = (params) => API.get('/customers', { params });
export const predictChurn   = () => API.post('/customers/predict-churn');
export const getChurnStats  = () => API.get('/customers/churn-stats');
export const getProducts    = (params) => API.get('/products', { params });
export const predictStockout= () => API.post('/products/predict-stockout');
export const getOrders      = () => API.get('/orders');
export const getWeeklyTrend = () => API.get('/orders/weekly-trend');
export const getAlerts      = () => API.get('/alerts');
export const markAlertRead  = (id) => API.patch(`/alerts/${id}/read`);
export const markAllRead    = () => API.patch('/alerts/read-all');
export const genChurnAlerts = () => API.post('/alerts/generate-churn-alerts');
export const askAI          = (question) => API.post('/ai-query', { question });
export const getSuggestions = () => API.get('/ai-query/suggestions');
