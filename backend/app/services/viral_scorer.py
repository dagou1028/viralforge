"""
Viral Scorer — Predict viral potential based on content features and trending data.
Uses a rule-based scoring engine (ML-ready architecture for production upgrade).
"""
import random
import json
from pathlib import Path

DATA_DIR = Path(__file__).parent.parent / "data"


class ViralScorer:
    def __init__(self):
        with open(DATA_DIR / "trending_templates.json", "r", encoding="utf-8") as f:
            self.data = json.load(f)

    def score(self, script: dict, enhanced_prompt: dict = None) -> dict:
        """
        Score a generated video's viral potential across multiple dimensions.
        """
        # Dimension 1: Hook attractiveness (前3秒吸引力)
        hook_score = self._score_hook(script)

        # Dimension 2: Completion rate prediction (完播率预测)
        completion_score = self._score_completion(script)

        # Dimension 3: Interaction potential (互动潜力)
        interaction_score = self._score_interaction(script)

        # Dimension 4: Shareability (分享意愿)
        shareability = self._score_shareability(script)

        # Dimension 5: Algorithm friendliness (算法友好度)
        algorithm_score = self._score_algorithm(script)

        # Weighted overall
        weights = {
            "hook": 0.30,
            "completion": 0.25,
            "interaction": 0.20,
            "shareability": 0.15,
            "algorithm": 0.10,
        }
        overall = (
            hook_score * weights["hook"]
            + completion_score * weights["completion"]
            + interaction_score * weights["interaction"]
            + shareability * weights["shareability"]
            + algorithm_score * weights["algorithm"]
        )

        return {
            "overall": round(overall, 1),
            "dimensions": {
                "hook_attractiveness": {
                    "score": hook_score,
                    "label": "钩子吸引力",
                    "icon": "🎣",
                    "tip": "前3秒能否抓住注意力",
                },
                "completion_rate": {
                    "score": completion_score,
                    "label": "完播率预测",
                    "icon": "📺",
                    "tip": "观众看完全片的概率",
                },
                "interaction_potential": {
                    "score": interaction_score,
                    "label": "互动潜力",
                    "icon": "💬",
                    "tip": "点赞/评论/收藏的触发概率",
                },
                "shareability": {
                    "score": shareability,
                    "label": "分享意愿",
                    "icon": "🔄",
                    "tip": "观众主动分享的动力",
                },
                "algorithm_friendliness": {
                    "score": algorithm_score,
                    "label": "算法友好度",
                    "icon": "🤖",
                    "tip": "符合平台推荐算法的程度",
                },
            },
            "level": self._get_level(overall),
            "suggestions": self._generate_suggestions(hook_score, completion_score,
                                                       interaction_score, shareability),
        }

    def _score_hook(self, script: dict) -> int:
        # Base on hook type
        hook = script.get("hook", {})
        hook_type = hook.get("type", "")
        type_scores = {
            "提问式": 85, "违反直觉": 90, "画面反差": 88,
            "悬念式": 92, "情感共鸣": 83,
        }
        base = type_scores.get(hook_type, 75)
        return min(98, base + random.randint(-5, 8))

    def _score_completion(self, script: dict) -> int:
        duration = script.get("duration", 30)
        # Shorter videos tend to have higher completion
        if duration <= 15:
            base = random.randint(75, 92)
        elif duration <= 30:
            base = random.randint(65, 85)
        elif duration <= 60:
            base = random.randint(50, 75)
        else:
            base = random.randint(35, 60)
        # Template bonus
        template = script.get("template_used", "")
        if "反转" in template:
            base += 5
        return min(98, base)

    def _score_interaction(self, script: dict) -> int:
        category = script.get("category", "通用")
        cat_scores = {
            "搞笑": 90, "萌宠": 85, "知识科普": 78,
            "美妆时尚": 75, "美食": 72, "科技数码": 68,
            "生活Vlog": 65, "剧情短片": 80,
        }
        base = cat_scores.get(category, 70)
        return min(98, base + random.randint(-5, 8))

    def _score_shareability(self, script: dict) -> int:
        emotion = script.get("emotion_curve", "")
        if "反转" in emotion or "冲击" in emotion:
            base = random.randint(78, 95)
        elif "感动" in emotion or "治愈" in emotion:
            base = random.randint(72, 90)
        else:
            base = random.randint(60, 80)
        return min(98, base)

    def _score_algorithm(self, script: dict) -> int:
        # Check if content follows platform algorithm preferences
        score = 70
        # Short duration bonus (platform prefers 15-30s)
        dur = script.get("duration", 30)
        if 15 <= dur <= 30: score += 10
        elif dur < 60: score += 5
        # Has hook = good for algorithm
        if script.get("hook", {}).get("type"):
            score += 5
        # Has clear structure
        if script.get("template_used"):
            score += 3
        return min(98, score + random.randint(-3, 5))

    def _get_level(self, overall: float) -> str:
        if overall >= 85:
            return "🔥🔥🔥 S级爆款潜力"
        elif overall >= 75:
            return "🔥🔥 A级优质内容"
        elif overall >= 65:
            return "🔥 B级有潜力"
        elif overall >= 55:
            return "👍 C级需优化"
        return "📈 D级建议重做"

    def _generate_suggestions(self, hook, completion, interaction, shareability) -> list:
        suggestions = []
        if hook < 70:
            suggestions.append("💡 前3秒钩子不够强，建议使用「悬念式」或「违反直觉」开场")
        if completion < 65:
            suggestions.append("💡 完播率预测偏低，考虑缩短时长或增加反转/悬念")
        if interaction < 65:
            suggestions.append("💡 互动潜力不足，可在结尾添加引导性提问")
        if shareability < 65:
            suggestions.append("💡 分享意愿低，尝试加入情感共鸣或争议性观点")
        if not suggestions:
            suggestions.append("🎉 各项指标表现优秀，立即发布抢占流量！")
        return suggestions


# Singleton
viral_scorer = ViralScorer()
