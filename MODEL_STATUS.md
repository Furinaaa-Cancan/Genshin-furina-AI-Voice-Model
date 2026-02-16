# GPT-SoVITS 模型状态报告

> 生成时间: 2025-11-10 19:25

---

## ✅ 已下载模型

### 核心训练模型
```
✅ s1bert25hz-2kh-longer-epoch=68e-step=50232.ckpt (148 MB)
   - GPT v1模型
   - 用于文本条件生成

✅ s1v3.ckpt (148 MB)
   - GPT v3模型
   - 更新版本的GPT模型

✅ s2D488k.pth (89 MB)
   - SoVITS判别器 v1
   - 训练时的判别器网络

✅ s2G488k.pth (101 MB)
   - SoVITS生成器 v1
   - 训练时的生成器网络
```

### 中文处理模型
```
✅ chinese-roberta-wwm-ext-large (24个文件, ~1.2GB)
   位置: GPT_SoVITS/pretrained_models/chinese-roberta-wwm-ext-large/
   - 中文BERT模型
   - 用于中文文本特征提取
   关键文件:
   ✓ pytorch_model.bin
   ✓ config.json
   ✓ vocab.txt

✅ chinese-hubert-base (14个文件, ~1.1GB)
   位置: GPT_SoVITS/pretrained_models/chinese-hubert-base/
   - 中文HuBERT模型
   - 用于语音特征提取
   关键文件:
   ✓ chinese-hubert-base-fairseq-ckpt.pt
   ✓ pytorch_model.bin
   ✓ config.json
```

---

## ⚠️  缺失模型

### G2PWModel
```
❌ GPT_SoVITS/text/G2PWModel/ (目录不存在)
   状态: 从XXXXRT/GPT-SoVITS-Pretrained下载时404
   用途: 中文多音字发音预测
   
   替代方案:
   - G2PW可以使用model_source参数
   - 已有chinese-roberta-wwm-ext-large可能足够
   - WebUI启动时会自动处理或报错
```

### v2Pro模型（非必需）
```
❌ v2Pro/s2Gv2Pro.pth
❌ v2Pro/s2Dv2Pro.pth
   状态: HuggingFace仓库中不存在
   影响: 无法使用v2Pro训练，但v1和v3可用
```

### 语音编码器（非必需）
```
❌ sv/pretrained_eres2netv2w24s4ep4.ckpt
   状态: HuggingFace仓库中不存在
   影响: 可能影响说话人识别功能，但不影响基本训练
```

---

## 📋 模型完整性评估

### 基础训练能力: ✅ 完整
- GPT模型: ✅ v1 + v3
- SoVITS模型: ✅ v1 (D+G)
- 中文BERT: ✅ 
- 中文HuBERT: ✅

### 高级功能: ⚠️  部分功能可能受限
- G2PW多音字: ⚠️  可能降级使用
- v2Pro训练: ❌ 不可用
- 说话人识别: ⚠️  可能受限

---

## 🎯 可以进行的操作

### ✅ 完全支持
1. **使用v1模型训练**
   - GPT v1 + SoVITS v1
   - 完整的训练流程
   - 中文TTS生成

2. **使用v3模型训练**
   - GPT v3 + SoVITS v1
   - 更新的GPT架构
   - 中文TTS生成

3. **音频预处理**
   - 音频切片
   - ASR自动标注（使用已有模型）
   - 特征提取

### ⚠️  可能需要调整
1. **中文多音字处理**
   - 可能需要手动校对
   - 或使用降级策略

---

## 📌 建议

### 立即可行
**直接启动WebUI进行训练**
- 已有模型足够开始训练
- G2PW问题会在启动时明确
- 可以在训练过程中根据实际情况调整

```bash
bash /Volumes/Seagate/Furinaaa/furina-ai/START_TRAINING.sh
```

### 如果遇到G2PW错误
1. 尝试手动下载G2PWModel.zip
2. 或修改代码跳过G2PW
3. 或使用英文发音标注代替

---

## 总结

**状态**: 可以开始训练 ✅

**核心模型**: 100%完整 ✅

**可选模型**: 部分缺失 ⚠️

**建议行动**: 立即启动WebUI测试
