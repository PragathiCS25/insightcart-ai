# 🛒 InsightCart AI
### AI-Powered Live Dashboard for Ecommerce Store Owners
**Girl Code Hackathon — Problem Statement 3**

---

## 🚀 Quick Start (2 steps)

### Step 1 — Add your API key
```bash
cp .env.example .env
# Open .env and add your ANTHROPIC_API_KEY
```

### Step 2 — Run setup script
```bash
chmod +x setup.sh && ./setup.sh
```

---

## 📦 Manual Setup

### Backend (Node.js)
```bash
npm install
cp .env.example .env        # add ANTHROPIC_API_KEY
node server/seedData.js     # seed mock data
npm run dev                 # runs on port 5000
```

### AI Engine (Python)
```bash
cd ml
python3 -m venv venv
source venv/bin/activate    # Mac/Linux
# venv\Scripts\activate     # Windows
pip install -r requirements.txt
python train_models.py      # train ML models first
uvicorn main:app --port 8001 --reload
```

### Frontend (React)
```bash
cd client
npm install
npm start                   # runs on port 3000
```

---

## 🔑 Environment Variables

### .env (root)
```
MONGODB_URI=mongodb://localhost:27017/insightcart
ANTHROPIC_API_KEY=sk-ant-your-key-here
ML_SERVICE_URL=http://localhost:8001
PORT=5000
```

---

## 🤖 AI Features

| Feature | How it works |
|---|---|
| Churn Predictor | RandomForest ML on 5 customer behaviour signals |
| Stock Predictor | GradientBoosting on 6 product sales signals |
| Pricing Advisor | Rule-based on cart abandonment rate |
| Ask AI (NLQ) | Claude API reads live MongoDB data and answers |
| Smart Alerts | Auto-generated from ML predictions |

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/dashboard | KPIs, charts, top products |
| GET | /api/customers | All customers with churn scores |
| POST | /api/customers/predict-churn | Run churn AI on all customers |
| GET | /api/products | All products with stock status |
| POST | /api/products/predict-stockout | Run stock AI on all products |
| GET | /api/alerts | All smart alerts |
| POST | /api/ai-query | Ask Claude a question about your store |
| GET | /api/ai-query/suggestions | Get suggested questions |

---

## 🎯 Demo Flow for Judges

1. Open `http://localhost:3000`
2. Click **"Run AI Now"** on Dashboard
3. Go to **Customers** tab — show churn risk table
4. Go to **Products** tab — show stock predictions + pricing advice
5. Go to **Ask AI** tab — type *"Why did sales drop this week?"*
6. Watch Claude respond with real data insights in real time
7. Point to Alerts panel — *"No email, no SMS — everything on screen"*

---

## ✅ No Email or Phone Required!
- Zero Twilio
- Zero SMS
- Zero email service
- Only 1 API key needed: ANTHROPIC_API_KEY
