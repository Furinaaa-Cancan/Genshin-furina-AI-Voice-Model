#!/bin/bash
# Ollama性能优化脚本 - 充分利用M4 Pro的12核CPU和16核GPU

echo "🚀 优化Ollama性能配置（M4 Pro）"
echo "================================"

# 检查Ollama是否在运行
if ! pgrep -x "ollama" > /dev/null; then
    echo "⚠️  Ollama未运行，启动中..."
    ollama serve > /dev/null 2>&1 &
    sleep 3
fi

# 设置环境变量（这些设置在当前session有效）
export OLLAMA_NUM_PARALLEL=4          # 允许4个并行请求
export OLLAMA_MAX_LOADED_MODELS=2     # 最多加载2个模型到内存
export OLLAMA_NUM_GPU=1                # 使用1个GPU（MPS）
export OLLAMA_FLASH_ATTENTION=1        # 启用Flash Attention加速
export OLLAMA_NUM_THREAD=12            # 使用全部12个CPU核心

echo "✅ 环境变量已设置："
echo "   - 并行请求数: 4"
echo "   - 最大模型数: 2"
echo "   - GPU数量: 1 (MPS)"
echo "   - Flash Attention: 启用"
echo "   - CPU线程数: 12核"
echo ""
echo "⚠️  这些设置在当前终端会话有效"
echo "⚠️  要永久生效，请将这些export语句添加到 ~/.zshrc"
echo ""
echo "📝 永久配置命令："
echo "cat >> ~/.zshrc << 'EOF'"
echo "# Ollama性能优化（M4 Pro）"
echo "export OLLAMA_NUM_PARALLEL=4"
echo "export OLLAMA_MAX_LOADED_MODELS=2"
echo "export OLLAMA_NUM_GPU=1"
echo "export OLLAMA_FLASH_ATTENTION=1"
echo "export OLLAMA_NUM_THREAD=12"
echo "EOF"
echo ""
echo "然后运行: source ~/.zshrc && ollama serve"
