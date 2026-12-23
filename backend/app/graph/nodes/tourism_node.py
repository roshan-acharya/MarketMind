import json
import re
from pathlib import Path
import sys
sys.path.append(str(Path(__file__).resolve().parent))
from llm import run_llm
from datetime import datetime

sys.path.append(str(Path(__file__).resolve().parent.parent))

from tools.weather_tool import weather_tool


def tourist_node(state):
    try:
        state['current_pipeline'] ='tourism'
        start_date = state["campaign"]["start_date"]
    

        start_month = datetime.strptime(start_date, "%Y-%m-%d").strftime("%B").lower()

    
        with open("./nodes/festival_data/tourism.json", "r", encoding="utf-8") as f:
            tourism_data = json.load(f)
  
        monthly_data = tourism_data.get(start_month, {})
        campaign_year = str(datetime.strptime(start_date, "%Y-%m-%d").year)
        visitor_count = monthly_data.get(campaign_year, list(monthly_data.values())[-1] if monthly_data else 0)

        all_visitors = []
        for month_name, month_info in tourism_data.items():
            if isinstance(month_info, dict):
                all_visitors.extend(month_info.values())
        avg_visitors = sum(all_visitors) / len(all_visitors) if all_visitors else 0

        if visitor_count > avg_visitors * 1.1:
            impact = "Positive"
        elif visitor_count < avg_visitors * 0.9:
            impact = "Negative"
        else:
            impact = "Neutral"

        state['tourism']={
            "tourism_data": tourism_data[start_month],
            "month": start_month.capitalize(),
            "visitor_count": visitor_count,
            "impact": impact,
        }
        
    except Exception as e:

        state["errors"].append(
            f"Tourism node failed: {str(e)}"
        )



    return state