from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Float, Text
from app.models.user import Base


class VideoRecord(Base):
    __tablename__ = "video_records"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    video_id = Column(String(100), unique=True, index=True)
    title = Column(String(200))
    prompt = Column(Text)
    style = Column(String(20))
    voice = Column(String(20))
    quality = Column(String(10))
    duration = Column(Integer)
    viral_score = Column(Float)
    video_url = Column(String(500))
    status = Column(String(20), default="completed")
    created_at = Column(DateTime, default=datetime.utcnow)


# Create table
Base.metadata.create_all(bind=Base.metadata.bind)
