#!/bin/bash

echo "🎭 启动芙宁娜语音网站..."

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORKSPACE_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
GPT_SOVITS_DIR="$WORKSPACE_DIR/GPT-SoVITS"
WEBSITE_DIR="$SCRIPT_DIR/furina-website"

# 检查conda环境
if ! command -v conda &> /dev/null; then
    echo "❌ 请先安装Anaconda/Miniconda"
    exit 1
fi

# 清理可能占用的端口
echo "🧹 清理端口..."
lsof -ti:5001 2>/dev/null | xargs kill -9 2>/dev/null || true
lsof -ti:8080 2>/dev/null | xargs kill -9 2>/dev/null || true

# 启动后端API
echo "🔄 启动后端API服务器..."
cd "$GPT_SOVITS_DIR" || exit 1
conda activate gpt-sovits && python furina_voice_api.py &
API_PID=$!
echo "📝 API PID: $API_PID"

# 等待API启动
echo "⏳ 等待API启动..."
sleep 15

# 测试API是否启动成功
if curl -s http://localhost:5001/api/health > /dev/null; then
    echo "✅ 后端API启动成功"
else
    echo "❌ 后端API启动失败"
    kill $API_PID 2>/dev/null
    exit 1
fi

# 启动前端服务器
echo "🔄 启动前端网页服务器..."
cd "$WEBSITE_DIR" || exit 1
python3 -m http.server 8080 &
WEB_PID=$!
echo "📝 WEB PID: $WEB_PID"

# 等待服务启动
sleep 5

# 测试前端是否启动成功
if curl -s http://localhost:8080 > /dev/null; then
    echo "✅ 前端服务器启动成功"
else
    echo "❌ 前端服务器启动失败"
    kill $API_PID $WEB_PID 2>/dev/null
    exit 1
fi

echo ""
echo "🎉 芙宁娜语音网站已成功启动！"
echo "📍 网站地址: http://localhost:8080"
echo "🎤 API地址: http://localhost:5001"
echo "🎭 语音功能: 点击导航栏的'语音生成'"
echo ""
echo "📋 服务状态:"
echo "   - 后端API PID: $API_PID"
echo "   - 前端WEB PID: $WEB_PID"
echo ""
echo "🛑 按 Ctrl+C 停止所有服务"

# 创建停止脚本
cat > stop_furina_website.sh << EOF
#!/bin/bash
echo "🛑 停止芙宁娜语音网站服务..."
kill $API_PID $WEB_PID 2>/dev/null
echo "✅ 服务已停止"
EOF
chmod +x stop_furina_website.sh

# 等待用户中断
trap 'kill $API_PID $WEB_PID 2>/dev/null; echo ""; echo "🛑 芙宁娜语音网站已停止"; exit' INT
wait
