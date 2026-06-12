from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pickle, numpy as np, os
from train_models import train_churn_model, train_stockout_model

app = FastAPI(title="InsightCart AI — ML Engine")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

# Load or train models on startup
try:
    with open('churn_model.pkl', 'rb') as f:
        churn_model = pickle.load(f)
    print("✅ Churn model loaded")
except:
    churn_model = train_churn_model()

try:
    with open('stockout_model.pkl', 'rb') as f:
        stockout_model = pickle.load(f)
    print("✅ Stockout model loaded")
except:
    stockout_model = train_stockout_model()


class ChurnInput(BaseModel):
    total_orders: int
    days_since_last_order: float
    avg_order_value: float
    order_frequency_days: float
    total_spent: float

class StockInput(BaseModel):
    current_stock: int
    daily_sales_rate: float
    weekly_sales: float
    reorder_point: int
    price: float
    cart_abandonment_rate: float


@app.get("/")
def root():
    return {"status": "InsightCart AI ML Engine running 🚀"}


@app.post("/predict-churn")
def predict_churn(data: ChurnInput):
    features = [[
        data.total_orders, data.days_since_last_order,
        data.avg_order_value, data.order_frequency_days, data.total_spent
    ]]
    label = churn_model.predict(features)[0]
    proba = churn_model.predict_proba(features)[0]
    confidence = round(float(max(proba)), 2)

    # Segment logic
    if data.total_orders >= 10 and label == 'low':
        segment = 'champion'
    elif data.total_orders >= 5 and label == 'low':
        segment = 'loyal'
    elif label == 'high':
        segment = 'at_risk'
    elif data.total_orders <= 1:
        segment = 'new'
    else:
        segment = 'occasional'

    return {
        "churn_probability": round(float(proba[list(churn_model.classes_).index(label)]), 2),
        "churn_label": label,
        "confidence": confidence,
        "segment": segment
    }


@app.post("/predict-stockout")
def predict_stockout(data: StockInput):
    features = [[
        data.current_stock, data.daily_sales_rate,
        data.weekly_sales, data.reorder_point,
        data.price, data.cart_abandonment_rate
    ]]
    days = float(stockout_model.predict(features)[0])
    days = max(0, round(days, 1))

    # Stock status
    if data.current_stock == 0:
        status = 'out'
    elif days <= 3:
        status = 'critical'
    elif days <= 7 or data.current_stock <= data.reorder_point:
        status = 'low'
    else:
        status = 'ok'

    # Pricing suggestion — if high abandonment, suggest discount
    suggested_price = data.price
    if data.cart_abandonment_rate > 0.3:
        suggested_price = round(data.price * 0.90, 2)
    elif data.cart_abandonment_rate > 0.25:
        suggested_price = round(data.price * 0.95, 2)

    return {
        "days_until_stockout": days,
        "stock_status": status,
        "suggested_price": suggested_price,
        "needs_reorder": data.current_stock <= data.reorder_point
    }
