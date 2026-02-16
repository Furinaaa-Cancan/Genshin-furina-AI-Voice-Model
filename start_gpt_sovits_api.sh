#!/bin/bash
# 启动GPT-SoVITS API服务器

echo "======================================"
echo "启动芙宁娜TTS API服务器"
echo "======================================"
echo ""

# 进入GPT-SoVITS目录
cd /Volumes/Seagate/Furinaaa/GPT-SoVITS

# 显示配置信息
echo "配置信息："
echo "  模型版本: custom"
echo "  GPT模型: GPT_weights_v2Pro/furina-e15.ckpt"
echo "  SoVITS模型: SoVITS_weights_v2Pro/furina_e10_s3750.pth"
echo "  API地址: http://127.0.0.1:9880"
echo ""

# 检查模型文件
if [ ! -f "GPT_weights_v2Pro/furina-e15.ckpt" ]; then
    echo "❌ GPT模型文件不存在"
    exit 1
fi

if [ ! -f "SoVITS_weights_v2Pro/furina_e10_s3750.pth" ]; then
    echo "❌ SoVITS模型文件不存在"
    exit 1
fi

if [ ! -f "furina_ref_5s.wav" ]; then
    echo "⚠️  参考音频文件不存在: furina_ref_5s.wav"
fi

echo "✅ 所有文件检查通过"
echo ""
echo "正在启动API服务器..."
echo "按 Ctrl+C 停止服务器"
echo ""

# 启动API服务器
python api_v2.py -a 127.0.0.1 -p 9880 -c GPT_SoVITS/configs/tts_infer.yaml
