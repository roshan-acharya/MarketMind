import json
import re
from pathlib import Path
import sys
sys.path.append(str(Path(__file__).resolve().parent))
from llm import run_llm

sys.path.append(str(Path(__file__).resolve().parent.parent))

from tools.related_query_tool import get_related_queries


def trend_node(state):
   
    state['current_pipeline'] = 'trend'
    try:
        keys=[]
 

        for key in state['weather']['keywords']:
            trends = get_related_queries(query=key)
            keys.append(trends)

 

        prompt = f"""

        Analyze the following Google Trends data.

        Business:
        {state["business_profile"]}

        Campaign:
        {state["campaign"]}

        Google Trends:
        {keys}

        Instructions:

        1. Analyze ONLY the provided trend data.
        2. Identify the dominant content themes.
        3. Group similar keywords into broader market trends.
        4. Explain what consumers currently care about.
        5. Identify breakout opportunities.
        6. Suggest content themes and campaign ideas.
        7. Do not invent keywords.
        8. Return JSON only.

        Return:

        {{
            "trend_summary": "",
            "consumer_interests": [
                ""
            ],
            "breakout_trends": [
                ""
            ],
            "content_topics": [
                ""
            ],
            "headline_trend": {{
                "term": "",
                "change_pct": 0,
                "direction": "up"
            }}
        }}
        """

        response = run_llm(prompt)

        summary_match = re.search(r'"trend_summary"\s*:\s*"(.*?)"(?<!\\)', response, re.DOTALL)
        interests_match = re.search(r'"consumer_interests"\s*:\s*\[(.*?)\]', response, re.DOTALL)
        breakout_match = re.search(r'"breakout_trends"\s*:\s*\[(.*?)\]', response, re.DOTALL)
        topics_match = re.search(r'"content_topics"\s*:\s*\[(.*?)\]', response, re.DOTALL)
       
      
        state["trends"] = {
        "summary": summary_match.group(1).strip() if summary_match else "",
        "consumer_interests": (
            re.findall(r'"(.*?)"(?<!\\)', interests_match.group(1))
            if interests_match else []
        ),
        "breakout_trends": (
            re.findall(r'"(.*?)"(?<!\\)', breakout_match.group(1))
            if breakout_match else []
        ),
        "content_topics": (
            re.findall(r'"(.*?)"(?<!\\)', topics_match.group(1))
            if topics_match else []
        )
}

    except Exception as e:
        state.setdefault('errors', []).append(
            f"Trend node failed: {str(e)}"
        )

    return state