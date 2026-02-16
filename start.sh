#!/bin/bash

# 芙宁娜AI启动脚本

echo "=========================================="
echo "🌊 芙宁娜AI语音对话系统"
echo "=========================================="
echo ""

# 检查是否在项目根目录
if [ ! -f "requirements.txt" ]; then
    echo "❌ 错误：请在项目根目录运行此脚本"
    exit 1
fi

# 检查Python版本
echo "检查Python版本..."
python_version=$(python3 --version 2>&1 | grep -oE '[0-9]+\.[0-9]+')
required_version="3.11"

if [ "$(printf '%s\n' "$required_version" "$python_version" | sort -V | head -n1)" != "$required_version" ]; then
    echo "❌ Python版本过低，需要3.11+，当前版本：$python_version"
    exit 1
fi
echo "✓ Python版本: $python_version"

# 检查虚拟环境
if [ ! -d "venv" ]; then
    echo ""
    echo "虚拟环境不存在，正在创建..."
    python3 -m venv venv
    echo "✓ 虚拟环境创建成功"
fi

# 激活虚拟环境
echo "激活虚拟环境..."
source venv/bin/activate
echo "✓ 虚拟环境已激活"

# 检查依赖
echo ""
echo "检查依赖包..."
if ! pip show ollama &> /dev/null; then
    echo "正在安装依赖包..."
    pip install -r requirements.txt
    echo "✓ 依赖包安装完成"
else
    echo "✓ 依赖包已安装"
fi

# 检查Ollama服务
echo ""
echo "检查Ollama服务..."
if ! command -v ollama &> /dev/null; then
    echo "❌ Ollama未安装"
    echo "请运行: brew install ollama"
    exit 1
fi

if ! pgrep -x "ollama" > /dev/null; then
    echo "启动Ollama服务..."
    brew services start ollama
    sleep 3
fi
echo "✓ Ollama服务运行中"

# 检查模型
echo ""
echo "检查Qwen2.5-3B模型..."
if ! ollama list | grep -q "qwen2.5:3b"; then
    echo "模型未下载，正在下载（约1.9GB）..."
    ollama pull qwen2.5:3b
    echo "✓ 模型下载完成"
else
    echo "✓ 模型已就绪"
fi

# 启动应用
echo ""
echo "=========================================="
echo "启动芙宁娜AI应用..."
echo "=========================================="
echo ""
echo "访问地址: http://localhost:7860"
echo "按 Ctrl+C 停止服务"
echo ""

cd src
python app.py

