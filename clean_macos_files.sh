#!/bin/bash
# 清理 macOS 临时文件的脚本

echo "🧹 开始清理 macOS 临时文件..."

# 获取脚本所在目录
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

echo "📁 当前目录: $(pwd)"

# 删除 .DS_Store 文件
echo "删除 .DS_Store 文件..."
find . -name ".DS_Store" -type f -delete 2>/dev/null
DS_COUNT=$(find . -name ".DS_Store" -type f 2>/dev/null | wc -l)

# 删除 ._* 资源分支文件
echo "删除 ._* 资源分支文件..."
find . -name "._*" -type f -delete 2>/dev/null
RF_COUNT=$(find . -name "._*" -type f 2>/dev/null | wc -l)

# 删除其他 macOS 临时文件
echo "删除其他 macOS 临时文件..."
find . -name ".Spotlight-V100" -type d -exec rm -rf {} + 2>/dev/null
find . -name ".Trashes" -type d -exec rm -rf {} + 2>/dev/null
find . -name ".fseventsd" -type d -exec rm -rf {} + 2>/dev/null
find . -name ".TemporaryItems" -type d -exec rm -rf {} + 2>/dev/null

echo ""
echo "✅ 清理完成！"
echo "📊 统计："
echo "   - .DS_Store 文件剩余: $DS_COUNT 个"
echo "   - ._* 文件剩余: $RF_COUNT 个"
echo ""
echo "💡 提示：如果文件继续出现，请运行以下命令："
echo "   defaults write com.apple.desktopservices DSDontWriteNetworkStores true"

