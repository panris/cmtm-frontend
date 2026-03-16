#!/bin/bash

echo "================================"
echo "Claude 多任务管理系统 (CMTM)"
echo "快速启动脚本"
echo "================================"
echo ""

# 检查 Node.js 是否安装
if ! command -v node &> /dev/null
then
    echo "❌ 未检测到 Node.js，请先安装 Node.js (https://nodejs.org/)"
    exit 1
fi

echo "✅ Node.js 版本: $(node -v)"
echo "✅ npm 版本: $(npm -v)"
echo ""

# 安装依赖
echo "📦 正在安装依赖..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ 依赖安装失败，请检查网络连接或尝试使用 cnpm"
    exit 1
fi

echo ""
echo "✅ 依赖安装完成！"
echo ""
echo "🚀 正在启动开发服务器..."
echo ""
echo "================================================"
echo "访问地址: http://localhost:3000"
echo "按 Ctrl+C 停止服务器"
echo "================================================"
echo ""

npm run dev
