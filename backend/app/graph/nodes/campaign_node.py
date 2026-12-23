import json
import re
import logging
from datetime import datetime
from typing import Optional
import sys
from pathlib import Path
sys.path.append(str(Path(__file__).resolve().parent))
from llm import run_llm

logger = logging.getLogger(__name__)


# --------------------------------------------------------------------------- #
# Regex extraction helpers
# --------------------------------------------------------------------------- #

def _strip_fences(raw: str) -> str:
    raw = raw.strip()
    raw = re.sub(r"^```(?:json)?\s*", "", raw)
    raw = re.sub(r"\s*```$", "", raw)
    return raw.strip()


def _find_balanced(raw: str, start_idx: int) -> str:
    """
    Given the index of an opening '{' or '[', walk forward counting bracket
    depth (respecting quoted strings and escapes) and return the full
    balanced substring. Plain regex (`.*?`) breaks on nested structures
    like content_calendar's video_structure sub-object or a list of
    product/budget dicts — it stops at the FIRST closing bracket, which is
    usually inside the first nested object, not the end of the array.
    """
    open_ch = raw[start_idx]
    close_ch = "}" if open_ch == "{" else "]"
    depth = 0
    in_string = False
    escape = False
    for i in range(start_idx, len(raw)):
        ch = raw[i]
        if in_string:
            if escape:
                escape = False
            elif ch == "\\":
                escape = True
            elif ch == '"':
                in_string = False
        else:
            if ch == '"':
                in_string = True
            elif ch == open_ch:
                depth += 1
            elif ch == close_ch:
                depth -= 1
                if depth == 0:
                    return raw[start_idx:i + 1]
    return raw[start_idx:]  # unterminated — return what we have


def _extract_field(raw: str, key: str) -> Optional[str]:
    """
    Locate `"key":` via regex, then bracket-balance to pull out the full
    value that follows (string, number, object, or array).
    """
    m = re.search(rf'"{re.escape(key)}"\s*:\s*', raw)
    if not m:
        return None
    val_start = m.end()
    while val_start < len(raw) and raw[val_start] in " \t\r\n":
        val_start += 1
    if val_start >= len(raw):
        return None
    ch = raw[val_start]
    if ch in "{[":
        return _find_balanced(raw, val_start)
    if ch == '"':
        m2 = re.match(r'"(?:[^"\\]|\\.)*"', raw[val_start:], re.DOTALL)
        return m2.group(0) if m2 else None
    m2 = re.match(r'[^,\}\]\n]+', raw[val_start:])
    return m2.group(0).strip() if m2 else None


def _regex_extract(raw: str) -> dict:
    """
    Primary extraction path: locate each top-level field with regex,
    isolate its value with bracket-balancing where needed, then json.loads
    just that isolated chunk. Handles nested arrays-of-objects
    (recommended_products, platform_recommendation, budget_allocation,
    content_calendar) correctly, unlike a flat `re.findall(r'"(.*?)"', ...)`.
    """
    def get_json(key, default):
        chunk = _extract_field(raw, key)
        if chunk is None:
            return default
        try:
            return json.loads(chunk)
        except json.JSONDecodeError:
            logger.warning("campaign_node: failed to parse field %r, using default", key)
            return default

    return {
        "market_opportunity_score": get_json("market_opportunity_score", 0),
        "score_breakdown": get_json("score_breakdown", {
            "festival_impact": 0, "trend_impact": 0, "weather_impact": 0, "audience_match": 0,
        }),
        "confidence_score": get_json("confidence_score", 0),
        "priority": get_json("priority", "Low"),
        "weather": get_json("weather", {"temp_c": None, "condition": "", "impact": "Neutral"}),
        "festival": get_json("festival", {"name": "", "days_remaining": None, "impact": "None"}),
        "trend": get_json("trend", {"term": "", "change_pct": 0, "direction": "flat"}),
        "holidays": get_json("holidays", {"upcoming": []}),
        "recommended_products": get_json("recommended_products", []),
        "platform_recommendation": get_json("platform_recommendation", []),
        "budget_allocation": get_json("budget_allocation", []),
        "content_calendar": get_json("content_calendar", []),
        "explainable_reasons": get_json("explainable_reasons", []),
    }


def _parse_report(raw: str) -> dict:
    cleaned = _strip_fences(raw)
    try:
        return _regex_extract(cleaned)
    except Exception:
        logger.warning("campaign_node: regex extraction failed, falling back to json.loads")
        return json.loads(cleaned)


_DEFAULT_REPORT = {
    "market_opportunity_score": 0,
    "score_breakdown": {
        "festival_impact": 0, "trend_impact": 0, "weather_impact": 0, "audience_match": 0,
    },
    "confidence_score": 0,
    "priority": "Low",
    "weather": {"temp_c": None, "condition": "", "impact": "Neutral"},
    "festival": {"name": "", "days_remaining": None, "impact": "None"},
    "trend": {"term": "", "change_pct": 0, "direction": "flat"},
    "holidays": {"upcoming": []},
    "recommended_products": [],
    "platform_recommendation": [],
    "budget_allocation": [],
    "content_calendar": [],
    "explainable_reasons": [],
}


def _with_defaults(report: dict) -> dict:
    merged = json.loads(json.dumps(_DEFAULT_REPORT))  # deep copy
    for key, val in (report or {}).items():
        if isinstance(val, dict) and isinstance(merged.get(key), dict):
            merged[key].update(val)
        else:
            merged[key] = val
    return merged


# --------------------------------------------------------------------------- #
# Node
# --------------------------------------------------------------------------- #

def campaign_node(state):
    state['current_pipeline'] = 'campaign'

    prompt = f"""
        You are a marketing analyst generating a structured campaign opportunity
report for a local business. Use ONLY the data provided below — do not
invent festivals, statistics, or trends that are not present in the input.

BUSINESS PROFILE:
{json.dumps({k: v for k, v in state['business_profile'].items() if k != 'products'}, indent=2)}
Products: {state['business_profile'].get('product_names', [])}

CAMPAIGN:
{state['campaign']}

TARGET CUSTOMER:
Base profile: {state['business_profile'].get('target_customer', 'Not specified')}
Campaign-specific: age {state['campaign'].get('age_group', '')}, {state['campaign'].get('gender', '')}, located in {state['campaign'].get('target_location', '')}, type: {state['campaign'].get('customer_type', '')}
Additional context from business: {state['campaign'].get('notes', 'None provided')}

WEATHER INSIGHT:
{state['weather']}

FESTIVAL INSIGHT:
{state['festival']}

TOURISM DATA (yearly visitor counts in month):
{state['tourism']}

TREND INSIGHT:
{state['trends']}

TASK:
Produce a single JSON object with EXACTLY this shape (types must match):

{{
  "market_opportunity_score": <int 0-100>,
  "score_breakdown": {{
    "festival_impact": <int, 0 if no festival data>,
    "trend_impact": <int>,
    "weather_impact": <int>,
    "audience_match": <int, how well TARGET CUSTOMER (base profile + campaign-specific + additional context) aligns with market signals>
  }},
  "confidence_score": <int 0-100>,
  "priority": "High" | "Medium" | "Low",
  "weather": {{
    "temp_c": <int, representative/average temp for the campaign window>,
    "condition": <short string, e.g. "Rainy", "Clear", "Humid">,
    "impact": "Positive" | "Neutral" | "Negative"
  }},
  "festival": {{
    "name": <string, "" if none in input data>,
    "days_remaining": <int or null>,
    "impact": "High" | "Medium" | "Low" | "None"
  }},
  "trend": {{
    "term": <the single strongest breakout term from trends input>,
    "change_pct": <int, approximate % growth pulled from breakout_trends text>,
    "direction": "up" | "down"
  }},
  "holidays": {{
    "upcoming": [<strings, only if present in festival/campaign data, else empty list>]
  }},
  "recommended_products": [
    {{
      "rank": <int>,
      "product_name": <string>,
      "demand": "High" | "Medium" | "Low",
      "reason": <short string tied to trend/weather data>,
      "trend": "up" | "down" | "flat"
    }}
    // 2-5 items, ranked by opportunity
  ],
  "platform_recommendation": [
    {{ "platform": <string>, "percent": <int> }}
    // percentages should sum to 100
  ],
  "budget_allocation": [

  {{

    "category": <string>,

    "amount": <int>,

    "percentage": <int>,

        "reason": <short explanation>
        }}

],

  "content_calendar": [
    {{
      "day_label": <string, e.g. "Day 1">,
      "week": <int or null>,
      "content_type": <string, e.g. "Reel", "Carousel", "Story">,
      "featured_product": <string>,
      "hook": <short scroll-stopping opening line>,
      "video_structure": {{
        "0-3s": <string>,
        "3-10s": <string>,
        "10-15s": <string>
      }},
      "caption": <string>,
      "cta": <string>
    }}
    // 3-6 entries spread across the campaign window
  ],
  "explainable_reasons": [
    <string>
    // 3-5 short, plain-language reasons grounded in the input data
  ]
}}

Rules:
- If festival data is empty/missing (as flagged above), set "festival.name" to
  "" , "festival.days_remaining" to null, "festival.impact" to "None", set
  "score_breakdown.festival_impact" to 0, and instead lean the narrative and
  score_breakdown on weather + trend + TARGET CUSTOMER signals (base profile, campaign-specific audience, and additional context all factored in).
- budget_allocation amounts must be drawn from campaign.budget ({state['campaign']['budget']}).
- All numeric fields must be plain integers (no % signs, no currency symbols).
- Output ONLY the JSON object. No markdown fences, no commentary, no preamble.
- generate content calender for {state['duration']}

IMPORTANT:

budget_allocation is a financial breakdown of WHERE the campaign money is spent.

It is NOT a marketing recommendation.

The amounts must be mathematically derived from:

1. campaign.budget

2. platform_recommendation

3. content_calendar

4. recommended_products

5. campaign duration

The allocation should resemble how a real digital marketing agency prepares media spending.

The largest share should usually go to paid advertising.

Content Production is a supporting cost.

The final output should be suitable for rendering as a donut chart exactly like:

Total Budget: NPR 10,000

TikTok Ads ........ NPR 5,000

Facebook Ads ...... NPR 3,000

Content Production  NPR 2,000

where the category names, percentages and amounts are internally consistent and sum exactly to the campaign budget.
        """

    response = run_llm(prompt)

    print(response)

    # --- parse LLM output and populate state['campaign_report'] ---
    try:
        report = _parse_report(response)
        state['campaign_report'] = _with_defaults(report)
    except Exception as exc:
        logger.exception("campaign_node: failed to parse LLM response")
        state.setdefault('errors', []).append(
            f"campaign_node: {type(exc).__name__}: {exc}"
        )
        state['campaign_report'] = _with_defaults({})

    return state