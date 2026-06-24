from fastapi import APIRouter, Query
from pydantic import BaseModel

from app.services.trend_analyzer import trend_analyzer
from app.services.viral_parser import viral_parser

router = APIRouter(prefix="/trends", tags=["趋势分析"])


class ParseVideoRequest(BaseModel):
    url: str


@router.get("/categories")
def get_trending_categories():
    """Get all trending content categories with hot scores."""
    return {
        "categories": trend_analyzer.get_hot_categories(),
    }


@router.get("/hot")
def get_hot_trends():
    """Get current hot trends summary."""
    categories = trend_analyzer.get_hot_categories()
    rising = trend_analyzer.get_rising_topics()
    bgm_trends = trend_analyzer.data.get("bgm_trends", [])
    hook_types = trend_analyzer.data.get("hook_types", [])

    return {
        "hot_categories": categories,
        "rising_topics": rising[:6],
        "bgm_trends": bgm_trends,
        "hook_types": hook_types,
        "updated_at": "simulated",  # in production: real timestamp
    }


@router.get("/rising")
def get_rising_topics():
    """Hotspot early warning radar — topics rising but not yet peaked."""
    topics = trend_analyzer.get_rising_topics()
    return {
        "rising_topics": topics,
        "urgent_count": sum(1 for t in topics if t["urgency"] == "urgent"),
        "total_count": len(topics),
    }


@router.get("/templates")
def get_templates(category: str = Query(None, description="Filter by category ID")):
    """Get viral formula templates, optionally filtered by category."""
    templates = trend_analyzer.get_templates_by_category(category)
    return {
        "templates": templates,
        "total": len(templates),
    }


@router.get("/recommend")
def get_recommendation():
    """Get an AI-recommended topic combination for high viral potential."""
    return {
        "recommendation": trend_analyzer.recommend_topic_combination(),
        "note": "基于当前趋势数据和爆款模板的智能推荐",
    }


@router.post("/parse")
def parse_viral_video(req: ParseVideoRequest):
    """Analyze a Douyin/TikTok viral video and break down its formula."""
    return {
        "result": viral_parser.parse(req.url),
        "note": "原型演示 — 展示爆款拆解反推的完整能力。生产环境将对接真实爬虫引擎。",
    }
