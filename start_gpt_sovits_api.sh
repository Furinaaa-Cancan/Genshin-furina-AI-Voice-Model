#!/bin/bash
# 启动GPT-SoVITS API服务器

echo "======================================"
echo "启动芙宁娜TTS API服务器"
echo "======================================"
echo ""

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORKSPACE_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
GPT_SOVITS_DIR="$WORKSPACE_DIR/GPT-SoVITS"

# 进入GPT-SoVITS目录
cd "$GPT_SOVITS_DIR" || exit 1

# 显示配置信息
echo "配置信息："
echo "  模型版本: custom"
echo "  GPT模型: GPT_SoVITS/pretrained_models/s1bert25hz-2kh-longer-epoch=68e-step=50232.ckpt"
echo "  SoVITS模型: logs/furina-voice/logs_s2_v2Pro/G_950.pth"
echo "  API地址: http://127.0.0.1:9880"
echo ""

# 检查模型文件
if [ ! -f "GPT_SoVITS/pretrained_models/s1bert25hz-2kh-longer-epoch=68e-step=50232.ckpt" ]; then
    echo "❌ GPT模型文件不存在"
    exit 1
fi

if [ ! -f "logs/furina-voice/logs_s2_v2Pro/G_950.pth" ]; then
    echo "❌ SoVITS模型文件不存在"
    exit 1
fi

if [ ! -f "output/slicer_opt/fyningna.wav_0000078400_0000283840.wav" ]; then
    echo "⚠️  参考音频文件不存在: output/slicer_opt/fyningna.wav_0000078400_0000283840.wav"
fi

echo "✅ 所有文件检查通过"
echo ""
echo "正在启动API服务器..."
echo "按 Ctrl+C 停止服务器"
echo ""

# 启动API服务器
python api_v2.py -a 127.0.0.1 -p 9880 -c GPT_SoVITS/configs/tts_infer.yaml
