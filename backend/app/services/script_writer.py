"""
AI Script Writer — Real AI-powered script generation via DeepSeek.
Generates complete video scripts with scene breakdown, narration, emotion markers.
"""
import json
import random
from pathlib import Path
from app.services.ai_client import ai_client

DATA_DIR = Path(__file__).parent.parent / "data"

SYSTEM_PROMPT = """你是一个专业的抖音短视频编剧。用户会告诉你视频主题，你需要生成一个完整的视频脚本。

## 你的任务
根据用户的主题，生成一个专业的短视频脚本，包含：
1. 视频标题
2. 整体结构（用哪种爆款公式）
3. 情绪曲线
4. BGM建议
5. 分镜列表（每个镜头包含：画面描述、旁白文案、情绪标记、预估时长）

## 输出格式（严格JSON）
```json
{
  "title": "视频标题",
  "structure": "使用的结构名称（如：三段式反转、问题解答式、沉浸体验式、对比反差式、快节奏碎片式）",
  "hook_type": "钩子类型（提问式/违反直觉/画面反差/悬念式/情感共鸣）",
  "emotion_curve": "情绪走向（如：好奇→紧张→释放→满足）",
  "bgm_style": "BGM风格（如：悬疑钢琴、轻快电子、温馨治愈、激昂热血、搞笑音效）",
  "scenes": [
    {
      "scene_number": 1,
      "type": "opening/build_up/climax/ending",
      "description": "画面描述，具体到构图、色彩、动作",
      "narration": "旁白文案，口语化、有感染力",
      "emotion": "这个镜头的情绪",
      "duration_sec": 3.0
    }
  ]
}
```

## 创作要求
- 脚本必须紧扣用户主题，不要泛泛而谈
- 前3秒必须抓人：用悬念、反差、提问或情绪共鸣
- 旁白口语化，像在跟朋友聊天
- 每个镜头有明确的功能（开场钩子/信息展开/高潮/结尾引导互动）
- 总镜头数控制在5-10个
- 根据用户指定时长合理分配各镜头时间
- 结尾引导点赞/评论/关注
- 如果是知识类，要有信息增量；如果是搞笑类，要有反转；如果是情感类，要有共鸣点"""


class ScriptWriter:
    def __init__(self):
        with open(DATA_DIR / "trending_templates.json", "r", encoding="utf-8") as f:
            self.data = json.load(f)

    def generate(self, topic: str, category: str = None, duration: int = 30,
                 style: str = "混剪") -> dict:
        """
        Generate a complete video script using AI.
        Falls back to template-based generation if API unavailable.
        """
        user_message = f"""请为以下主题生成一个短视频脚本：

【主题】{topic}
【时长】{duration}秒
【风格】{style}
【品类】{category or "自动判断"}

请严格按照JSON格式输出，确保所有字段完整。"""

        try:
            result = ai_client.chat_sync_json(
                system_prompt=SYSTEM_PROMPT,
                user_message=user_message,
                temperature=0.85,
                max_tokens=4096,
            )

            # Check if we got valid structured data
            if "scenes" in result and len(result.get("scenes", [])) > 0:
                return self._enrich_ai_result(result, topic, category, duration, style)

        except Exception as e:
            print(f"[ScriptWriter] AI generation failed: {e}, falling back to template")

        # Fallback to template-based generation
        return self._fallback_generate(topic, category, duration, style)

    def _enrich_ai_result(self, result: dict, topic: str, category: str,
                          duration: int, style: str) -> dict:
        """Enrich and validate AI-generated script."""
        scenes = result.get("scenes", [])
        # Ensure all scene numbers are correct
        for i, scene in enumerate(scenes):
            scene["scene_number"] = i + 1
            if "duration_sec" not in scene:
                scene["duration_sec"] = round(duration / len(scenes), 1)

        # Pick BGM from library based on AI suggestion
        bgm_style = result.get("bgm_style", "轻快钢琴")
        bgm_matches = [b for b in self.data.get("bgm_trends", [])
                       if bgm_style in b.get("name", "") or bgm_style in b.get("genre", "")]
        bgm = bgm_matches[0] if bgm_matches else {
            "name": bgm_style, "genre": "AI推荐", "trend": "custom"
        }

        return {
            "title": result.get("title", f"「{topic}」"),
            "duration": duration,
            "style": style,
            "category": category or "AI自动判断",
            "hook": {
                "type": result.get("hook_type", "悬念式"),
                "description": result.get("hook_type", "悬念开场"),
                "duration": min(3, duration // 5),
            },
            "template_used": result.get("structure", "AI定制结构"),
            "emotion_curve": result.get("emotion_curve", "自然递进"),
            "bgm_suggestion": bgm,
            "scenes": scenes,
            "total_scenes": len(scenes),
            "script_summary": f"AI生成：{result.get('structure', '定制')}结构，"
                              f"{len(scenes)}个镜头，{duration}秒",
            "ai_generated": True,
        }

    def _fallback_generate(self, topic: str, category: str,
                           duration: int, style: str) -> dict:
        """Template-based fallback when AI is unavailable."""
        template = self._pick_template(category)
        hook_type = random.choice(self.data["hook_types"])
        num_scenes = min(10, max(3, duration // 5))
        scenes = []

        scene_types = ["opening", "build_up", "build_up", "climax", "ending"]
        for i in range(num_scenes):
            idx = min(i * len(scene_types) // num_scenes, len(scene_types) - 1)
            s_type = scene_types[idx]
            scenes.append({
                "scene_number": i + 1,
                "type": s_type,
                "description": f"镜头{i+1}：{topic}的{'开场画面' if s_type=='opening' else '展开过程' if s_type=='build_up' else '高潮时刻' if s_type=='climax' else '结尾定格'}",
                "narration": f"关于{topic}的{'引人入胜' if s_type=='opening' else '精彩呈现' if s_type=='build_up' else '震撼瞬间' if s_type=='climax' else '回味无穷'}",
                "emotion": {"opening": "好奇", "build_up": "投入", "climax": "震撼", "ending": "满足"}[s_type],
                "duration_sec": round(duration / num_scenes, 1),
            })

        return {
            "title": f"「{topic}」- {template.get('name', '通用')}结构",
            "duration": duration,
            "style": style,
            "category": category or "通用",
            "hook": {"type": hook_type["name"], "description": hook_type["example"], "duration": 3},
            "template_used": template.get("name", "通用结构"),
            "emotion_curve": template.get("emotion_curve", "平→升→高潮"),
            "bgm_suggestion": {"name": "轻音乐", "genre": "通用", "trend": "stable"},
            "scenes": scenes,
            "total_scenes": len(scenes),
            "script_summary": f"模板生成（AI不可用时的备选）：{len(scenes)}个镜头",
            "ai_generated": False,
        }

    def _pick_template(self, category):
        if category and category in self.data["categories"]:
            return random.choice(self.data["categories"][category]["templates"])
        all_tmpl = []
        for cat in self.data["categories"].values():
            all_tmpl.extend(cat["templates"])
        return random.choice(all_tmpl) if all_tmpl else {"name": "通用结构"}


script_writer = ScriptWriter()
