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

def cluster_behavior():
    url: str = os.getenv("SUPABASE_URL")
    key: str = os.getenv("SUPABASE_KEY")

    if not url or not key:
        return {"behavior": "Moderate Spender", "message": "Demo Mode (API keys missing)"}

    supabase: Client = create_client(url, key)

    try:
        response = supabase.table('transactions').select('date, amount').execute()
        data = response.data
    except Exception as e:
        return {"behavior": "Moderate Spender", "message": f"Demo Mode (Supabase Error: {str(e)})"}

    if not data:
        return {"behavior": "Moderate Spender", "message": "No data found"}

    df = pd.DataFrame(data)
    df['date'] = pd.to_datetime(df['date'], format='ISO8601')
    df['month'] = df['date'].dt.to_period('M')

    monthly_totals = df.groupby('month')['amount'].sum().reset_index()
    avg_expense = monthly_totals['amount'].mean()

    if avg_expense < 20000:
        behavior = "Saver"
    elif avg_expense < 50000:
        behavior = "Moderate Spender"
    else:
        behavior = "Heavy Spender"

    return {"behavior": behavior}

if __name__ == "__main__":
    result = cluster_behavior()
    print(json.dumps(result))
