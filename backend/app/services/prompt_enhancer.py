"""
AI Prompt Enhancer — Uses DeepSeek to inject viral video features into user prompts.
"""
import json
import random
from pathlib import Path
from app.services.ai_client import ai_client

DATA_DIR = Path(__file__).parent.parent / "data"

SYSTEM_PROMPT = """你是一个抖音爆款视频创作专家。用户给你一个简单的视频描述，你需要将它增强为一个专业的视频创作提示词。

## 你的能力
1. 分析用户原始描述的核心主题
2. 注入抖音爆款视频的特征元素
3. 提出具体可执行的创作建议

## 输出格式（严格JSON）
```json
{
  "enhanced_prompt": "增强后的完整创作提示词（200字左右，包含画面、节奏、情绪、BGM、结构建议）",
  "injections": [
    {"type": "hook", "content": "前3秒的具体钩子建议"},
    {"type": "structure", "content": "视频结构建议"},
    {"type": "audio", "content": "BGM和音效建议"},
    {"type": "visual", "content": "视觉风格建议"}
  ],
  "suggestions": {
    "hook": "开场钩子一句话建议",
    "structure": "推荐的结构",
    "bgm": "推荐的BGM风格",
    "emotion_curve": "推荐的情绪曲线"
  },
  "virality_score": {
    "hook_score": 85,
    "completion_prediction": 80,
    "shareability": 75
  }
}
```

## 要求
- 增强后的提示词要具体、可执行，不要空泛
- 钩子必须有冲击力（悬念/反差/提问/共鸣）
- 适配抖音竖屏9:16格式
- 考虑前3秒完播钩子"""


class PromptEnhancer:
    def __init__(self):
        with open(DATA_DIR / "trending_templates.json", "r", encoding="utf-8") as f:
            self.data = json.load(f)

    def enhance(self, user_prompt: str, category: str = None, style: str = "混剪",
                duration: int = 30) -> dict:
        user_message = f"""请增强以下视频描述：

【原始描述】{user_prompt}
【风格】{style}
【时长】{duration}秒
【品类】{category or "自动判断"}

请输出增强后的创作提示词和评分。"""

        try:
            result = ai_client.chat_sync_json(
                system_prompt=SYSTEM_PROMPT,
                user_message=user_message,
                temperature=0.8,
                max_tokens=2048,
            )

            if "enhanced_prompt" in result:
                return self._build_response(user_prompt, result, style, duration)

        except Exception as e:
            print(f"[PromptEnhancer] AI failed: {e}")

        return self._fallback_enhance(user_prompt, category, style, duration)

    def _build_response(self, original: str, ai_result: dict, style: str,
                        duration: int) -> dict:
        vs = ai_result.get("virality_score", {})
        overall = (vs.get("hook_score", 75) + vs.get("completion_prediction", 70) +
                   vs.get("shareability", 70)) // 3

        return {
            "original_prompt": original,
            "enhanced_prompt": ai_result.get("enhanced_prompt", original),
            "injections": ai_result.get("injections", []),
            "suggestions": ai_result.get("suggestions", {}),
            "virality_score": {
                "overall": overall,
                "hook_score": vs.get("hook_score", 75),
                "completion_prediction": vs.get("completion_prediction", 70),
                "shareability": vs.get("shareability", 70),
                "level": ("S" if overall >= 85 else "A" if overall >= 75
                          else "B" if overall >= 65 else "C"),
            },
            "ai_enhanced": True,
        }

    def _fallback_enhance(self, user_prompt: str, category: str, style: str,
                          duration: int) -> dict:
        category_keywords = {
            "comedy": ["搞笑", "笑话", "幽默", "反转"],
            "knowledge": ["知识", "科普", "教程", "学会", "真相"],
            "food": ["美食", "好吃", "做饭", "探店"],
            "beauty": ["美妆", "化妆", "穿搭", "护肤"],
            "tech": ["手机", "数码", "科技", "AI"],
            "pets": ["猫", "狗", "宠物", "萌宠", "动物"],
        }

        detected = category
        if not detected:
            for cat_id, kws in category_keywords.items():
                if any(kw in user_prompt for kw in kws):
                    detected = cat_id
                    break

        templates = self.data["categories"].get(detected, {}).get("templates", [])
        template = random.choice(templates) if templates else {"name": "通用结构"}
        hook = random.choice(self.data["hook_types"])
        bgm = random.choice(self.data["bgm_trends"])

        enhanced = (
            f"【视频主题】{user_prompt}\n"
            f"【时长】{duration}秒 | 【风格】{style}\n"
            f"【钩子】{hook['name']}：{hook['example']}\n"
            f"【结构】{template.get('name', '通用')}：{template.get('structure', '灵活')}\n"
            f"【BGM】{bgm['name']}（{bgm['genre']}）\n"
            f"【平台】抖音竖屏9:16，前3秒视觉冲击，结尾引导互动"
        )

        return {
            "original_prompt": user_prompt,
            "enhanced_prompt": enhanced,
            "injections": [],
            "suggestions": {
                "hook": f"{hook['name']}：{hook['example']}",
                "structure": template.get("structure", ""),
                "bgm": f"{bgm['name']}（{bgm['genre']}）",
                "emotion_curve": template.get("emotion_curve", ""),
            },
            "virality_score": {
                "overall": random.randint(60, 80),
                "hook_score": random.randint(60, 85),
                "completion_prediction": random.randint(55, 80),
                "shareability": random.randint(50, 75),
                "level": "B",
            },
            "ai_enhanced": False,
        }


prompt_enhancer = PromptEnhancer()
