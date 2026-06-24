"""
Generate routes — Full AI-powered video creation pipeline.
Script Writer → Prompt Enhancer → Video Generator
Uses DeepSeek API for real AI generation.
"""
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional

from app.services.script_writer import script_writer
from app.services.prompt_enhancer import prompt_enhancer
from app.services.video_generator import video_generator
from app.auth.jwt import get_current_user_id

router = APIRouter(prefix="/generate", tags=["视频生成"])


# ========== Models ==========

class ScriptRequest(BaseModel):
    topic: str
    category: Optional[str] = None
    duration: int = 30
    style: str = "混剪"


class EnhanceRequest(BaseModel):
    prompt: str
    category: Optional[str] = None
    style: str = "混剪"
    duration: int = 30


class GenerateRequest(BaseModel):
    prompt: str
    category: Optional[str] = None
    style: str = "混剪"
    voice: str = "AI旁白"
    quality: str = "1080p"
    duration: int = 30
    turbo: bool = False  # Skip external image API, use cinematic placeholders


# ========== Demo presets ==========

DEMO_PRESETS = [
    {
        "id": "demo1",
        "label": "大学生期末通宵复习",
        "icon": "📚",
        "prompt": "大学生期末考试前通宵复习，凌晨四点的图书馆，咖啡续命，最后成绩出来那一刻的惊喜",
        "style": "Vlog",
        "voice": "AI旁白",
        "quality": "1080p",
        "duration": 30,
    },
    {
        "id": "demo2",
        "label": "社恐第一次面试",
        "icon": "😰",
        "prompt": "社恐第一次去大厂面试，紧张到说不出话，但是面试官的一句话让他瞬间放松下来",
        "style": "剧情",
        "voice": "温柔",
        "quality": "1080p",
        "duration": 30,
    },
    {
        "id": "demo3",
        "label": "猫咪学会开门偷零食",
        "icon": "🐱",
        "prompt": "家里的橘猫学会了开门偷零食，主人用监控拍下了全过程，配上搞笑字幕讲述猫的内心戏",
        "style": "混剪",
        "voice": "幽默",
        "quality": "1080p",
        "duration": 30,
    },
    {
        "id": "demo4",
        "label": "3分钟学会手机摄影",
        "icon": "📱",
        "prompt": "3分钟教你把手机拍出单反质感，三个构图技巧让你的朋友圈获赞翻倍",
        "style": "口播",
        "voice": "激昂",
        "quality": "1080p",
        "duration": 60,
    },
    {
        "id": "demo5",
        "label": "独居女孩的仪式感早晨",
        "icon": "🌸",
        "prompt": "独居女孩的治愈早晨：阳光、咖啡、猫咪、植物，记录一个让无数人羡慕的慢生活日常",
        "style": "Vlog",
        "voice": "温柔",
        "quality": "2K",
        "duration": 30,
    },
]


# ========== API Endpoints ==========

@router.get("/presets")
def get_demo_presets():
    """Get demo presets for quick presentation mode."""
    return {"presets": DEMO_PRESETS}


@router.post("/script")
def write_script(req: ScriptRequest, user_id: int = Depends(get_current_user_id)):
    """Step 1: AI generates a complete video script with scene-by-scene breakdown."""
    try:
        script = script_writer.generate(
            topic=req.topic,
            category=req.category,
            duration=req.duration,
            style=req.style,
        )
        return {
            "script": script,
            "ai_generated": script.get("ai_generated", False),
            "message": "AI脚本已生成" if script.get("ai_generated")
                       else "脚本已生成（离线模式）",
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"脚本生成失败: {str(e)}")


@router.post("/enhance-prompt")
def enhance_prompt(req: EnhanceRequest, user_id: int = Depends(get_current_user_id)):
    """Step 2: AI enhances a simple description into a professional video prompt."""
    try:
        result = prompt_enhancer.enhance(
            user_prompt=req.prompt,
            category=req.category,
            style=req.style,
            duration=req.duration,
        )
        return {
            "result": result,
            "ai_enhanced": result.get("ai_enhanced", False),
            "message": "AI已增强提示词" if result.get("ai_enhanced")
                       else "提示词已增强（离线模式）",
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"提示词增强失败: {str(e)}")


@router.post("/video")
def generate_video(req: GenerateRequest, user_id: int = Depends(get_current_user_id)):
    """
    Full AI pipeline:
    1. AI writes script (DeepSeek)
    2. AI enhances prompt (DeepSeek)
    3. Generate video (prototype mode)
    """
    errors = []

    # Step 1: AI Script Writing
    try:
        script = script_writer.generate(
            topic=req.prompt,
            category=req.category,
            duration=req.duration,
            style=req.style,
        )
    except Exception as e:
        errors.append(f"脚本: {str(e)}")
        script = {
            "title": f"「{req.prompt}」",
            "duration": req.duration,
            "style": req.style,
            "scenes": [],
            "total_scenes": 0,
            "ai_generated": False,
        }

    # Step 2: AI Prompt Enhancement
    try:
        enhanced = prompt_enhancer.enhance(
            user_prompt=req.prompt,
            category=req.category,
            style=req.style,
            duration=req.duration,
        )
    except Exception as e:
        errors.append(f"增强: {str(e)}")
        enhanced = {
            "enhanced_prompt": req.prompt,
            "virality_score": {"overall": 70, "level": "B", "hook_score": 70,
                               "completion_prediction": 65, "shareability": 65},
            "suggestions": {"hook": "", "structure": "", "bgm": ""},
            "injections": [],
            "ai_enhanced": False,
        }

    # Step 3: Generate video
    result = video_generator.generate(
        enhanced_prompt=enhanced.get("enhanced_prompt", req.prompt),
        script=script,
        config={
            "style": req.style,
            "voice": req.voice,
            "quality": req.quality,
            "duration": req.duration,
        },
        user_id=user_id,
        turbo=req.turbo,
    )
    result["generated_at"] = datetime.utcnow().isoformat()

    return {
        "video": result,
        "script": script,
        "enhanced_prompt": enhanced.get("enhanced_prompt", req.prompt),
        "virality_score": enhanced.get("virality_score", {}),
        "suggestions": enhanced.get("suggestions", {}),
        "injections": enhanced.get("injections", []),
        "ai_generated": script.get("ai_generated", False),
        "ai_enhanced": enhanced.get("ai_enhanced", False),
        "errors": errors if errors else None,
        "message": ("AI全流程生成完成！" if script.get("ai_generated")
                    else "视频生成完成（部分模块离线）"),
    }


@router.get("/status/{video_id}")
def get_generation_status(video_id: str, user_id: int = Depends(get_current_user_id)):
    """Check video generation progress."""
    return video_generator.get_status(video_id)
