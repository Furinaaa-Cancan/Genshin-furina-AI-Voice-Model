# 🎤 芙宁娜语音训练完整方案

> 从零开始，最详细、最严谨的GPT-SoVITS训练和部署指南

---

## 📋 目录

1. [环境准备](#第一阶段环境准备)
2. [数据预处理](#第二阶段数据预处理)
3. [模型训练](#第三阶段模型训练)
4. [质量测试](#第四阶段质量测试)
5. [系统集成](#第五阶段系统集成)

---

## 🎯 训练目标

- ✅ 训练出高质量的芙宁娜语音克隆模型
- ✅ 实现文本到语音的实时生成
- ✅ 集成到芙宁娜AI对话系统
- ✅ 确保音色、韵律、情感都接近原声

---

## 第一阶段：环境准备

### Step 1.1: 安装 GPT-SoVITS

**执行命令**：
```bash
cd /Volumes/Seagate/Furinaaa

# 克隆最新版本
git clone https://github.com/RVC-Boss/GPT-SoVITS.git

cd GPT-SoVITS
```

**预计时间**：2-3分钟

### Step 1.2: 创建虚拟环境

```bash
cd /Volumes/Seagate/Furinaaa/GPT-SoVITS

# 创建Python虚拟环境
python3 -m venv venv

# 激活虚拟环境
source venv/bin/activate

# 升级pip
pip install --upgrade pip
```

### Step 1.3: 安装依赖

```bash
# 安装所有依赖（会花费5-10分钟）
pip install -r requirements.txt

# Mac M4 Pro特别优化（如果使用MPS）
pip install torch torchvision torchaudio
```

**验证安装**：
```bash
python3 << EOF
import torch
print(f"PyTorch版本: {torch.__version__}")
print(f"MPS可用: {torch.backends.mps.is_available()}")
EOF
```

预期输出：
```
PyTorch版本: 2.x.x
MPS可用: True
```

### Step 1.4: 下载预训练模型

GPT-SoVITS依赖预训练基础模型：

```bash
cd /Volumes/Seagate/Furinaaa/GPT-SoVITS

# 运行官方下载脚本
python download_base_models.py
```

这会下载：
- `s1v3.ckpt` - GPT预训练模型（约700MB）
- `s2Gv2Pro.pth` - SoVITS预训练模型（约300MB）
- 其他必需模型

**备用下载方式**（如果上面失败）：

```bash
# 创建模型目录
mkdir -p GPT_SoVITS/pretrained_models/v2Pro

# 从HuggingFace下载
# 访问：https://huggingface.co/lj1995/GPT-SoVITS
# 下载文件放到相应目录
```

**验证模型**：
```bash
ls -lh GPT_SoVITS/pretrained_models/
# 应该看到 s1v3.ckpt 和其他模型文件
```

---

## 第二阶段：数据预处理

### Step 2.1: 检查原始音频

```bash
# 原始音频位置
SOURCE_AUDIO="/Volumes/Seagate/Furinaaa/语言/fyningna.wav"

# 检查文件信息
file "$SOURCE_AUDIO"
ls -lh "$SOURCE_AUDIO"
```

预期信息：
```
- 格式：WAVE audio
- 大小：约1GB
- 时长：约103分钟
- 采样率：44100Hz
- 声道：立体声
```

### Step 2.2: 音频格式转换

创建预处理脚本：

```bash
cd /Volumes/Seagate/Furinaaa/furina-ai

# 运行转换脚本
python3 scripts/prepare_for_training.py
```

这会：
1. 将立体声转为单声道
2. 保持44100Hz采样率
3. 输出到 `data/voice_processed/fyningna_mono.wav`

### Step 2.3: 音频质量优化（推荐）

**使用FFmpeg进一步优化**：

```bash
# 创建最终训练文件
ffmpeg -i data/voice_processed/fyningna_mono.wav \
  -ar 32000 \
  -ac 1 \
  -sample_fmt s16 \
  -af "loudnorm=I=-16:TP=-1.5:LRA=11" \
  data/voice_processed/furina_final.wav
```

参数说明：
- `-ar 32000`: 32kHz采样率（GPT-SoVITS推荐）
- `-ac 1`: 单声道
- `-sample_fmt s16`: 16bit
- `loudnorm`: 音量标准化

### Step 2.4: 去除背景音乐（可选但推荐）

如果音频包含BGM，使用UVR5去除：

**方法1：GUI版本**
1. 下载UVR5：https://github.com/Anjok07/ultimatevocalremovergui
2. 安装Mac版DMG
3. 打开应用，选择模型：`UVR-MDX-NET-Inst_HQ_3`
4. 导入：`data/voice_processed/furina_final.wav`
5. 处理并导出纯人声

**方法2：命令行**
```bash
pip install audio-separator

audio-separator data/voice_processed/furina_final.wav \
  --model_name UVR-MDX-NET-Inst_HQ_3 \
  --output_dir data/voice_processed/
```

### Step 2.5: 质量检查

```bash
# 随机截取5个片段试听
for i in {1..5}; do
  start=$((RANDOM % 6000))
  ffmpeg -ss $start -i data/voice_processed/furina_final.wav \
    -t 10 "data/voice_processed/check_${i}.wav"
done

# 逐个播放检查
for f in data/voice_processed/check_*.wav; do
  echo "播放: $f"
  afplay "$f"
  read -p "质量是否OK？(y/n): " ok
done
```

**质量标准**：
- ✅ 人声清晰无杂音
- ✅ 无背景音乐
- ✅ 音量稳定
- ✅ 无破音

---

## 第三阶段：模型训练

### Step 3.1: 启动 GPT-SoVITS WebUI

```bash
cd /Volumes/Seagate/Furinaaa/GPT-SoVITS

# 激活虚拟环境
source venv/bin/activate

# 启动WebUI
python webui.py
```

浏览器会自动打开：`http://localhost:9874`

### Step 3.2: 数据处理（WebUI操作）

#### 3.2.1 上传音频

1. 进入 **"0-数据处理"** 标签页
2. 点击 **"选择文件"** 上传音频
3. 选择：`/Volumes/Seagate/Furinaaa/furina-ai/data/voice_processed/furina_final.wav`
4. 等待上传完成

#### 3.2.2 音频切片

**配置切片参数**：
```yaml
静音检测阈值: -40 dB
最小静音时长: 500 ms
最小音频片段: 2 秒
最大音频片段: 10 秒
前后留白: 0.3 秒
```

点击 **"开始切片"**

预计：
- 耗时：5-10分钟
- 生成片段：800-1500个（103分钟音频）

#### 3.2.3 ASR自动标注

**配置ASR参数**：
```yaml
ASR模型: faster-whisper-large-v3
语言: 中文 (zh)
批处理大小: 16
```

点击 **"开始ASR标注"**

预计：
- 耗时：20-40分钟
- 自动生成每个片段的文本

#### 3.2.4 手动校对（最关键！）

**校对流程**：

1. **逐个检查前100个片段**：
   - 播放音频
   - 对比ASR生成的文本
   - 修正错误（错字、标点、断句）
   - 删除质量差的片段

2. **质量筛选标准**：
   - ❌ 删除：有杂音的
   - ❌ 删除：文本不匹配的
   - ❌ 删除：时长<2秒或>12秒的
   - ❌ 删除：音质差的
   - ✅ 保留：清晰、准确、高质量的

3. **抽查剩余片段**：
   - 每隔50个抽查一次
   - 确保整体质量

**目标**：
- 至少保留600个高质量片段
- 文本准确率>98%

### Step 3.3: 训练 SoVITS 模型

#### 3.3.1 进入训练页面

切换到 **"1a-SoVITS训练"** 标签页

#### 3.3.2 配置训练参数

```yaml
实验名称: furina_voice_v1

批次大小 (Batch Size): 6
  # Mac M4 Pro 48GB内存建议6-8
  # 如果内存不足降到4

学习率 (Learning Rate): 0.0005

总训练轮数 (Total Epochs): 15

保存频率 (Save Frequency): 3
  # 每3个epoch保存一次

验证频率: 1

使用预训练模型: ✅ 是
预训练模型路径: GPT_SoVITS/pretrained_models/v2Pro/s2Gv2Pro.pth

优化器: AdamW
权重衰减: 0.01
梯度裁剪: 1.0
```

#### 3.3.3 开始训练

点击 **"开始训练"**

**监控训练**：
```bash
# 在另一个终端查看训练日志
tail -f logs/sovits_train.log
```

**训练过程**：
```
Epoch 1/15: loss=0.XXX (初始loss较高)
Epoch 2/15: loss=0.XXX (开始下降)
Epoch 3/15: loss=0.XXX (继续下降，保存checkpoint)
...
Epoch 12/15: loss=0.XXX (loss趋于稳定)
Epoch 15/15: loss=0.XXX (训练完成)
```

**预计时间**：
- Mac M4 Pro: 2-4小时
- 依赖数据量和batch size

**如何判断训练好了**：
- Loss曲线平稳下降
- 验证Loss不再降低
- 通常epoch 10-15效果最佳

#### 3.3.4 选择最佳模型

训练完成后，模型保存在：
```
SoVITS_weights_v2Pro/furina_voice_v1/
├── furina_voice_v1_e3_sXXXX.pth
├── furina_voice_v1_e6_sXXXX.pth
├── furina_voice_v1_e9_sXXXX.pth
├── furina_voice_v1_e12_sXXXX.pth
└── furina_voice_v1_e15_sXXXX.pth
```

**选择策略**：
- 查看训练日志，找验证loss最低的epoch
- 通常选择epoch 12或15

### Step 3.4: 训练 GPT 模型

#### 3.4.1 进入GPT训练页面

切换到 **"1b-GPT训练"** 标签页

#### 3.4.2 配置GPT训练参数

```yaml
实验名称: furina_voice_gpt_v1

批次大小: 6

学习率: 0.0001
  # GPT学习率通常比SoVITS低

总训练轮数: 20
  # GPT需要更多轮数

保存频率: 4

SoVITS模型路径:
  选择刚才训练好的最佳SoVITS模型
  例如: SoVITS_weights_v2Pro/furina_voice_v1/furina_voice_v1_e12_sXXXX.pth

使用预训练模型: ✅ 是
预训练GPT模型: GPT_SoVITS/pretrained_models/s1v3.ckpt
```

#### 3.4.3 开始GPT训练

点击 **"开始训练"**

**预计时间**：2-4小时

**监控要点**：
- GPT的loss下降比SoVITS慢
- 需要更多epoch才能收敛
- 观察验证准确率

模型保存在：
```
GPT_weights_v2Pro/furina_voice_gpt_v1/
├── furina_voice_gpt_v1_e4_sXXXX.ckpt
├── furina_voice_gpt_v1_e8_sXXXX.ckpt
├── furina_voice_gpt_v1_e12_sXXXX.ckpt
├── furina_voice_gpt_v1_e16_sXXXX.ckpt
└── furina_voice_gpt_v1_e20_sXXXX.ckpt
```

**选择最佳GPT模型**：
- 通常选择epoch 16-20
- 查看验证指标

---

## 第四阶段：质量测试

### Step 4.1: 准备参考音频

从训练数据中选择一个高质量片段作为参考：

**参考音频要求**：
- 时长：3-8秒
- 清晰无杂音
- 符合芙宁娜语气
- 文本简短（5-15字）

**推荐参考文本**：
```
哼哼～你好呐！
本神今天心情很好！
来点马卡龙吧～
```

### Step 4.2: WebUI推理测试

1. 切换到 **"2-GPT-SoVITS推理"** 标签页

2. **加载模型**：
   - GPT模型：选择 `furina_voice_gpt_v1_e16_sXXXX.ckpt`
   - SoVITS模型：选择 `furina_voice_v1_e12_sXXXX.pth`

3. **上传参考音频**：
   - 从训练数据中选择一个高质量片段
   - 或使用准备好的参考音频

4. **输入参考文本**：
   - 输入参考音频对应的文字

5. **测试合成**：

**测试文本集**：
```
# 基础测试（短句）
1. 哼哼～你好呀！
2. 本神今天心情很好！
3. 来点马卡龙就更完美了呢！

# 情感测试
4. 这...这是什么问题！
5. 谢谢你的关心呐～
6. Bravo！真是精彩的表演！

# 长句测试
7. 作为统治枫丹数百年的水神，本神见证了无数的审判和正义的伸张。

# 日常对话
8. 旅行者，你来啦！有什么需要本神帮忙的吗？
9. 哎呀，这个问题还真是让人为难呢。
10. 嗯，本神知道了，交给我吧！
```

### Step 4.3: 调整推理参数

如果效果不理想，调整参数：

```yaml
Top K: 10
  # 控制采样多样性
  # 越小越保守，越像训练数据
  # 推荐：8-12

Top P: 0.9
  # 核采样参数
  # 推荐：0.85-0.95

Temperature: 0.8
  # 控制随机性
  # 越低越稳定，越高越多样
  # 推荐：0.7-1.0

Speed Factor: 1.0
  # 语速控制
  # 推荐：0.95-1.05
```

**调参策略**：
- 音色不像 → 降低Temperature (0.6-0.7)
- 发音不准 → 降低Top K (5-8)
- 语音僵硬 → 提高Temperature (0.9-1.1)
- 韵律不自然 → 更换参考音频

### Step 4.4: 质量评分

对每个测试样本评分（1-10分）：

| 评估维度 | 权重 | 目标 | 评分 |
|---------|------|------|------|
| 音色相似度 | 30% | ≥8 | ___ |
| 发音准确度 | 25% | ≥9 | ___ |
| 情感表现 | 20% | ≥7 | ___ |
| 韵律自然度 | 15% | ≥7 | ___ |
| 音质清晰度 | 10% | ≥8 | ___ |

**总分计算**：
```
总分 = 音色×0.3 + 发音×0.25 + 情感×0.2 + 韵律×0.15 + 音质×0.1
```

**合格标准**：
- 总分 ≥ 7.5 → 可以使用
- 总分 ≥ 8.5 → 优秀质量
- 总分 < 7.0 → 需要重新训练或调参

---

## 第五阶段：系统集成

### Step 5.1: 导出最佳模型

```bash
# 创建模型目录
mkdir -p /Volumes/Seagate/Furinaaa/furina-ai/models/furina_voice

# 复制GPT模型
cp /Volumes/Seagate/Furinaaa/GPT-SoVITS/GPT_weights_v2Pro/furina_voice_gpt_v1/furina_voice_gpt_v1_e16_sXXXX.ckpt \
   /Volumes/Seagate/Furinaaa/furina-ai/models/furina_voice/gpt.ckpt

# 复制SoVITS模型
cp /Volumes/Seagate/Furinaaa/GPT-SoVITS/SoVITS_weights_v2Pro/furina_voice_v1/furina_voice_v1_e12_sXXXX.pth \
   /Volumes/Seagate/Furinaaa/furina-ai/models/furina_voice/sovits.pth

# 复制参考音频
cp /path/to/reference.wav \
   /Volumes/Seagate/Furinaaa/furina-ai/models/furina_voice/reference.wav
```

### Step 5.2: 创建TTS配置

创建文件：`/Volumes/Seagate/Furinaaa/furina-ai/configs/voice_config.yaml`

```yaml
voice:
  models:
    gpt_model: "models/furina_voice/gpt.ckpt"
    sovits_model: "models/furina_voice/sovits.pth"
  
  reference:
    audio_path: "models/furina_voice/reference.wav"
    text: "哼哼～你好呐！"
    language: "zh"
  
  inference:
    top_k: 10
    top_p: 0.9
    temperature: 0.8
    speed: 1.0
  
  device: "mps"  # Mac使用MPS，其他使用cuda或cpu
```

### Step 5.3: 实现TTS服务

更新 `/Volumes/Seagate/Furinaaa/furina-ai/src/tts_service.py`

**完整实现见后面的代码文件**

### Step 5.4: 测试独立TTS

```bash
cd /Volumes/Seagate/Furinaaa/furina-ai

# 测试TTS生成
python test_tts_standalone.py
```

### Step 5.5: 集成到AI系统

更新 `src/app.py` 添加TTS端点：

```python
@app.post("/api/tts")
async def text_to_speech(request: TTSRequest):
    """文本转语音"""
    try:
        audio_path = tts_service.synthesize(request.text)
        return {"audio_url": f"/audio/{audio_path}"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
```

### Step 5.6: 完整测试

```bash
# 1. 启动后端
cd /Volumes/Seagate/Furinaaa/furina-ai/src
python app.py

# 2. 启动前端
cd /Volumes/Seagate/Furinaaa/furina-ai/furina-website
python3 -m http.server 3000

# 3. 访问并测试语音对话
# http://localhost:3000
```

---

## 📊 训练时间表

| 阶段 | 任务 | 预计时间 |
|------|------|----------|
| 1 | 环境安装 | 15-30分钟 |
| 2 | 数据预处理 | 30-60分钟 |
| 3 | 下载预训练模型 | 10-20分钟 |
| 4 | 音频切片+ASR | 30-50分钟 |
| 5 | 手动校对 | 1-2小时 |
| 6 | SoVITS训练 | 2-4小时 |
| 7 | GPT训练 | 2-4小时 |
| 8 | 测试调优 | 30-60分钟 |
| 9 | 系统集成 | 30分钟 |
| **总计** | | **8-12小时** |

---

## ⚠️ 常见问题

### Q1: 训练过程中内存不足

**解决方案**：
```bash
# 降低batch size
batch_size = 4  # 从6降到4

# 关闭其他应用
# 重启Mac释放内存
```

### Q2: WebUI无法打开

```bash
# 检查端口占用
lsof -i :9874

# 指定其他端口
python webui.py --port 9875
```

### Q3: 合成的声音不像芙宁娜

**排查步骤**：
1. 检查训练数据质量
2. 增加训练epoch
3. 更换参考音频
4. 调整推理参数

### Q4: 训练速度太慢

**优化方法**：
1. 确认MPS加速已启用
2. 使用Google Colab（免费GPU）
3. 租用云GPU（AutoDL等）

---

## 🎉 完成检查清单

训练完成后，确认：

- [ ] 模型文件已保存
- [ ] 参考音频已选定
- [ ] 质量评分≥7.5
- [ ] TTS服务可独立运行
- [ ] 已集成到AI系统
- [ ] 前端可以播放语音
- [ ] 端到端测试通过

---

**恭喜！芙宁娜现在可以真正开口说话了！** 🎊

*"哼哼～本神的声音怎么样？"* - 芙宁娜
