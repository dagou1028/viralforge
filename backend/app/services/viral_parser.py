"""
Viral Parser — Analyze Douyin viral video structure from a URL.
Break down script structure, emotion curve, hook type, BGM rhythm, etc.
"""
import re
import random
from urllib.parse import urlparse


class ViralParser:
    """Break down a viral video into its structural formula."""

    HOOK_PATTERNS = {
        "question": {"name": "提问式", "desc": "以引发好奇的问题开场"},
        "violation": {"name": "违反直觉", "desc": "开场给出一个与常识相悖的事实"},
        "contrast": {"name": "画面反差", "desc": "前后对比强烈的视觉冲击"},
        "curiosity": {"name": "悬念式", "desc": "制造信息缺口引发追看"},
        "emotional": {"name": "情感共鸣", "desc": "直接触发共情的场景/台词"},
    }

    EMOTION_PATTERNS = [
        "好奇→惊讶→满足",
        "紧张→期待→释放",
        "平静→冲击→深思",
        "共鸣→感动→行动",
        "疑惑→理解→佩服",
    ]

    STRUCTURE_PATTERNS = [
        {"name": "三段式", "segments": ["钩子(0-3s)", "主体(3-15s)", "结尾/反转(15-20s)"], "duration": "15-20s"},
        {"name": "快节奏碎片式", "segments": ["快速切换(1s/镜)", "信息密集"], "duration": "10-15s"},
        {"name": "沉浸体验式", "segments": ["长镜头(8-12s)", "氛围感"], "duration": "15-30s"},
        {"name": "问题-解答式", "segments": ["提出问题(3s)", "展开(10s)", "总结(2s)"], "duration": "15s"},
        {"name": "对比反转式", "segments": ["场景A(5s)", "突转(1s)", "场景B(5s)", "结果(4s)"], "duration": "15s"},
    ]

    def parse(self, url: str) -> dict:
        """
        Parse a Douyin video URL and return its structural breakdown.
        In prototype mode: simulates analysis based on URL patterns + heuristic data.
        In production: would actually crawl the video page.
        """
        # Validate URL
        domain = urlparse(url).netloc
        is_douyin = any(d in domain for d in ["douyin", "snssdk", "iesdouyin"])

        # For prototype, accept any URL with simulated results
        structure = random.choice(self.STRUCTURE_PATTERNS)
        hook = random.choice(list(self.HOOK_PATTERNS.values()))
        emotion = random.choice(self.EMOTION_PATTERNS)

        # Simulated analysis
        return {
            "source_url": url,
            "platform": "抖音" if is_douyin else "未知平台（模拟分析）",
            "analysis": {
                "structure": {
                    "name": structure["name"],
                    "segments": structure["segments"],
                    "typical_duration": structure["duration"],
                },
                "hook": hook,
                "emotion_curve": emotion,
                "bgm_style": random.choice(["轻松欢快", "紧张悬疑", "温暖治愈", "激昂热血", "幽默搞笑"]),
                "estimated_completion_rate": random.randint(65, 95),
                "estimated_interaction_rate": f"{random.uniform(3, 12):.1f}%",
            },
            "clone_prompt": self._generate_clone_prompt(structure, hook, emotion),
            "key_takeaways": [
                f"前3秒采用{hook['name']}方式抓住注意力",
                f"情绪走向为「{emotion}」，制造心理波动",
                f"采用「{structure['name']}」结构组织内容节奏",
                "结尾留有回味或行动引导",
            ],
        }

    def _generate_clone_prompt(self, structure, hook, emotion) -> str:
        """Generate a content brief that replicates the viral formula."""
        return (
            f"🎬 复制这个爆款公式：\n\n"
            f"【结构】{structure['name']}\n"
            f"  {' → '.join(structure['segments'])}\n\n"
            f"【钩子】{hook['name']} — {hook['desc']}\n\n"
            f"【情绪线】{emotion}\n\n"
            f"💡 使用方法：保持这个结构和节奏，替换成你自己的内容主题。"
        )


# Singleton
viral_parser = ViralParser()
