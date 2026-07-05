#!/bin/bash

# 芙宁娜语音对话系统启动脚本

echo "=================================="
echo "🌊 芙宁娜语音对话系统"
echo "=================================="
echo ""

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORKSPACE_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
GPT_SOVITS_DIR="$WORKSPACE_DIR/GPT-SoVITS"

# 检查依赖
check_dependency() {
    if command -v $1 &> /dev/null; then
        echo -e "${GREEN}✓${NC} $1 已安装"
        return 0
    else
        echo -e "${RED}✗${NC} $1 未安装"
        return 1
    fi
}

echo "检查系统依赖..."
check_dependency python3
check_dependency conda

echo ""
echo "=================================="
echo "启动服务"
echo "=================================="
echo ""

# 启动GPT-SoVITS API服务器
echo -e "${YELLOW}[1/2]${NC} 启动GPT-SoVITS语音API服务..."
echo "在新终端窗口中运行以下命令："
echo ""
echo "  cd \"$GPT_SOVITS_DIR\""
echo "  conda activate gpt-sovits"
echo "  python furina_voice_api.py"
echo ""
read -p "按回车键继续（请确保已在另一个终端启动GPT-SoVITS服务）..."

# 启动后端服务
echo ""
echo -e "${YELLOW}[2/2]${NC} 启动芙宁娜AI后端服务..."

# 检查Ollama是否运行
if ! pgrep -x "ollama" > /dev/null; then
    echo -e "${YELLOW}⚠${NC} Ollama未运行，正在启动..."
    ollama serve &
    sleep 3
fi

# 检查qwen2.5:14b模型
if ! ollama list | grep -q "qwen2.5:14b"; then
    echo -e "${YELLOW}⚠${NC} Qwen2.5:14b模型未安装"
    echo "正在下载模型（这可能需要一些时间）..."
    ollama pull qwen2.5:14b
fi

# 安装Python依赖
echo "检查Python依赖..."
pip3 install -q -r requirements.txt 2>/dev/null

# 启动应用
cd "$SCRIPT_DIR/src" || exit 1
echo ""
echo -e "${GREEN}✓${NC} 正在启动芙宁娜AI服务..."
echo ""
python3 app.py

echo ""
echo "=================================="
echo "服务已停止"
echo "=================================="
