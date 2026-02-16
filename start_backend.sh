#!/bin/bash

# 芙宁娜AI后端启动脚本

echo "🌊 启动芙宁娜AI语音对话服务..."

# 激活conda环境
source ~/miniconda3/etc/profile.d/conda.sh
conda activate gpt-sovits

# 检查ollama
python3 -c "import ollama; print('✓ ollama已加载')" || {
    echo "安装ollama..."
    pip install ollama
}

# 启动服务
cd /Volumes/Seagate/Furinaaa/furina-ai/src
python3 app.py
