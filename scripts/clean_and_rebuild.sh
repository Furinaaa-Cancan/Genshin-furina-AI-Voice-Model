#!/bin/bash

set -e  # 遇到错误立即停止

echo "======================================"
echo "  GPT-SoVITS 完全清理与重建"
echo "======================================"
echo ""

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 确认操作
echo -e "${RED}警告：此操作将删除所有旧的GPT-SoVITS文件（约42.6GB）${NC}"
echo ""
echo "将要执行："
echo "  1. 备份现有模型到 furina-ai/models_backup/"
echo "  2. 删除 GPT-SoVITS-old (34GB)"
echo "  3. 删除 GPT-SoVITS (8.6GB)"
echo "  4. 全新克隆和安装 GPT-SoVITS"
echo ""
read -p "确认继续吗？(yes/no): " confirm

if [ "$confirm" != "yes" ]; then
    echo "操作已取消"
    exit 0
fi

echo ""
echo "======================================"
echo "  Step 1: 备份现有模型"
echo "======================================"

BACKUP_DIR="/Volumes/Seagate/Furinaaa/furina-ai/models_backup"
mkdir -p "$BACKUP_DIR"

if [ -f "/Volumes/Seagate/Furinaaa/GPT-SoVITS/GPT_weights_v2Pro/furina-e15.ckpt" ]; then
    cp /Volumes/Seagate/Furinaaa/GPT-SoVITS/GPT_weights_v2Pro/furina-e15.ckpt \
       "$BACKUP_DIR/old_gpt_e15.ckpt"
    echo -e "${GREEN}✓${NC} GPT模型已备份"
fi

if [ -f "/Volumes/Seagate/Furinaaa/GPT-SoVITS/SoVITS_weights_v2Pro/furina_e10_s3750.pth" ]; then
    cp /Volumes/Seagate/Furinaaa/GPT-SoVITS/SoVITS_weights_v2Pro/furina_e10_s3750.pth \
       "$BACKUP_DIR/old_sovits_e10.pth"
    echo -e "${GREEN}✓${NC} SoVITS模型已备份"
fi

# 备份参考音频
cp /Volumes/Seagate/Furinaaa/GPT-SoVITS/furina_ref*.wav "$BACKUP_DIR/" 2>/dev/null || true

echo -e "${GREEN}✅ 备份完成${NC}"
echo ""

echo "======================================"
echo "  Step 2: 删除旧版本"
echo "======================================"

if [ -d "/Volumes/Seagate/Furinaaa/GPT-SoVITS-old" ]; then
    echo "删除 GPT-SoVITS-old (34GB)..."
    rm -rf /Volumes/Seagate/Furinaaa/GPT-SoVITS-old
    echo -e "${GREEN}✅ 已释放 34GB 空间${NC}"
else
    echo "GPT-SoVITS-old 不存在，跳过"
fi

echo ""

echo "======================================"
echo "  Step 3: 删除当前版本"
echo "======================================"

if [ -d "/Volumes/Seagate/Furinaaa/GPT-SoVITS" ]; then
    echo "删除 GPT-SoVITS (8.6GB)..."
    rm -rf /Volumes/Seagate/Furinaaa/GPT-SoVITS
    echo -e "${GREEN}✅ 已释放 8.6GB 空间${NC}"
else
    echo "GPT-SoVITS 不存在，跳过"
fi

echo ""
echo -e "${GREEN}📊 总共释放约 42.6GB 空间${NC}"
echo ""

echo "======================================"
echo "  Step 4: 全新克隆 GPT-SoVITS"
echo "======================================"

cd /Volumes/Seagate/Furinaaa

echo "克隆最新版本..."
git clone https://github.com/RVC-Boss/GPT-SoVITS.git

echo -e "${GREEN}✅ 克隆完成${NC}"
echo ""

echo "======================================"
echo "  Step 5: 安装依赖"
echo "======================================"

cd /Volumes/Seagate/Furinaaa/GPT-SoVITS

echo "创建虚拟环境..."
python3 -m venv venv

echo "激活虚拟环境并安装依赖..."
source venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt

echo -e "${GREEN}✅ 依赖安装完成${NC}"
echo ""

echo "======================================"
echo "  Step 6: 准备训练目录"
echo "======================================"

mkdir -p /Volumes/Seagate/Furinaaa/furina-training/{raw,processed,final}

# 复制原始语音文件
if [ -f "/Volumes/Seagate/Furinaaa/语言/fyningna.wav" ]; then
    cp /Volumes/Seagate/Furinaaa/语言/fyningna.wav \
       /Volumes/Seagate/Furinaaa/furina-training/raw/
    echo -e "${GREEN}✓${NC} 原始语音文件已复制"
fi

echo ""
echo "======================================"
echo "  ✅ 清理与重建完成！"
echo "======================================"
echo ""
echo "下一步操作："
echo "  1. 下载预训练模型："
echo "     cd /Volumes/Seagate/Furinaaa/GPT-SoVITS"
echo "     python download_base_models.py"
echo ""
echo "  2. 启动WebUI开始训练："
echo "     source venv/bin/activate"
echo "     python webui.py"
echo ""
echo "  3. 参考训练指南："
echo "     /Volumes/Seagate/Furinaaa/furina-ai/TRAINING_GUIDE.md"
echo ""
echo -e "${GREEN}祝训练顺利！${NC}"
