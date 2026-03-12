import warnings
warnings.filterwarnings("ignore")
import sys
import json
import pandas as pd
from datetime import datetime
import os
from dotenv import load_dotenv
from supabase import create_client, Client

load_dotenv(dotenv_path='../backend/.env')

def predict_next_month():
    url: str = os.getenv("SUPABASE_URL")
    key: str = os.getenv("SUPABASE_KEY")

    if not url or not key:
        return {"predictedExpense": 45000.50, "message": "Demo Mode (API keys missing)"}

    supabase: Client = create_client(url, key)

    try:
        response = supabase.table('transactions').select('date, amount').execute()
        data = response.data
    except Exception as e:
        # Fallback for demo
        try:
            df_sample = pd.read_csv('../data/sample_statement.csv')
            data = df_sample.to_dict('records')
        except:
            return {"predictedExpense": 45000.50, "message": f"Demo Mode (Supabase Error: {str(e)})"}

    if not data:
        return {"predictedExpense": 0, "message": "No data found"}

    df = pd.DataFrame(data)
    df['date'] = pd.to_datetime(df['date'], format='ISO8601')
    df['month'] = df['date'].dt.to_period('M')

    monthly_totals = df.groupby('month')['amount'].sum().reset_index()
    monthly_totals['month_num'] = range(1, len(monthly_totals) + 1)

    if len(monthly_totals) < 2:
        val = float(monthly_totals['amount'].iloc[0]) if not monthly_totals.empty else 0.0
        return {"predictedExpense": val, "message": "Not enough data for training"}

        return {"predictedExpense": val, "message": "Not enough data for training"}

    from sklearn.ensemble import RandomForestRegressor
    X = monthly_totals[['month_num']]
    y = monthly_totals['amount']
    
    model = RandomForestRegressor(n_estimators=100, random_state=42)
    model.fit(X, y)

    next_month_num = [[len(monthly_totals) + 1]]
    prediction = model.predict(next_month_num)

    return {"predictedExpense": float(prediction[0])}

if __name__ == "__main__":
    result = predict_next_month()
    print(json.dumps(result))
