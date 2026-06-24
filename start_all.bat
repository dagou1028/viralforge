@echo off
chcp 65001 >nul
title ViralForge - 一键启动

echo.
echo ========================================
echo    ViralForge - AI短视频生成平台
echo ========================================
echo.
echo    本地访问: http://localhost:3000
echo    局域网:    http://你的IP:3000
echo.
echo    本窗口不要关闭！
echo ========================================
echo.

:: Kill any old processes on these ports
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":8000.*LISTENING"') do taskkill /F /PID %%a 2>nul
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3000.*LISTENING"') do taskkill /F /PID %%a 2>nul

echo [1/2] 启动后端服务器...
:: Read API key from .env file (not committed to git)
if exist "D:\viral-video-platform\backend\.env" (
  for /f "tokens=2 delims==" %%a in ('findstr "DEEPSEEK_API_KEY" "D:\viral-video-platform\backend\.env"') do set DEEPSEEK_API_KEY=%%a
)

start "ViralForge-后端" cmd /c "title ViralForge后端 && cd /d D:\viral-video-platform\backend && set DEEPSEEK_API_KEY=%DEEPSEEK_API_KEY% && python -m uvicorn app.main:app --host 0.0.0.0 --port 8000"

timeout /t 3 /nobreak >nul

echo [2/2] 启动前端服务器...
start "ViralForge-前端" cmd /c "title ViralForge前端 && cd /d D:\viral-video-platform\frontend && npx vite --host 0.0.0.0 --port 3000"

timeout /t 4 /nobreak >nul

echo.
echo ========================================
echo   启动公网隧道（自动重连模式）
echo ========================================
echo.
echo   如果连不上，用局域网地址：
echo.

:: Show local IP
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr "IPv4"') do (
    echo   http://%%a:3000
)

echo.
echo ========================================
echo   正在连接公网...
echo ========================================

:: Auto-retry tunnel loop
:tunnel_loop
echo [%time%] 连接公网隧道...
npx localtunnel --port 3000 --subdomain viralforge
echo [%time%] 隧道断开，3秒后重连...
timeout /t 3 /nobreak >nul
goto tunnel_loop
