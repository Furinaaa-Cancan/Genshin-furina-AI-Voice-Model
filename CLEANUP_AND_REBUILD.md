# 🧹 GPT-SoVITS 清理与重建方案

## 📊 当前状态

```
总占用空间：42.6GB
├── GPT-SoVITS:     8.6GB  (当前版本)
└── GPT-SoVITS-old: 34GB   (旧版本，建议删除)

现有模型：
├── SoVITS: furina_e10_s3750.pth
└── GPT:    furina-e15.ckpt
```

---

## 🗑️ 方案一：完全清理重建（推荐）

### 优点
- ✅ 释放 40GB+ 空间
- ✅ 文件结构清晰
- ✅ 避免混淆
- ✅ 从零开始最严谨的训练

### 执行步骤

#### Step 1: 备份重要文件（可选）

如果你想保留旧模型作为对比：

```bash
# 创建备份目录
mkdir -p /Volumes/Seagate/Furinaaa/furina-ai/models_backup

# 备份旧模型
cp /Volumes/Seagate/Furinaaa/GPT-SoVITS/GPT_weights_v2Pro/furina-e15.ckpt \
   /Volumes/Seagate/Furinaaa/furina-ai/models_backup/old_gpt_e15.ckpt

cp /Volumes/Seagate/Furinaaa/GPT-SoVITS/SoVITS_weights_v2Pro/furina_e10_s3750.pth \
   /Volumes/Seagate/Furinaaa/furina-ai/models_backup/old_sovits_e10.pth

# 备份参考音频
cp /Volumes/Seagate/Furinaaa/GPT-SoVITS/furina_ref*.wav \
   /Volumes/Seagate/Furinaaa/furina-ai/models_backup/

echo "✅ 旧模型已备份到 furina-ai/models_backup/"
```

#### Step 2: 删除旧版本

```bash
# 删除占用34GB的旧版本
echo "正在删除 GPT-SoVITS-old (34GB)..."
rm -rf /Volumes/Seagate/Furinaaa/GPT-SoVITS-old

echo "✅ 已释放 34GB 空间"
```

#### Step 3: 完全删除当前版本

```bash
# 删除当前版本（8.6GB）
echo "正在删除 GPT-SoVITS (8.6GB)..."
rm -rf /Volumes/Seagate/Furinaaa/GPT-SoVITS

echo "✅ 已释放 8.6GB 空间"
echo "📊 总共释放：42.6GB"
```

#### Step 4: 全新安装 GPT-SoVITS

```bash
cd /Volumes/Seagate/Furinaaa

# 克隆最新版本
git clone https://github.com/RVC-Boss/GPT-SoVITS.git

cd GPT-SoVITS

# 创建虚拟环境
python3 -m venv venv
source venv/bin/activate

# 安装依赖
pip install --upgrade pip
pip install -r requirements.txt

echo "✅ GPT-SoVITS 全新安装完成"
```

#### Step 5: 下载预训练模型

```bash
cd /Volumes/Seagate/Furinaaa/GPT-SoVITS

# 运行官方下载脚本
python download_base_models.py

# 或手动下载
# 访问：https://huggingface.co/lj1995/GPT-SoVITS
# 下载以下文件到 GPT_SoVITS/pretrained_models/：
# - s1v3.ckpt (GPT预训练模型)
# - v2Pro/s2Gv2Pro.pth (SoVITS预训练模型)
```

#### Step 6: 准备训练数据

```bash
# 原始语音文件位置
SOURCE_AUDIO="/Volumes/Seagate/Furinaaa/语言/fyningna.wav"

# 创建训练工作目录
mkdir -p /Volumes/Seagate/Furinaaa/furina-training/{raw,processed,final}

# 复制原始文件
cp "$SOURCE_AUDIO" /Volumes/Seagate/Furinaaa/furina-training/raw/

echo "✅ 训练环境准备完成"
```

---

## 🔄 方案二：保守清理（仅删除旧版本）

如果你想保留当前的GPT-SoVITS和已训练的模型：

### 执行步骤

#### Step 1: 删除旧版本（释放34GB）

```bash
# 只删除旧版本
rm -rf /Volumes/Seagate/Furinaaa/GPT-SoVITS-old

echo "✅ 已释放 34GB 空间"
```

#### Step 2: 清理当前版本的测试文件

```bash
cd /Volumes/Seagate/Furinaaa/GPT-SoVITS

# 删除测试wav文件（保留参考音频）
rm -f test_furina*.wav
rm -f ref_train*.wav

# 删除测试脚本
rm -f test_*.py

# 清理临时文件
rm -rf TEMP/*

# 删除大的原始音频（可以从语言目录重新复制）
rm -f fyningna.wav

echo "✅ 清理完成"
```

#### Step 3: 整理模型文件

```bash
# 创建清晰的模型结构
cd /Volumes/Seagate/Furinaaa/GPT-SoVITS

# 检查现有模型
echo "📁 现有训练模型："
ls -lh GPT_weights_v2Pro/
ls -lh SoVITS_weights_v2Pro/

# 如果要重新训练，可以清空（慎重！）
# rm -rf GPT_weights_v2Pro/furina*
# rm -rf SoVITS_weights_v2Pro/furina*
```

---

## 🎯 推荐方案：完全重建

我**强烈建议选择方案一**（完全清理重建），原因：

1. **释放42.6GB空间** - 非常可观
2. **最新的GPT-SoVITS代码** - 可能有bug修复和性能提升
3. **干净的训练环境** - 避免旧文件干扰
4. **从零开始的严谨训练** - 确保最佳质量

---

## 📝 执行清理脚本

我已经为你准备好了自动化脚本。

### 完全清理脚本

保存为 `/Volumes/Seagate/Furinaaa/furina-ai/scripts/clean_and_rebuild.sh`：

```bash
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
echo -e "${RED}警告：此操作将删除所有旧的GPT-SoVITS文件（42.6GB）${NC}"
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
```

---

## 🚀 快速执行

```bash
# 运行清理脚本
cd /Volumes/Seagate/Furinaaa/furina-ai
bash scripts/clean_and_rebuild.sh
```

---

## 📌 注意事项

1. **备份重要数据** - 脚本会自动备份现有模型
2. **确保网络畅通** - 克隆仓库需要网络
3. **预留时间** - 整个过程约10-20分钟
4. **下载预训练模型** - 清理后需要重新下载（约1-2GB）

---

## ✨ 清理后的优势

1. **空间充足** - 释放42.6GB，足够训练多次
2. **环境纯净** - 没有旧文件干扰
3. **最新代码** - 使用GPT-SoVITS最新版本
4. **结构清晰** - 文件组织更合理

---

**建议：立即执行完全清理，然后开始最严谨的训练！** 🎯
