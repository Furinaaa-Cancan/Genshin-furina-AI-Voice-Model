# 🚀 芙宁娜语音训练 - 快速开始

> 从删除旧文件到完成训练的完整流程

---

## ✅ 当前状态

- ✅ 已删除旧的GPT-SoVITS文件（释放42.6GB）
- ✅ 原始音频文件：`/Volumes/Seagate/Furinaaa/语言/fyningna.wav` (1GB, 103分钟)
- ✅ 可用空间充足：1.6TB

---

## 📝 训练流程（6步完成）

### Step 1: 一键安装 GPT-SoVITS（15分钟）

```bash
cd /Volumes/Seagate/Furinaaa/furina-ai

# 运行自动安装脚本
bash scripts/setup_gpt_sovits_fresh.sh
```

这会自动：
- ✅ 克隆最新GPT-SoVITS
- ✅ 创建虚拟环境
- ✅ 安装所有依赖
- ✅ 下载预训练模型
- ✅ 准备训练目录

**如果下载预训练模型失败**，手动下载：
- 访问：https://huggingface.co/lj1995/GPT-SoVITS
- 下载模型到：`GPT-SoVITS/GPT_SoVITS/pretrained_models/`

---

### Step 2: 预处理音频（30分钟）

```bash
cd /Volumes/Seagate/Furinaaa/furina-ai

# 转换为单声道
python3 scripts/prepare_for_training.py
```

**可选但强烈推荐**：使用FFmpeg优化音频

```bash
# 标准化音频质量
ffmpeg -i data/voice_processed/fyningna_mono.wav \
  -ar 32000 \
  -ac 1 \
  -sample_fmt s16 \
  -af "loudnorm=I=-16:TP=-1.5:LRA=11" \
  data/voice_processed/furina_final.wav
```

**如果有背景音乐**，使用UVR5去除：
- 下载：https://github.com/Anjok07/ultimatevocalremovergui
- 选择模型：UVR-MDX-NET-Inst_HQ_3
- 处理音频，导出纯人声

---

### Step 3: 启动 WebUI（1分钟）

```bash
cd /Volumes/Seagate/Furinaaa/GPT-SoVITS

# 激活虚拟环境
source venv/bin/activate

# 启动WebUI
python webui.py
```

浏览器会自动打开：`http://localhost:9874`

---

### Step 4: 数据处理（40分钟）

#### 在WebUI中操作：

**4.1 上传音频**
- 进入 "0-数据处理" 标签页
- 上传：`/Volumes/Seagate/Furinaaa/furina-ai/data/voice_processed/furina_final.wav`

**4.2 音频切片**
```
静音检测阈值: -40 dB
最小音频片段: 2 秒
最大音频片段: 10 秒
```
点击"开始切片" → 等待5-10分钟

**4.3 ASR自动标注**
```
ASR模型: faster-whisper-large-v3
语言: 中文
```
点击"开始ASR标注" → 等待20-40分钟

**4.4 手动校对（最重要！）**
- 逐个检查前100个片段
- 修正ASR错误
- 删除质量差的片段
- 目标：保留600+个高质量片段

---

### Step 5: 训练模型（4-8小时）

#### 5.1 训练 SoVITS（2-4小时）

进入 "1a-SoVITS训练" 标签页

**配置**：
```
实验名称: furina_voice_v1
批次大小: 6 (Mac M4 Pro)
学习率: 0.0005
总epoch数: 15
保存频率: 3
```

点击"开始训练" → 等待训练完成

**选择最佳模型**：通常是epoch 12-15

#### 5.2 训练 GPT（2-4小时）

进入 "1b-GPT训练" 标签页

**配置**：
```
实验名称: furina_voice_gpt_v1
批次大小: 6
学习率: 0.0001
总epoch数: 20
保存频率: 4
```

加载刚才训练的SoVITS模型，点击"开始训练"

**选择最佳模型**：通常是epoch 16-20

---

### Step 6: 测试和导出（30分钟）

#### 6.1 在WebUI中测试

进入 "2-GPT-SoVITS推理" 标签页

**加载模型**：
- GPT模型：选择训练好的最佳checkpoint
- SoVITS模型：选择训练好的最佳checkpoint

**准备参考音频**：
- 从训练数据中选一个高质量片段（3-8秒）
- 例如："哼哼～你好呐！"

**测试文本**：
```
哼哼～你好呀！
本神今天心情很好！
来点马卡龙就更完美了呢！
```

#### 6.2 调整参数

如果效果不理想：
```
音色不像 → 降低 temperature (0.6-0.7)
发音不准 → 降低 top_k (5-8)
语音僵硬 → 提高 temperature (0.9-1.1)
```

#### 6.3 导出模型

```bash
# 创建模型目录
mkdir -p /Volumes/Seagate/Furinaaa/furina-ai/models/furina_voice

# 复制GPT模型（替换XXX为实际的checkpoint编号）
cp /Volumes/Seagate/Furinaaa/GPT-SoVITS/GPT_weights_v2Pro/furina_voice_gpt_v1/furina_voice_gpt_v1_e16_sXXXX.ckpt \
   /Volumes/Seagate/Furinaaa/furina-ai/models/furina_voice/gpt.ckpt

# 复制SoVITS模型
cp /Volumes/Seagate/Furinaaa/GPT-SoVITS/SoVITS_weights_v2Pro/furina_voice_v1/furina_voice_v1_e12_sXXXX.pth \
   /Volumes/Seagate/Furinaaa/furina-ai/models/furina_voice/sovits.pth

# 复制参考音频
cp /path/to/your/reference.wav \
   /Volumes/Seagate/Furinaaa/furina-ai/models/furina_voice/reference.wav
```

---

## 🧪 测试独立TTS

```bash
cd /Volumes/Seagate/Furinaaa/furina-ai

# 运行独立测试
python3 test_tts_standalone.py
```

如果成功，会生成测试音频到 `test_audio_output/`

---

## 🎯 集成到AI系统

模型准备好后，启动完整系统：

```bash
# 终端1: 启动后端
cd /Volumes/Seagate/Furinaaa/furina-ai/src
python app.py

# 终端2: 启动前端
cd /Volumes/Seagate/Furinaaa/furina-ai/furina-website
python3 -m http.server 3000
```

访问：`http://localhost:3000`

---

## ⏱️ 时间线总结

| 时间 | 任务 | 状态 |
|------|------|------|
| 0:00 | 运行安装脚本 | ⏳ |
| 0:15 | 预处理音频 | ⏳ |
| 0:45 | 启动WebUI | ⏳ |
| 1:25 | 数据处理完成 | ⏳ |
| 5:25 | SoVITS训练完成 | ⏳ |
| 9:25 | GPT训练完成 | ⏳ |
| 10:00 | 测试和集成 | ⏳ |

**总计：约10小时**

---

## 📞 需要帮助？

### 常见问题

**Q: 安装脚本失败**
```bash
# 手动执行每一步，查看具体错误
cd /Volumes/Seagate/Furinaaa
git clone https://github.com/RVC-Boss/GPT-SoVITS.git
cd GPT-SoVITS
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

**Q: WebUI无法打开**
```bash
# 检查端口
lsof -i :9874

# 更换端口
python webui.py --port 9875
```

**Q: 训练太慢**
```bash
# 降低batch size
# 在WebUI中将batch_size改为4

# 或使用云GPU
# Google Colab: https://colab.research.google.com/
# AutoDL: https://www.autodl.com/
```

**Q: 内存不足**
- 关闭其他应用
- 降低batch_size到4或2
- 重启Mac

---

## 🎉 完成后

训练完成后，你将拥有：

✅ 芙宁娜的专属语音模型  
✅ 可以说任何文本的TTS系统  
✅ 集成了语音的完整AI对话系统  
✅ 真正能开口说话的芙宁娜！

---

**现在开始第一步：运行安装脚本！** 🚀

```bash
cd /Volumes/Seagate/Furinaaa/furina-ai
bash scripts/setup_gpt_sovits_fresh.sh
```
