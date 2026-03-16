@echo off
echo ================================
echo Claude 多任务管理系统 (CMTM)
echo 快速启动脚本 (Windows)
echo ================================
echo.

REM 检查 Node.js 是否安装
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ 未检测到 Node.js，请先安装 Node.js (https://nodejs.org/)
    pause
    exit /b 1
)

echo ✅ Node.js 已安装
node -v
npm -v
echo.

REM 安装依赖
echo 📦 正在安装依赖...
call npm install

if %errorlevel% neq 0 (
    echo ❌ 依赖安装失败，请检查网络连接
    pause
    exit /b 1
)

echo.
echo ✅ 依赖安装完成！
echo.
echo 🚀 正在启动开发服务器...
echo.
echo ================================================
echo 访问地址: http://localhost:3000
echo 按 Ctrl+C 停止服务器
echo ================================================
echo.

call npm run dev
