from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.models.user import get_db, User
from app.auth.jwt import get_current_user_id

router = APIRouter(prefix="/user", tags=["用户"])


@router.get("/dashboard")
def get_dashboard(user_id: int = Depends(get_current_user_id), db: Session = Depends(get_db)):
    """Get user dashboard with stats overview."""
    user = db.query(User).filter(User.id == user_id).first()
    return {
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "member_since": user.created_at.isoformat() if user.created_at else None,
        },
        "stats": {
            "total_videos": 0,
            "avg_viral_score": 0,
            "top_category": "暂无",
            "total_views_simulated": 0,
        },
        "recent_videos": [],
        "message": "仪表盘数据（原型阶段展示核心框架）",
    }


@router.get("/history")
def get_history(
    page: int = Query(1, ge=1),
    user_id: int = Depends(get_current_user_id),
):
    """
    Get user's video generation history.
    In prototype: returns localStorage-managed data structure with mock data.
    """
    return {
        "videos": [],
        "page": page,
        "total": 0,
        "has_more": False,
        "message": "创作历史 — 原型阶段前端localStorage管理，生产环境对接数据库",
    }


@router.get("/video/{video_id}")
def get_video(video_id: str, user_id: int = Depends(get_current_user_id)):
    """Get a specific video by ID."""
    return {
        "video_id": video_id,
        "status": "completed",
        "note": "原型演示",
    }
