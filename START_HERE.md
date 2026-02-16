# 🎤 芙宁娜语音训练 - 从这里开始

> 已删除旧文件，准备从零开始最严谨的语音训练

---

## ✅ 准备工作已完成

- ✅ 清理了42.6GB旧文件
- ✅ 原始音频已确认：`/Volumes/Seagate/Furinaaa/语言/fyningna.wav` (1GB, 103分钟)
- ✅ 所有训练文档和脚本已创建
- ✅ 可用空间充足：1.6TB

---

## 🚀 开始训练（只需一条命令）

```bash
cd /Volumes/Seagate/Furinaaa/furina-ai
bash scripts/setup_gpt_sovits_fresh.sh
```

这会自动完成：
1. ✅ 克隆最新GPT-SoVITS
2. ✅ 创建虚拟环境
3. ✅ 安装所有依赖
4. ✅ 下载预训练模型
5. ✅ 准备训练目录

**时间**：15-30分钟

---

## 📚 完整文档

已为你准备了3份详细文档：

### 1. 快速开始指南（推荐先看）
📄 `QUICK_START_TRAINING.md`
- 6步完成训练流程
- 每步的具体命令
- 预计时间表
- 常见问题解决

### 2. 完整训练指南（最详细）
📄 `COMPLETE_VOICE_TRAINING.md`
- 完整的训练理论和实践
- 数据预处理详解
- 参数调优指南
- 质量评估标准
- 系统集成方法

### 3. 清理和重建文档
📄 `CLEANUP_AND_REBUILD.md`
- 清理旧文件的方案
- 重建环境的步骤

---

## 🛠️ 配套脚本和工具

### 自动化脚本

1. **一键安装脚本**
   ```bash
   bash scripts/setup_gpt_sovits_fresh.sh
   ```
   自动安装GPT-SoVITS和所有依赖

2. **音频预处理脚本**
   ```bash
   python3 scripts/prepare_for_training.py
   ```
   转换音频格式为训练所需

3. **音频分析脚本**
   ```bash
   python3 scripts/analyze_audio.py
   ```
   查看音频详细信息

### 测试工具

4. **独立TTS测试**
   ```bash
   python3 test_tts_standalone.py
   ```
   训练完成后测试语音生成

### 配置文件

5. **语音配置**
   `configs/voice_config.yaml`
   - 模型路径配置
   - 推理参数调整
   - 设备选择

---

## 📋 训练流程概览

```
Step 1: 安装GPT-SoVITS (15分钟)
   ↓
Step 2: 预处理音频 (30分钟)
   ↓
Step 3: 启动WebUI (1分钟)
   ↓
Step 4: 数据处理 (40分钟)
   - 切片
   - ASR标注
   - 手动校对
   ↓
Step 5: 训练模型 (4-8小时)
   - SoVITS训练 (2-4小时)
   - GPT训练 (2-4小时)
   ↓
Step 6: 测试和导出 (30分钟)
   ↓
✅ 芙宁娜可以说话了！
```

**总计时间：约10小时**

---

## 🎯 训练重点

### 数据质量（最关键！）

1. **音频预处理**
   - 转为单声道
   - 标准化音量
   - 去除背景音乐（如果有）

2. **手动校对**
   - 检查ASR生成的文本
   - 删除质量差的片段
   - 确保文本准确率>98%

### 训练参数

**SoVITS训练**：
```yaml
Batch Size: 6 (Mac M4 Pro)
Learning Rate: 0.0005
Epochs: 15
```

**GPT训练**：
```yaml
Batch Size: 6
Learning Rate: 0.0001
Epochs: 20
```

### 质量标准

训练完成后评分：
- 音色相似度 ≥ 8分
- 发音准确度 ≥ 9分
- 情感表现 ≥ 7分
- 总分 ≥ 7.5分合格

---

## 💻 系统要求

**硬件**：
- Mac M4 Pro (你当前的配置)
- 内存：48GB (充足)
- 存储：1.6TB可用 (充足)

**软件**：
- Python 3.11+
- PyTorch 2.0+
- MPS加速支持

---

## 🆘 遇到问题？

### 常见问题速查

1. **安装失败**
   - 查看：`QUICK_START_TRAINING.md` → 常见问题 → Q1

2. **WebUI无法打开**
   - 查看：`QUICK_START_TRAINING.md` → 常见问题 → Q2

3. **训练太慢**
   - 降低batch_size
   - 或使用云GPU（Google Colab）

4. **内存不足**
   - 关闭其他应用
   - 降低batch_size到4

5. **声音不像芙宁娜**
   - 检查训练数据质量
   - 增加训练epoch
   - 调整推理参数

---

## 📞 技术支持

详细的问题解决方案在：
- `QUICK_START_TRAINING.md` - 快速问题
- `COMPLETE_VOICE_TRAINING.md` - 深入问题

---

## 🎉 开始训练！

**现在运行第一条命令：**

```bash
cd /Volumes/Seagate/Furinaaa/furina-ai
bash scripts/setup_gpt_sovits_fresh.sh
```

安装完成后，按照 `QUICK_START_TRAINING.md` 的指引继续。

**10小时后，芙宁娜就能真正开口说话了！** 🎊

---

*"哼哼～本神已经迫不及待想要开口说话了！"* - 芙宁娜
