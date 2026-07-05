#!/bin/bash

# 启动GPT-SoVITS API服务器
# 用于为芙宁娜AI提供语音合成服务

echo "🌊 启动GPT-SoVITS API服务器..."
echo "================================"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORKSPACE_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
GPT_SOVITS_DIR="$WORKSPACE_DIR/GPT-SoVITS"

# 切换到GPT-SoVITS目录
cd "$GPT_SOVITS_DIR" || exit 1

# 检查api_v2.py是否存在
if [ -f "api_v2.py" ]; then
    echo "使用 api_v2.py"
    python api_v2.py
elif [ -f "api.py" ]; then
    echo "使用 api.py"
    python api.py
else
    echo "❌ 错误：找不到 api.py 或 api_v2.py"
    exit 1
fi
