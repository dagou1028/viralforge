"""
Trend Analyzer — Core engine for trending analysis + hotspot early warning radar.
"""
import json
import random
from pathlib import Path
from datetime import datetime, timedelta

DATA_DIR = Path(__file__).parent.parent / "data"


class TrendAnalyzer:
    def __init__(self):
        with open(DATA_DIR / "trending_templates.json", "r", encoding="utf-8") as f:
            self.data = json.load(f)

    def get_hot_categories(self, limit: int = 8) -> list:
        """Get currently hot content categories ranked by hot_score."""
        categories = []
        for key, cat in self.data["categories"].items():
            categories.append({
                "id": key,
                "name": cat["name"],
                "icon": cat["icon"],
                "hot_score": cat["hot_score"],
                "trend_direction": cat["trend_direction"],
                "template_count": len(cat["templates"]),
            })
        categories.sort(key=lambda x: x["hot_score"], reverse=True)
        return categories[:limit]

    def get_rising_topics(self) -> list:
        """Hotspot early warning radar — topics on the rise but not yet peaked."""
        topics = self.data.get("rising_topics", [])
        # Add simulated "predicted peak" date
        now = datetime.utcnow()
        enriched = []
        for t in topics:
            peak_date = now + timedelta(days=t.get("predicted_peak_days", 7))
            # Determine urgency level
            days = t["predicted_peak_days"]
            if days <= 7:
                urgency = "urgent"
                urgency_label = "🔥 即将爆发"
            elif days <= 14:
                urgency = "soon"
                urgency_label = "📈 快速上升"
            else:
                urgency = "watch"
                urgency_label = "👀 值得关注"

            enriched.append({
                **t,
                "predicted_peak": peak_date.isoformat(),
                "urgency": urgency,
                "urgency_label": urgency_label,
                "growth_label": f"+{t['growth_rate']}%",
            })
        enriched.sort(key=lambda x: x["growth_rate"], reverse=True)
        return enriched

    def get_templates_by_category(self, category_id: str = None) -> list:
        """Get viral formula templates, optionally filtered by category."""
        templates = []
        categories_to_check = (
            [category_id] if category_id else list(self.data["categories"].keys())
        )
        for cat_id in categories_to_check:
            if cat_id in self.data["categories"]:
                cat = self.data["categories"][cat_id]
                for tmpl in cat["templates"]:
                    templates.append({
                        **tmpl,
                        "category_id": cat_id,
                        "category_name": cat["name"],
                        "category_icon": cat["icon"],
                    })
        return templates

    def recommend_topic_combination(self) -> dict:
        """Generate a recommended 'high-potential' topic combination."""
        # Pick a random hot category
        hot_cats = [c for c in self.get_hot_categories() if c["trend_direction"] == "up"]
        if not hot_cats:
            hot_cats = self.get_hot_categories()

        cat = random.choice(hot_cats)
        templates = self.get_templates_by_category(cat["id"])
        template = random.choice(templates) if templates else None

        # Pick a random hook type
        hook = random.choice(self.data["hook_types"])

        # Pick a trending BGM
        hot_bgms = [b for b in self.data["bgm_trends"] if b["trend"] == "hot"]
        bgm = random.choice(hot_bgms) if hot_bgms else random.choice(self.data["bgm_trends"])

        # Find a rising topic in this category
        category_map = {
            "comedy": "搞笑", "knowledge": "知识", "food": "美食",
            "beauty": "美妆时尚", "tech": "科技数码", "pets": "萌宠",
            "vlog": "生活Vlog", "story": "剧情短片"
        }
        matching_topics = [
            t for t in self.data["rising_topics"]
            if t["category"] == cat["id"]
        ]
        rising_topic = matching_topics[0] if matching_topics else None

        return {
            "category": {"id": cat["id"], "name": cat["name"], "icon": cat["icon"]},
            "template": template,
            "hook": hook,
            "bgm": bgm,
            "rising_topic": rising_topic,
            "predicted_viral_score": random.randint(70, 95),
            "reason": self._generate_recommendation_reason(cat, template, hook, rising_topic),
        }

    def _generate_recommendation_reason(self, cat, template, hook, rising_topic) -> str:
        parts = [f"{cat['name']}品类当前热度{cat.get('hot_score','高')}，属于热门赛道"]
        if rising_topic:
            parts.append(
                f"话题「{rising_topic['topic']}」正在快速上升（+{rising_topic['growth_rate']}%），"
                f"预计{rising_topic['predicted_peak_days']}天内达到峰值"
            )
        if template:
            parts.append(f"推荐使用「{template['name']}」结构，该结构在{cat['name']}品类中表现优秀")
        parts.append(f"钩子建议采用「{hook['name']}」方式（效果评分{hook['effectiveness']}分）")
        return "；".join(parts)


# Singleton
trend_analyzer = TrendAnalyzer()
