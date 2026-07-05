#!/bin/bash

# 芙宁娜语音对话系统 - 完整启动脚本
# 包括后端服务和前端网站

echo "=================================="
echo "🌊 芙宁娜语音对话系统"
echo "=================================="
echo ""

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORKSPACE_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
GPT_SOVITS_DIR="$WORKSPACE_DIR/GPT-SoVITS"
WEBSITE_DIR="$SCRIPT_DIR/furina-website"

# 检查端口是否被占用
check_port() {
    if lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null ; then
        return 0  # 端口被占用
    else
        return 1  # 端口空闲
    fi
}

# 检查服务状态
check_backend() {
    if curl -s http://127.0.0.1:8000/ > /dev/null 2>&1; then
        echo -e "${GREEN}✓${NC} 后端服务已运行"
        return 0
    else
        echo -e "${YELLOW}○${NC} 后端服务未运行"
        return 1
    fi
}

check_gpt_sovits() {
    if curl -s http://localhost:5001/api/health > /dev/null 2>&1; then
        echo -e "${GREEN}✓${NC} GPT-SoVITS服务已运行"
        return 0
    else
        echo -e "${YELLOW}○${NC} GPT-SoVITS服务未运行"
        return 1
    fi
}

check_website() {
    if check_port 8080; then
        echo -e "${GREEN}✓${NC} 网站服务已运行"
        return 0
    else
        echo -e "${YELLOW}○${NC} 网站服务未运行"
        return 1
    fi
}

# 显示状态
echo "检查服务状态..."
check_gpt_sovits
check_backend
check_website

echo ""
echo "=================================="
echo ""

# 询问是否启动缺失的服务
if ! check_backend; then
    echo -e "${BLUE}[1/2]${NC} 启动芙宁娜AI后端服务..."
    echo ""
    echo "在新终端窗口运行："
    echo "  cd \"$SCRIPT_DIR/src\""
    echo "  python3 app.py"
    echo ""
    read -p "按回车键继续（请确保已启动后端）..."
fi

if ! check_website; then
    echo ""
    echo -e "${BLUE}[2/2]${NC} 启动网站服务..."
    cd "$WEBSITE_DIR" || exit 1
    
    # 清理端口
    lsof -ti:8080 | xargs kill -9 2>/dev/null
    
    # 启动网站
    echo "启动中..."
    python3 -m http.server 8080 > /dev/null 2>&1 &
    WEBSITE_PID=$!
    
    sleep 2
    
    if check_website; then
        echo -e "${GREEN}✓${NC} 网站服务已启动 (PID: $WEBSITE_PID)"
    else
        echo -e "${RED}✗${NC} 网站服务启动失败"
        exit 1
    fi
fi

echo ""
echo "=================================="
echo -e "${GREEN}🎉 所有服务已就绪！${NC}"
echo "=================================="
echo ""
echo "📍 访问地址："
echo "  • 语音对话: ${BLUE}http://localhost:8080/chat.html${NC}"
echo "  • 语音生成: ${BLUE}http://localhost:8080/voice.html${NC}"
echo "  • 主页:     ${BLUE}http://localhost:8080/index.html${NC}"
echo "  • API文档:  ${BLUE}http://127.0.0.1:8000/docs${NC}"
echo ""
echo "💡 使用提示："
echo "  1. 打开 chat.html 页面"
echo "  2. 选择文字或语音对话模式"
echo "  3. 开始和芙宁娜对话！"
echo ""
echo "按 Ctrl+C 停止网站服务"
echo "=================================="

# 自动打开浏览器
sleep 1
if command -v open &> /dev/null; then
    echo ""
    echo "正在打开浏览器..."
    open http://localhost:8080/chat.html
fi

# 等待
wait
