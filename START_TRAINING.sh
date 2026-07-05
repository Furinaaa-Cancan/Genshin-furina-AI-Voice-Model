#!/bin/bash

echo "======================================"
echo "  启动芙宁娜语音训练"
echo "======================================"
echo ""

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORKSPACE_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
GPT_SOVITS_DIR="$WORKSPACE_DIR/GPT-SoVITS"

echo "Step 1: 激活conda环境"
source /opt/anaconda3/bin/activate
conda activate gpt-sovits
echo "  ✓ 环境: gpt-sovits"
echo ""

echo "Step 2: 进入GPT-SoVITS目录"
cd "$GPT_SOVITS_DIR" || exit 1
echo "  ✓ 工作目录: $(pwd)"
echo ""

echo "Step 3: 启动WebUI"
echo "  浏览器将自动打开: http://localhost:9874"
echo ""
python webui.py
