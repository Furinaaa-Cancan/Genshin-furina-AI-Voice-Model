#!/bin/bash

set -e

echo "======================================"
echo "  芙宁娜语音训练 - 全新安装"
echo "======================================"
echo ""

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BASE_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"
FURINA_AI="$BASE_DIR/furina-ai"

echo "Step 1: 克隆 GPT-SoVITS"
echo "======================================"
cd "$BASE_DIR"

if [ -d "GPT-SoVITS" ]; then
    echo -e "${YELLOW}GPT-SoVITS目录已存在，跳过克隆${NC}"
else
    git clone https://github.com/RVC-Boss/GPT-SoVITS.git
    echo -e "${GREEN}✅ 克隆完成${NC}"
fi

echo ""
echo "Step 2: 创建虚拟环境"
echo "======================================"
cd "$BASE_DIR/GPT-SoVITS"

if [ -d "venv" ]; then
    echo -e "${YELLOW}虚拟环境已存在${NC}"
else
    python3 -m venv venv
    echo -e "${GREEN}✅ 虚拟环境创建完成${NC}"
fi

echo ""
echo "Step 3: 安装依赖"
echo "======================================"
source venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
echo -e "${GREEN}✅ 依赖安装完成${NC}"

echo ""
echo "Step 4: 下载预训练模型"
echo "======================================"
echo "运行模型下载脚本..."
python download_base_models.py || {
    echo -e "${YELLOW}⚠️  自动下载失败${NC}"
    echo "请手动下载预训练模型："
    echo "  访问: https://huggingface.co/lj1995/GPT-SoVITS"
    echo "  下载到: GPT_SoVITS/pretrained_models/"
}

echo ""
echo "Step 5: 准备训练目录"
echo "======================================"
mkdir -p "$FURINA_AI/data/voice_processed"
mkdir -p "$FURINA_AI/models/furina_voice"

echo -e "${GREEN}✅ 目录创建完成${NC}"

echo ""
echo "Step 6: 检查原始音频"
echo "======================================"
SOURCE_AUDIO="$BASE_DIR/语言/fyningna.wav"
if [ -f "$SOURCE_AUDIO" ]; then
    echo -e "${GREEN}✓${NC} 找到原始音频: $(ls -lh "$SOURCE_AUDIO" | awk '{print $5}')"
    
    # 显示音频信息
    echo ""
    echo "音频信息:"
    file "$SOURCE_AUDIO"
else
    echo -e "${YELLOW}⚠️  未找到原始音频文件${NC}"
    echo "请将芙宁娜语音文件放置到: $SOURCE_AUDIO"
fi

echo ""
echo "======================================"
echo "  ✅ 安装完成！"
echo "======================================"
echo ""
echo "下一步操作："
echo ""
echo "1. 预处理音频数据："
echo "   cd $FURINA_AI"
echo "   python3 scripts/prepare_for_training.py"
echo ""
echo "2. 启动WebUI进行训练："
echo "   cd $BASE_DIR/GPT-SoVITS"
echo "   source venv/bin/activate"
echo "   python webui.py"
echo ""
echo "3. 参考完整训练指南："
echo "   $FURINA_AI/COMPLETE_VOICE_TRAINING.md"
echo ""
echo -e "${GREEN}祝训练顺利！${NC}"
