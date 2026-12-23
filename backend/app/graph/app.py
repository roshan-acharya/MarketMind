import json
import logging
from datetime import date
from typing import Any, Optional, List

from fastapi import FastAPI, HTTPException, Depends
from fastapi.responses import JSONResponse, StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlmodel import Session, select

from graph import graph
from database import Business, Campaign, get_session, init_db

logger = logging.getLogger(__name__)

app = FastAPI(title="MarketMind Campaign Report API", version="3.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    init_db()


NODE_ORDER = ["weather", "festival", "trend", "tourism", "campaign"]

NODE_LABELS = {
    "weather": "Checking {location} weather",
    "festival": "Scanning festival calendar",
    "trend": "Reading search trends",
    "tourism": "Reviewing tourism trends",
    "campaign": "Building your report",
}


def build_initial_state_from_db(business: Business, campaign: Campaign) -> dict:
    from datetime import datetime as dt
    start = dt.strptime(campaign.start_date, "%Y-%m-%d")
    end = dt.strptime(campaign.end_date, "%Y-%m-%d")
    duration_days = (end - start).days
    duration_label = f"{duration_days} days ({campaign.start_date} to {campaign.end_date})"
    product_names = [p.get("name", "") if isinstance(p, dict) else p for p in (business.products or [])]
    return {
        "business_profile": {
            "name": business.business_name,
            "industry": business.industry,
            "location": business.location,
            "products": business.products,           # full objects for the API
            "product_names": product_names,           # names only for the LLM prompt
            "target_customer": business.target_customer,
        },
        "campaign": {
            "start_date": campaign.start_date,
            "end_date": campaign.end_date,
            "objective": campaign.goal,
            "budget": campaign.budget,
            "promotion_type": campaign.promotion_type,
            "age_group": campaign.age_group or "",
            "gender": campaign.gender or "",
            "target_location": campaign.target_location or "",
            "customer_type": campaign.customer_type or "",
            "notes": campaign.notes,
        },
        "duration": duration_label,
        "weather": {},
        "festival": {"festival_summary": "", "business_impact": "", "recommended_items": []},
        "tourism": {},
        "trends": {},
        "campaign_report": {},
        "errors": [],
        "current_pipeline": None,
    }


def compile_final_report(state: dict) -> dict:
    llm = state.get("campaign_report", {})

    score_val = llm.get("market_opportunity_score")
    opportunity = "High" if score_val and score_val > 70 else "Medium" if score_val and score_val > 40 else ""

    sb = llm.get("score_breakdown", {}) or {}
    sb_labels_map = [
        ("festival_impact", "Festival Impact"),
        ("trend_impact", "Trend Impact"),
        ("weather_impact", "Weather Impact"),
        ("audience_match", "Audience Match"),
    ]
    score_breakdown_arr = []
    if isinstance(sb, dict):
        for key, label in sb_labels_map:
            score_breakdown_arr.append({
                "label": label,
                "value": sb.get(key, 0) or 0,
                "color": "#0a0a0a",
            })
        score_breakdown_arr.sort(key=lambda x: x["value"], reverse=True)
        sb_opacities = [1.0, 0.6, 0.35, 0.15]
        for i, item in enumerate(score_breakdown_arr):
            opacity = sb_opacities[i] if i < len(sb_opacities) else 0.1
            item["color"] = f"rgba(10, 10, 10, {opacity})"

    w = llm.get("weather", {}) or {}
    temp_c = w.get("temp_c")
    temp_str = f"{temp_c}°C" if temp_c is not None else ""

    f = llm.get("festival", {}) or {}

    t = llm.get("trend", {}) or {}
    change_pct = t.get("change_pct")
    change_str = ""
    if change_pct is not None:
        change_str = f"+{change_pct}%" if change_pct >= 0 else f"{change_pct}%"

    trend_state = state.get("trends", {}) or {}
    trend_series = trend_state.get("series", [])
    flat_series = []
    for s_entry in trend_series:
        data = s_entry.get("data", [])
        if data:
            flat_series = data
            break

    platforms_raw = llm.get("platform_recommendation", []) or []
    platform_colors = {"TikTok": "#0a0a0a", "Facebook": "#525252", "Instagram": "#a3a3a3"}
    platforms_arr = []
    for p in platforms_raw:
        name = p.get("platform", "")
        platforms_arr.append({
            "name": name,
            "value": p.get("percent", 0),
            "color": platform_colors.get(name, "#737373"),
        })

    budget_items = llm.get("budget_allocation", []) or []
    budget_arr = []
    for b in budget_items:
        budget_arr.append({
            "label": b.get("category", ""),
            "value": b.get("amount", 0),
            "color": "#737373",
        })

    cc = llm.get("content_calendar", []) or []
    timeline = []
    for e in cc:
        timeline.append({"day": e.get("day_label", ""), "title": e.get("hook", "")})

    first_reel = None
    for e in cc:
        if e.get("content_type") == "Reel":
            vs = e.get("video_structure", {}) or {}
            structure = []
            if isinstance(vs, dict):
                for t_label, title in vs.items():
                    structure.append({"time": t_label, "title": title})
            reel_duration = ""
            if structure:
                reel_duration = f"{len(structure) * 5} seconds"
            first_reel = {
                "idea": e.get("hook", ""),
                "hook": e.get("hook", ""),
                "structure": structure,
                "duration": reel_duration,
                "cta": e.get("cta", ""),
                "caption": e.get("caption", ""),
                "hashtags": [],
            }
            break

    prods = llm.get("recommended_products", []) or []
    first_product = prods[0] if prods else {}

    campaign_dict = state.get("campaign", {}) or {}
    biz = state.get("business_profile", {}) or {}

    promotion_type = campaign_dict.get("promotion_type", "")

    festival_name = llm.get("festival", {}).get("name", "") or ""
    trend_term = llm.get("trend", {}).get("term", "") or ""
    campaign_name = ""
    if festival_name:
        campaign_name = f"{festival_name} {campaign_dict.get('objective', '')} Campaign"
    elif trend_term:
        campaign_name = f"{trend_term} {campaign_dict.get('objective', '')} Campaign"
    elif biz.get("name"):
        campaign_name = f"{biz['name']} {campaign_dict.get('objective', '')} Campaign"

    recommended_products_arr = []
    for p in prods:
        recommended_products_arr.append({
            "rank": p.get("rank", 0),
            "name": p.get("product_name", ""),
            "demand": p.get("demand", ""),
            "trend": p.get("trend", ""),
            "reason": p.get("reason", ""),
        })

    content_calendar_arr = []
    for e in cc:
        vs = e.get("video_structure", {}) or {}
        structure = []
        if isinstance(vs, dict):
            for t_label, title in vs.items():
                structure.append({"time": t_label, "title": title})
        content_calendar_arr.append({
            "dayLabel": e.get("day_label", ""),
            "type": e.get("content_type", ""),
            "product": e.get("featured_product", ""),
            "hook": e.get("hook", ""),
            "caption": e.get("caption", ""),
            "cta": e.get("cta", ""),
            "structure": structure,
        })

    trend_direction = t.get("direction", "")
    trend_arrow = {"up": "↑", "down": "↓", "flat": "→"}.get(trend_direction, "→")

    return {
        "name": campaign_name,
        "objective": campaign_dict.get("objective", ""),
        "duration": f"{state.get('duration', 7)} days",
        "priority": llm.get("priority", ""),
        "confidence": llm.get("confidence_score", 0) or 0,
        "opportunity": opportunity,
        "score": score_val or 0,
        "scoreBreakdown": score_breakdown_arr,
        "weather": {
            "temp": temp_str,
            "condition": w.get("condition", ""),
            "impact": w.get("impact", ""),
        },
        "festival": {
            "name": f.get("name", ""),
            "daysRemaining": f.get("days_remaining"),
            "demand": f.get("impact", ""),
        },
        "trend": {
            "keyword": t.get("term", ""),
            "change": change_str,
            "direction": trend_direction,
            "arrow": trend_arrow,
            "series": flat_series,
        },
        "recommendedProduct": {
            "name": first_product.get("product_name", ""),
            "reason": first_product.get("reason", ""),
        },
        "recommendedProducts": recommended_products_arr,
        "platforms": platforms_arr,
        "budget": {"total": sum(b.get("amount", 0) for b in budget_items), "items": budget_arr},
        "timeline": timeline,
        "reasons": llm.get("explainable_reasons", []),
        "contentCalendar": content_calendar_arr,
        "businessName": biz.get("name", ""),
        "location": biz.get("location", ""),
        "promotionType": promotion_type,
        "reel": first_reel or {},
    }


def sse(data: dict) -> str:
    return f"data: {json.dumps(data)}\n\n"


# --------------------------------------------------------------------------- #
# Business CRUD
# --------------------------------------------------------------------------- #

class BusinessCreate(BaseModel):
    business_name: str
    category: str
    industry: str
    location: str
    products: List[dict[str, Any]] = Field(default_factory=list)
    target_customer: str = ""
    description: str = ""
    price_range: str = ""
    facebook_url: str = ""
    instagram_handle: str = ""
    tiktok_handle: str = ""
    website: str = ""


@app.post("/businesses")
def create_business(payload: BusinessCreate, session: Session = Depends(get_session)):
    db_business = Business(**payload.dict())
    session.add(db_business)
    session.commit()
    session.refresh(db_business)
    return db_business


@app.get("/businesses/{business_id}")
def get_business(business_id: str, session: Session = Depends(get_session)):
    business = session.get(Business, business_id)
    if not business:
        raise HTTPException(404, "Business not found")
    return business


# --------------------------------------------------------------------------- #
# Campaign CRUD
# --------------------------------------------------------------------------- #

class CampaignCreate(BaseModel):
    business_id: str
    goal: str
    start_date: str
    end_date: str
    budget: int
    promotion_type: Optional[str] = None
    age_group: str = ""
    gender: str = ""
    target_location: str = ""
    customer_type: str = ""
    notes: Optional[str] = None


@app.post("/campaigns")
def create_campaign(payload: CampaignCreate, session: Session = Depends(get_session)):
    if not session.get(Business, payload.business_id):
        raise HTTPException(404, "Business not found — create the business profile first")
    db_campaign = Campaign(**payload.dict(), status="draft")
    session.add(db_campaign)
    session.commit()
    session.refresh(db_campaign)
    return db_campaign


@app.get("/campaigns")
def list_campaigns(business_id: str, session: Session = Depends(get_session)):
    return session.exec(
        select(Campaign).where(Campaign.business_id == business_id).order_by(Campaign.created_at.desc())
    ).all()


@app.get("/campaigns/{campaign_id}")
def get_campaign(campaign_id: str, session: Session = Depends(get_session)):
    campaign = session.get(Campaign, campaign_id)
    if not campaign:
        raise HTTPException(404, "Campaign not found")
    return campaign


@app.delete("/campaigns/{campaign_id}")
def delete_campaign(campaign_id: str, session: Session = Depends(get_session)):
    campaign = session.get(Campaign, campaign_id)
    if not campaign:
        raise HTTPException(404, "Campaign not found")
    session.delete(campaign)
    session.commit()
    return {"deleted": True, "campaign_id": campaign_id}


# --------------------------------------------------------------------------- #
# Legacy sync endpoint (unchanged)
# --------------------------------------------------------------------------- #

class BusinessProfileIn(BaseModel):
    name: str
    industry: str
    location: str
    products: list[str] = Field(default_factory=list)
    target_customer: str


class CampaignIn(BaseModel):
    start_date: date
    end_date: date
    objective: str
    budget: int = Field(gt=0)
    promotion_type: Optional[str] = None
    notes: Optional[str] = None


class CampaignReportRequest(BaseModel):
    business_profile: BusinessProfileIn
    campaign: CampaignIn


def build_initial_state(payload: CampaignReportRequest) -> dict:
    bp = payload.business_profile.model_dump()
    c = payload.campaign.model_dump(mode="json")
    duration_days = (payload.campaign.end_date - payload.campaign.start_date).days
    duration_label = f"{duration_days} days ({payload.campaign.start_date} to {payload.campaign.end_date})"
    return {
        "business_profile": bp,
        "campaign": c,
        "duration": duration_label,
        "weather": {},
        "festival": {"festival_summary": "", "business_impact": "", "recommended_items": []},
        "tourism": {},
        "trends": {},
        "campaign_report": {},
        "errors": [],
        "current_pipeline": None,
    }


@app.post("/campaign-report")
def create_campaign_report(payload: CampaignReportRequest):
    state = build_initial_state(payload)
    try:
        final_state = graph.invoke(state)
    except Exception as exc:
        logger.exception("Pipeline execution failed")
        raise HTTPException(status_code=500, detail=f"Pipeline failed: {exc}") from exc
    report = final_state.get("campaign_report")
    if not report:
        raise HTTPException(status_code=500, detail="Pipeline completed but produced no campaign_report")
    errors = final_state.get("errors") or []
    if errors:
        logger.warning("Pipeline completed with non-fatal errors: %s", errors)
    return JSONResponse(content=report)


# --------------------------------------------------------------------------- #
# Legacy streaming endpoint — POST (used by demo flow without DB)
# --------------------------------------------------------------------------- #

@app.post("/campaign-report/stream")
async def stream_campaign_report(payload: CampaignReportRequest):
    initial_state = build_initial_state(payload)
    location = payload.business_profile.location

    async def event_stream():
        state_so_far = dict(initial_state)
        first_node = NODE_ORDER[0]
        yield sse({
            "step": first_node,
            "status": "start",
            "label": NODE_LABELS[first_node].format(location=location),
        })

        try:
            async for update in graph.astream(initial_state, stream_mode="updates"):
                for node_name, node_output in update.items():
                    state_so_far.update(node_output)

                    if node_name == "campaign":
                        report = compile_final_report(state_so_far)
                        yield sse({
                            "step": node_name,
                            "status": "complete",
                            "label": NODE_LABELS[node_name],
                            "data": report,
                        })
                    else:
                        yield sse({
                            "step": node_name,
                            "status": "complete",
                            "label": NODE_LABELS[node_name].format(location=location),
                        })
                        idx = NODE_ORDER.index(node_name)
                        if idx + 1 < len(NODE_ORDER):
                            next_node = NODE_ORDER[idx + 1]
                            yield sse({
                                "step": next_node,
                                "status": "start",
                                "label": NODE_LABELS[next_node].format(location=location),
                            })
        except Exception as e:
            logger.exception("Streaming pipeline failed")
            yield sse({"step": "error", "status": "error", "error": str(e)})

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


# --------------------------------------------------------------------------- #
# New: Streaming endpoint — GET, DB-backed, persists as it goes
# --------------------------------------------------------------------------- #

@app.get("/campaigns/{campaign_id}/analyze/stream")
async def analyze_campaign_stream(campaign_id: str, session: Session = Depends(get_session)):
    campaign = session.get(Campaign, campaign_id)
    if not campaign:
        raise HTTPException(404, "Campaign not found")
    business = session.get(Business, campaign.business_id)
    if not business:
        raise HTTPException(404, "Business not found")

    initial_state = build_initial_state_from_db(business, campaign)
    location = business.location

    async def event_stream():
        campaign.status = "analyzing"
        session.add(campaign)
        session.commit()

        state_so_far = dict(initial_state)
        first_node = NODE_ORDER[0]
        yield sse({
            "step": first_node,
            "status": "start",
            "label": NODE_LABELS[first_node].format(location=location),
        })

        try:
            async for update in graph.astream(initial_state, stream_mode="updates"):
                for node_name, node_output in update.items():
                    state_so_far.update(node_output)

                    if node_name == "campaign":
                        report = compile_final_report(state_so_far)
                        campaign.report = report
                        campaign.status = "complete"
                        campaign.report = report
                        session.add(campaign)
                        session.commit()
                        yield sse({
                            "step": node_name,
                            "status": "complete",
                            "label": NODE_LABELS[node_name],
                            "data": report,
                        })
                    else:
                        yield sse({
                            "step": node_name,
                            "status": "complete",
                            "label": NODE_LABELS[node_name].format(location=location),
                        })
                        idx = NODE_ORDER.index(node_name)
                        if idx + 1 < len(NODE_ORDER):
                            next_node = NODE_ORDER[idx + 1]
                            yield sse({
                                "step": next_node,
                                "status": "start",
                                "label": NODE_LABELS[next_node].format(location=location),
                            })
        except Exception as e:
            logger.exception("Streaming pipeline failed")
            campaign.status = "error"
            session.add(campaign)
            session.commit()
            yield sse({"step": "error", "status": "error", "error": str(e)})

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@app.get("/health")
def health():
    return {"status": "ok"}
