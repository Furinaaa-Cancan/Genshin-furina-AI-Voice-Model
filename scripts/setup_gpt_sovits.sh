#!/bin/bash

# GPT-SoVITS安装和配置脚本

echo "=============================================="
echo "  GPT-SoVITS 安装脚本"
echo "=============================================="
echo ""

# 检查当前目录
if [ ! -f "README.md" ]; then
    echo "❌ 请在项目根目录运行此脚本"
    exit 1
fi

# 1. 克隆GPT-SoVITS
echo "📥 步骤1: 克隆GPT-SoVITS仓库..."
if [ -d "GPT-SoVITS" ]; then
    echo "✓ GPT-SoVITS目录已存在，跳过克隆"
else
    git clone https://github.com/RVC-Boss/GPT-SoVITS.git
    echo "✓ GPT-SoVITS克隆完成"
fi

cd GPT-SoVITS

# 2. 安装依赖
echo ""
echo "📦 步骤2: 安装依赖包..."
pip install -r requirements.txt
echo "✓ 依赖安装完成"

# 3. 下载预训练模型
echo ""
echo "📥 步骤3: 准备预训练模型目录..."
mkdir -p GPT_SoVITS/pretrained_models

echo ""
echo "=============================================="
echo "  GPT-SoVITS 安装完成！"
echo "=============================================="
echo ""
echo "⚠️  重要：需要手动下载预训练模型"
echo ""
echo "请访问GPT-SoVITS的GitHub页面或Hugging Face下载以下模型："
echo ""
echo "1. 中文预训练模型："
echo "   - s1bert25hz-2kh-longer-epoch=68e-step=50232.ckpt"
echo "   - s2G488k.pth"
echo ""
echo "下载后放到："
echo "   GPT-SoVITS/GPT_SoVITS/pretrained_models/"
echo ""
echo "=============================================="
echo "  下一步："
echo "=============================================="
echo ""
echo "1. 下载预训练模型（见上方说明）"
echo ""
echo "2. 启动WebUI："
echo "   cd GPT-SoVITS"
echo "   python webui.py"
echo ""
echo "3. 在浏览器中打开自动弹出的网页进行训练"
echo ""
echo "4. 详细训练步骤请查看："
echo "   docs/GPT-SOVITS_GUIDE.md"
echo ""

