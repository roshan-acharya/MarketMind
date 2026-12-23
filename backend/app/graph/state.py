from typing import TypedDict, Dict, List, Any


class MarketMindState(TypedDict):

    business_profile: Dict[str, Any]
    campaign: Dict[str, Any]
    weather: Dict[str, Any]
    festival: Dict[str, Any]
    tourism: Dict[str, Any]
    trends: Dict[str, Any]
    campaign_report: Dict[str, Any]
    errors: List[str]
    current_pipeline: str
    duration: str