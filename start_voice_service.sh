#!/bin/bash

# 芙宁娜语音服务启动脚本

echo "🚀 启动芙宁娜语音服务..."

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORKSPACE_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"

# 检查Python环境
if ! command -v python3 &> /dev/null; then
    echo "❌ 请先安装Python3"
    exit 1
fi

# 检查并安装依赖
echo "📦 检查依赖..."

# 检查是否在虚拟环境中
if [[ "$VIRTUAL_ENV" != "" ]]; then
    echo "✅ 在虚拟环境中，直接安装依赖"
    pip install -r requirements_voice.txt
else
    echo "⚠️  不在虚拟环境中，尝试使用--break-system-packages安装"
    pip3 install --break-system-packages -r requirements_voice.txt 2>/dev/null || {
        echo "❌ 依赖安装失败，请手动创建虚拟环境："
        echo "python3 -m venv venv"
        echo "source venv/bin/activate"
        echo "pip install -r requirements_voice.txt"
        echo "然后重新运行此脚本"
        exit 1
    }
fi

# 检查GPT-SoVITS路径
GPT_SOVITS_PATH="$WORKSPACE_DIR/GPT-SoVITS"
if [ ! -d "$GPT_SOVITS_PATH" ]; then
    echo "❌ GPT-SoVITS路径不存在: $GPT_SOVITS_PATH"
    exit 1
fi

# 检查模型文件
SOVITS_MODEL="$GPT_SOVITS_PATH/logs/furina-voice/logs_s2_v2Pro/G_950.pth"
if [ ! -f "$SOVITS_MODEL" ]; then
    echo "❌ SoVITS模型文件不存在: $SOVITS_MODEL"
    echo "请确保模型训练完成"
    exit 1
fi

GPT_MODEL="$GPT_SOVITS_PATH/GPT_SoVITS/pretrained_models/s1bert25hz-2kh-longer-epoch=68e-step=50232.ckpt"
if [ ! -f "$GPT_MODEL" ]; then
    echo "❌ GPT模型文件不存在: $GPT_MODEL"
    exit 1
fi

# 检查参考音频
REF_AUDIO="$GPT_SOVITS_PATH/output/slicer_opt/fyningna.wav_0000078400_0000283840.wav"
if [ ! -f "$REF_AUDIO" ]; then
    echo "❌ 参考音频文件不存在: $REF_AUDIO"
    exit 1
fi

echo "✅ 所有文件检查通过"

# 设置环境变量
export PYTHONPATH="$GPT_SOVITS_PATH:$PYTHONPATH"
export TOKENIZERS_PARALLELISM=false

echo "🔧 启动API服务器..."
echo "📍 服务地址: http://localhost:5000"
echo "🌐 网页地址: http://localhost:5000/voice.html"
echo ""
echo "按 Ctrl+C 停止服务"
echo ""

# 启动服务
cd "$SCRIPT_DIR" || exit 1
python3 furina_voice_api.py
