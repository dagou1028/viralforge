from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path

from app.routes import auth, trends, generate, user

app = FastAPI(
    title="ViralForge API",
    description="AI爆款短视频生成平台后端",
    version="1.0.0",
)

# CORS - allow frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://viralforge.vercel.app",
        "https://viralforge-api.onrender.com",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth.router)
app.include_router(trends.router)
app.include_router(generate.router)
app.include_router(user.router)

# Serve generated videos
VIDEO_DIR = Path(__file__).parent.parent / "generated_videos"
VIDEO_DIR.mkdir(exist_ok=True)
app.mount("/videos", StaticFiles(directory=str(VIDEO_DIR)), name="videos")


@app.get("/")
async def root():
    return {"message": "ViralForge API is running", "version": "1.0.0"}


@app.get("/health")
async def health_check():
    return {"status": "ok"}
