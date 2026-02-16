# GPT-SoVITS 集成指南

## 🎯 目标

使用GPT-SoVITS训练芙宁娜的语音模型，实现高质量的语音克隆。

## 📦 准备工作

### 1. 克隆GPT-SoVITS仓库

```bash
cd /Volumes/Seagate/Furinaaa/furina-ai
git clone https://github.com/RVC-Boss/GPT-SoVITS.git
cd GPT-SoVITS
```

### 2. 安装依赖

```bash
pip install -r requirements.txt
```

### 3. 下载预训练模型

GPT-SoVITS需要预训练基础模型：

```bash
# 创建模型目录
mkdir -p GPT_SoVITS/pretrained_models

# 下载模型（从官方或Hugging Face）
# s1bert25hz-2kh-longer-epoch=68e-step=50232.ckpt
# s2G488k.pth
```

## 📁 数据准备

### 1. 整理芙宁娜语音数据

```bash
# 项目数据目录结构
furina-ai/data/
├── voice_raw/              # 原始下载的语音文件
│   ├── furina_001.wav
│   ├── furina_002.wav
│   └── ...
├── voice_processed/        # UVR5处理后（去伴奏）
│   ├── furina_001_vocal.wav
│   ├── furina_002_vocal.wav
│   └── ...
└── text/
    └── voice_labels.json   # 文本标注
```

### 2. 数据质量要求

- ✅ **格式**: WAV（推荐）或FLAC
- ✅ **采样率**: 32kHz, 40kHz, 或 48kHz
- ✅ **位深**: 16-bit 或 24-bit
- ✅ **时长**: 单条 2-15秒
- ✅ **总时长**: 20-60分钟
- ✅ **质量**: 清晰、无噪音、无背景音乐
- ✅ **情感**: 多样化（高兴、生气、平静等）

### 3. 使用UVR5去除背景音

如果下载的语音包含背景音乐：

```bash
# 下载UVR5
# https://github.com/Anjok07/ultimatevocalremovergui

# 或使用命令行版本
pip install audio-separator
audio-separator input.wav --model_name UVR-MDX-NET-Inst_HQ_3
```

## 🚀 训练流程

### 方法1：使用WebUI（推荐新手）

#### 1. 启动WebUI

```bash
cd GPT-SoVITS
python webui.py
```

浏览器会自动打开 `http://localhost:9874`

#### 2. 数据处理

在WebUI的"数据处理"页面：

1. **上传音频**: 选择处理好的音频文件
2. **自动切分**: 系统自动切分成合适的片段
3. **文本标注**: 输入或导入对应的文本
4. **质量检查**: 预听确认音频和文本匹配

#### 3. 训练SoVITS模型

1. 进入"SoVITS训练"页面
2. 设置训练参数：
   - Batch Size: 4-8（根据GPU显存）
   - Learning Rate: 2e-4
   - Epochs: 8-15
3. 点击"开始训练"
4. 等待训练完成（约2-4小时）

#### 4. 训练GPT模型

1. 进入"GPT训练"页面
2. 加载训练好的SoVITS模型
3. 设置GPT训练参数：
   - Batch Size: 4-8
   - Learning Rate: 1.5e-4
   - Epochs: 15-25
4. 开始训练（约2-4小时）

#### 5. 推理测试

1. 进入"推理"页面
2. 加载训练好的模型
3. 上传参考音频（芙宁娜的一句话）
4. 输入要合成的文本
5. 生成并试听效果

### 方法2：命令行训练（高级）

#### 1. 准备配置文件

```yaml
# configs/sovits_config.yaml
训练配置...
```

#### 2. 运行训练脚本

```bash
# 训练SoVITS
python GPT_SoVITS/s2_train.py

# 训练GPT
python GPT_SoVITS/s1_train.py
```

## 🔗 集成到芙宁娜AI

### 1. 复制训练好的模型

```bash
# 将模型复制到项目目录
cp GPT-SoVITS/logs/furina/*.ckpt ../models/gpt_sovits/furina/
cp GPT-SoVITS/logs/furina/*.pth ../models/gpt_sovits/furina/
```

### 2. 更新配置文件

编辑 `configs/tts_config.yaml`:

```yaml
tts:
  provider: "gpt-sovits"
  models:
    gpt_model: "models/gpt_sovits/furina/furina-gpt.ckpt"
    sovits_model: "models/gpt_sovits/furina/furina-sovits.pth"
  reference:
    audio_path: "data/voice_processed/furina_ref.wav"
    text: "哼哼～你好呐！"
    language: "zh"
```

### 3. 更新TTS服务代码

在 `src/tts_service.py` 中实现实际的GPT-SoVITS调用：

```python
# 加载模型
from GPTSoVITS import TTS

self.tts_model = TTS(
    gpt_path=self.gpt_model_path,
    sovits_path=self.sovits_model_path,
    device=self.device
)

# 合成语音
audio = self.tts_model.synthesize(
    text=text,
    reference_audio=self.reference_audio,
    reference_text=self.reference_text,
    language="zh"
)
```

### 4. 测试集成

```bash
cd src
python tts_service.py
```

## 📊 性能优化

### Mac M4 Pro优化

```python
# 使用MPS加速
device = "mps" if torch.backends.mps.is_available() else "cpu"

# 启用混合精度
torch.set_default_dtype(torch.float16)

# 优化批处理
batch_size = 4
```

### 推理加速

- **模型量化**: 将FP32模型量化为FP16
- **批处理**: 一次合成多句话
- **缓存**: 缓存常用的合成结果

## ⚠️ 常见问题

### 1. 训练时内存不足

**解决方法**:
- 减小batch_size
- 使用更短的音频片段
- 启用梯度累积

### 2. 合成的声音不像芙宁娜

**原因**:
- 训练数据不足或质量差
- 训练轮数不够
- 参考音频选择不当

**解决**:
- 增加高质量训练数据
- 延长训练时间
- 选择更有代表性的参考音频

### 3. 合成速度慢

**优化**:
- 使用GPU/MPS加速
- 减小模型batch size
- 使用更小的模型配置

## 📚 参考资源

- [GPT-SoVITS GitHub](https://github.com/RVC-Boss/GPT-SoVITS)
- [GPT-SoVITS文档](https://github.com/RVC-Boss/GPT-SoVITS/wiki)
- [B站教程](https://www.bilibili.com/video/BV1jCYdeTEDV/)
- [语音克隆原理](https://arxiv.org/abs/2305.xxxxx)

## ✅ 检查清单

训练前：
- [ ] 下载并整理芙宁娜语音数据
- [ ] 使用UVR5去除背景音
- [ ] 准备文本标注
- [ ] 检查数据质量
- [ ] 下载预训练模型

训练中：
- [ ] 启动SoVITS训练
- [ ] 监控loss曲线
- [ ] 定期测试效果
- [ ] 启动GPT训练
- [ ] 保存最佳模型

训练后：
- [ ] 测试推理效果
- [ ] 调整参数优化
- [ ] 集成到芙宁娜AI
- [ ] 端到端测试

---

**祝训练成功！让芙宁娜真正开口说话吧！** 🎉

