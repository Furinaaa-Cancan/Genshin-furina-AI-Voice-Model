#!/bin/bash

echo "============================================"
echo "  芙宁娜 AI Web 应用 - 快速启动脚本"
echo "============================================"
echo ""

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 项目根目录
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_ROOT" || exit 1

# 清理函数
cleanup() {
    echo ""
    echo "正在停止所有服务..."
    
    if [ ! -z "$BACKEND_PID" ]; then
        kill $BACKEND_PID 2>/dev/null
        echo "✓ 后端服务已停止"
    fi
    
    if [ ! -z "$FRONTEND_PID" ]; then
        kill $FRONTEND_PID 2>/dev/null
        echo "✓ 前端服务已停止"
    fi
    
    echo "再见！"
    exit 0
}

# 捕获 Ctrl+C
trap cleanup INT TERM

# 步骤 1: 检查 Ollama
echo "[1/5] 检查 Ollama 服务..."
if pgrep -x "ollama" > /dev/null; then
    echo -e "${GREEN}✓${NC} Ollama 已运行"
else
    echo -e "${YELLOW}⚠${NC} Ollama 未运行，正在启动..."
    ollama serve > /dev/null 2>&1 &
    sleep 3
    
    if pgrep -x "ollama" > /dev/null; then
        echo -e "${GREEN}✓${NC} Ollama 启动成功"
    else
        echo -e "${RED}✗${NC} Ollama 启动失败"
        echo "请手动运行: ollama serve"
        exit 1
    fi
fi

# 检查模型
echo ""
echo "[2/5] 检查 Ollama 模型..."
if ollama list | grep -q "qwen2.5:14b"; then
    echo -e "${GREEN}✓${NC} qwen2.5:14b 模型已安装"
else
    echo -e "${YELLOW}⚠${NC} qwen2.5:14b 模型未找到"
    echo "请运行: ollama pull qwen2.5:14b"
    echo "继续启动（将使用默认模型）..."
fi

# 步骤 2: 启动后端 API
echo ""
echo "[3/5] 启动后端 API 服务..."

# 检查虚拟环境
if [ -d "venv" ]; then
    echo "激活虚拟环境..."
    source venv/bin/activate
fi

# 启动后端（后台运行）
python src/app.py > backend.log 2>&1 &
BACKEND_PID=$!

# 等待后端启动
echo "等待后端初始化（这可能需要一些时间）..."
for i in {1..30}; do
    if curl -s http://localhost:8000/docs > /dev/null 2>&1; then
        echo -e "${GREEN}✓${NC} 后端 API 启动成功 (http://localhost:8000)"
        break
    fi
    
    if [ $i -eq 30 ]; then
        echo -e "${RED}✗${NC} 后端启动超时"
        echo "查看日志: tail -f backend.log"
        cleanup
    fi
    
    sleep 1
    echo -n "."
done
echo ""

# 步骤 3: 测试后端
echo ""
echo "[4/5] 测试后端 API..."
if [ -f "test_backend.py" ]; then
    python test_backend.py
else
    echo -e "${YELLOW}⚠${NC} test_backend.py 未找到，跳过测试"
fi

# 步骤 4: 启动前端
echo ""
echo "[5/5] 启动前端服务器..."
cd furina-website || exit 1

python3 -m http.server 3000 > ../frontend.log 2>&1 &
FRONTEND_PID=$!

# 等待前端启动
sleep 2

if curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo -e "${GREEN}✓${NC} 前端服务启动成功 (http://localhost:3000)"
else
    echo -e "${RED}✗${NC} 前端启动失败"
    cleanup
fi

# 完成
echo ""
echo "============================================"
echo -e "${GREEN}✅ 所有服务已成功启动！${NC}"
echo "============================================"
echo ""
echo "服务地址："
echo "  • 前端网站: http://localhost:3000"
echo "  • 后端 API: http://localhost:8000"
echo "  • API 文档: http://localhost:8000/docs"
echo ""
echo "日志文件："
echo "  • 后端日志: $PROJECT_ROOT/backend.log"
echo "  • 前端日志: $PROJECT_ROOT/frontend.log"
echo ""
echo "使用说明："
echo "  1. 在浏览器中打开 http://localhost:3000"
echo "  2. 滚动到「AI对话」部分"
echo "  3. 输入消息与芙宁娜对话"
echo ""
echo "按 Ctrl+C 停止所有服务"
echo ""

# 保持运行并显示后端日志
tail -f backend.log &
TAIL_PID=$!

# 等待中断信号
wait $BACKEND_PID





