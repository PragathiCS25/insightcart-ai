import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier, GradientBoostingRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report
import pickle

def train_churn_model():
    print("🤖 Training churn prediction model...")
    np.random.seed(42)
    n = 1000

    total_orders       = np.random.randint(1, 25, n)
    days_since_order   = np.random.uniform(1, 180, n)
    avg_order_value    = np.random.uniform(20, 300, n)
    order_freq_days    = np.random.uniform(5, 60, n)
    total_spent        = total_orders * avg_order_value

    # Churn logic
    churn_score = (
        (days_since_order / 180) * 0.5 +
        (1 / (total_orders + 1)) * 0.25 +
        (order_freq_days / 60) * 0.15 +
        np.random.uniform(0, 0.1, n)
    )
    labels = np.where(churn_score > 0.6, 'high', np.where(churn_score > 0.35, 'medium', 'low'))

    df = pd.DataFrame({
        'total_orders': total_orders,
        'days_since_last_order': days_since_order,
        'avg_order_value': avg_order_value,
        'order_frequency_days': order_freq_days,
        'total_spent': total_spent
    })

    X_train, X_test, y_train, y_test = train_test_split(df, labels, test_size=0.2)
    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)

    print(classification_report(y_test, model.predict(X_test)))

    with open('churn_model.pkl', 'wb') as f:
        pickle.dump(model, f)
    print("✅ Churn model saved!")
    return model

def train_stockout_model():
    print("📦 Training stock-out prediction model...")
    np.random.seed(42)
    n = 500

    stock        = np.random.randint(0, 100, n)
    daily_sales  = np.random.uniform(0.1, 5, n)
    weekly_sales = daily_sales * 7 + np.random.uniform(-2, 2, n)
    reorder_pt   = np.random.randint(5, 30, n)
    price        = np.random.uniform(20, 300, n)
    cart_abandon = np.random.uniform(0.05, 0.5, n)

    days_until_stockout = np.where(daily_sales > 0, stock / daily_sales, 999)
    days_until_stockout = np.clip(days_until_stockout, 0, 999)

    df = pd.DataFrame({
        'current_stock': stock,
        'daily_sales_rate': daily_sales,
        'weekly_sales': weekly_sales,
        'reorder_point': reorder_pt,
        'price': price,
        'cart_abandonment_rate': cart_abandon
    })

    X_train, X_test, y_train, y_test = train_test_split(df, days_until_stockout, test_size=0.2)
    model = GradientBoostingRegressor(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)

    with open('stockout_model.pkl', 'wb') as f:
        pickle.dump(model, f)
    print("✅ Stockout model saved!")
    return model

if __name__ == '__main__':
    train_churn_model()
    train_stockout_model()
    print("\n✅ All models trained and saved!")
