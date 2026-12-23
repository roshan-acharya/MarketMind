import json
import re
from pathlib import Path
import sys
sys.path.append(str(Path(__file__).resolve().parent))
from llm import run_llm

sys.path.append(str(Path(__file__).resolve().parent.parent))

from tools.weather_tool import weather_tool


def weather_node(state):

    try:
        state['current_pipeline'] ='weather'
        weather_data = weather_tool(state)


        prompt = f"""
You are a marketing analyst.

Analyze weather conditions for a business campaign.

Business:
{state["business_profile"]}

Campaign:
{state["campaign"]}


Weather Data:
{json.dumps(weather_data, indent=2)}


Generate marketing insights. along with google search keywords for the business campaign.

Return JSON only:

{{
    "weather_summary": "",
    "confidence_level": "", in probability terms (e.g., high, medium, low)
    "keywords": []  # List of 5 relevant keywords to search for the business campaign 1-2 words
    "impact": ""  # "Positive", "Negative", or "Neutral"
}}
"""



        weather_insight = run_llm(prompt)


        state["weather"] = {
            "raw_data": weather_data,
            "analysis": weather_insight
        }

        # --- regex-extract fields from weather_insight into their own state keys ---
        summary_match = re.search(r'"weather_summary"\s*:\s*"(.*?)"(?<!\\)', weather_insight, re.DOTALL)
        confidence_match = re.search(r'"confidence_level"\s*:\s*"(.*?)"(?<!\\)', weather_insight, re.DOTALL)
        keywords_match = re.search(r'"keywords"\s*:\s*\[(.*?)\]', weather_insight, re.DOTALL)

        impact_match = re.search(r'"impact"\s*:\s*"(.*?)"(?<!\\)', weather_insight, re.DOTALL)

        state["weather"] = {
    "raw_data": weather_data,
    "summary": summary_match.group(1).strip() if summary_match else "",
    "confidence": confidence_match.group(1).strip() if confidence_match else "",
    "impact": impact_match.group(1).strip() if impact_match else "Neutral",
    "keywords": (
        re.findall(r'"(.*?)"(?<!\\)', keywords_match.group(1))
        if keywords_match else []
    )
}

    except Exception as e:

        state["errors"].append(
            f"Weather node failed: {str(e)}"
        )


    return state