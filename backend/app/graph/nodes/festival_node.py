import json
from datetime import datetime
import sys
from pathlib import Path
sys.path.append(str(Path(__file__).resolve().parent))
from llm import run_llm

BASE = Path(__file__).resolve().parent / "festival_data"

def festival_checker_node(state):
    state['current_pipeline'] = 'festival'
    with open(str(BASE / "festivals.json"), "r", encoding="utf-8") as f:
        festival_data = json.load(f)
    print(festival_data)
    campaign_start = datetime.strptime(
        state["campaign"]["start_date"],
        "%Y-%m-%d"
    )

    campaign_end = datetime.strptime(
        state["campaign"]["end_date"],
        "%Y-%m-%d"
    )

    matched = []

    for festival in festival_data["festival_calendar"]:
        try:
            festival_start = datetime.strptime(
                festival["start_date"],
                "%Y-%m-%d"
            )

            festival_end = datetime.strptime(
                festival["end_date"],
                "%Y-%m-%d"
            )
        except ValueError:
            # Skip incomplete dates like "2027-02"
            continue

       
        if festival_start <= campaign_end and festival_end >= campaign_start:
            matched.append(festival)
        print(matched)

    ind = state['business_profile']['industry'].lower()
    data_items = {}
    if ind == "clothing":
        with open(str(BASE / "clothing.json"), "r", encoding="utf-8") as f:
            data_items = json.load(f)
    elif ind == "hotel":
        with open(str(BASE / "hotel.json"), "r", encoding="utf-8") as f:
            data_items = json.load(f)
    elif ind in ("travel", "travel agency"):
        with open(str(BASE / "travel_agency.json"), "r", encoding="utf-8") as f:
            data_items = json.load(f)
    elif ind == "food":
        with open(str(BASE / "food.json"), "r", encoding="utf-8") as f:
            data_items = json.load(f)

    # ---- Unwrap the sector key (e.g. "Clothing", "Hotel", "TravelAgency") ----
    sector_items = {}
    if data_items and isinstance(data_items, dict):
        vals = list(data_items.values())
        if vals:
            sector_items = vals[0]

    # ---- Extract items + confidence for each matched festival ----
    now = datetime.now()
    matched_with_items = []

    for festival in matched:
        name = festival["festival"]
        festival_start = datetime.strptime(festival["start_date"], "%Y-%m-%d")

        matched_with_items.append({
            "festival": name,
            "start_date": festival["start_date"],
            "end_date": festival["end_date"],
            "days_until": (festival_start - now).days,
            "items": sector_items.get(name, [])
        })
    
    
    state["festival"] = {
        "matched_festival": matched_with_items,
    }

    # No festivals match — skip LLM call entirely
    if not matched_with_items:
        state["festival"] = {
            "matched_festival": [],
            "festival_summary": "",
            "business_impact": "",
            "recommended_items": [],
            "days_remaining": None,
        }
        return state

    prompt = f"""
    You are a senior Festival Marketing Specialist with expertise in consumer behavior,
    seasonal demand, and festival-based marketing campaigns.

    Your task is to analyze the business profile, campaign details, and festival context.

    Business:
    {state["business_profile"]}

    Campaign:
    {state["campaign"]}

    Matched Festivals:
    {state["festival"]['matched_festival']}

    Instructions:
    1. Analyze how the festival(s) influence customer purchasing behavior.
    2. Use ONLY the provided festival items and confidence scores.
    3. Explain why these items are relevant to the business.
    4. Estimate the overall opportunity confidence.
    5. Recommend the highest-priority items for the campaign.
    6. Do NOT invent festivals or products.
    7. Return ONLY valid JSON.

    just create a market items given in festival. if there is no festival return empty json

    Return JSON in this format:

    {{
        "festival_summary": "",
        "business_impact": "",
        "recommended_items": [
            {{
                "item": "",
                "confidence": 0.0,
                "reason": ""
            }}  #top 4
        ],
    }}
    """

    festival_insight = run_llm(prompt)
    print(festival_insight)
    import re
    import ast

    summary_match = re.search(
        r'"festival_summary"\s*:\s*"([^"]*)"',
        festival_insight,
        re.DOTALL
    )

    impact_match = re.search(
        r'"business_impact"\s*:\s*"([^"]*)"',
        festival_insight,
        re.DOTALL
    )

    items_match = re.search(
        r'"recommended_items"\s*:\s*(\[[\s\S]*?\])',
        festival_insight,
        re.DOTALL
    )

    recommended_items = []

    if items_match:
        try:
            # Convert JSON array string to Python list
            recommended_items = ast.literal_eval(items_match.group(1))
        except Exception:
            recommended_items = []

    days_remaining = None
    if matched_with_items:
        festival_start = datetime.strptime(matched_with_items[0]["start_date"], "%Y-%m-%d")
        campaign_start = datetime.strptime(state["campaign"]["start_date"], "%Y-%m-%d")
        days_remaining = (festival_start - campaign_start).days

    state["festival"] = {
        "matched_festival" : matched_with_items,
        "festival_summary": summary_match.group(1).strip() if summary_match else "",
        "business_impact": impact_match.group(1).strip() if impact_match else "",
        "recommended_items": recommended_items[:4],
        "days_remaining": days_remaining,
    }

    return state