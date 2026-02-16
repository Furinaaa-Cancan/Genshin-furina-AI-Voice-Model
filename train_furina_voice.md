# 芙宁娜语音训练指南 - GPT-SoVITS

## 🎯 目标
使用GPT-SoVITS训练芙宁娜的语音模型（103分钟语音数据）

## 📋 当前状态

### ✅ 已完成
1. GPT-SoVITS已安装：`/Volumes/Seagate/Furinaaa/GPT-SoVITS`
2. PyTorch 2.9.0 + MPS加速已配置
3. 语音数据已准备：
   - 原始数据：`furina-ai/data/voice_raw/fyningna.wav` (1GB, stereo)
   - 处理后数据：`furina-ai/data/voice_processed/fyningna_mono.wav` (522MB, mono)

### 📦 环境信息
- Python: 3.13.5
- PyTorch: 2.9.0
- MPS加速: ✓ Available
- 虚拟环境: `/Volumes/Seagate/Furinaaa/GPT-SoVITS/venv`

## 🚀 训练步骤

### 步骤1: 下载预训练模型（必需！）

GPT-SoVITS需要预训练模型作为基础。下载地址：

```bash
cd /Volumes/Seagate/Furinaaa/GPT-SoVITS

# 创建模型目录
mkdir -p GPT_weights pretrained_models

# 下载预训练模型（国内）
# 方法1: 使用 HuggingFace镜像
# wget https://hf-mirror.com/lj1995/GPT-SoVITS/resolve/main/s2G2333k.pth -O GPT_weights/s2G2333k.pth
# wget https://hf-mirror.com/lj1995/GPT-SoVITS/resolve/main/s2D2333k.pth -O GPT_weights/s2D2333k.pth

# 方法2: 使用 ModelScope（阿里云，更快）
# 需要安装: pip install modelscope
# 然后在 Python 中下载
```

**重要提示**：预训练模型约 1-2GB，下载可能需要几分钟。

### 步骤2: 启动WebUI训练界面

```bash
cd /Volumes/Seagate/Furinaaa/GPT-SoVITS
source venv/bin/activate

# 启动WebUI（会自动打开浏览器）
python webui.py
```

WebUI 将在 `http://localhost:9874` 启动（默认端口）

### 步骤3: 在WebUI中进行训练

#### 3.1 数据准备标签页
1. **上传音频**：
   - 将 `/Volumes/Seagate/Furinaaa/furina-ai/data/voice_processed/fyningna_mono.wav` 上传
   - 或直接指定路径

2. **音频切片**：
   - 静音检测阈值：-40dB
   - 最小片段长度：2秒
   - 最大片段长度：12秒
   - 点击"执行切片"

3. **ASR标注**（自动语音识别）：
   - 选择模型：faster-whisper-large-v3
   - 语言：中文
   - 点击"执行ASR"
   - 系统会自动为每个音频片段生成文字标注

4. **手动校对**（可选但推荐）：
   - 检查ASR生成的文字是否准确
   - 修正错误的标注
   - 删除质量差的片段

#### 3.2 训练标签页
1. **实验配置**：
   - 实验名称：`furina`
   - 批次大小：根据内存调整（建议4-8）
   - 训练步数：1000-2000步
   
2. **GPT模型训练**：
   - 加载预训练模型：`s2G2333k.pth`
   - 学习率：0.0001
   - 点击"开始训练"
   - 预计时间：30分钟-1小时（取决于数据量）

3. **SoVITS模型训练**：
   - 加载预训练模型：`s2D2333k.pth`
   - 学习率：0.0005
   - 点击"开始训练"
   - 预计时间：1-2小时

#### 3.3 推理测试
1. **加载训练好的模型**
2. **输入测试文本**
3. **选择参考音频**（从训练集中选一个质量好的）
4. **生成语音并试听**

## 📝 优化建议

### Mac M4 Pro 优化
1. **使用MPS加速**：
   ```python
   # 在webui.py中设置
   device = "mps" if torch.backends.mps.is_available() else "cpu"
   ```

2. **批次大小调整**：
   - M4 Pro 48GB内存：batch_size = 8-16
   - 如果内存不足，降低到4-6

3. **训练参数**：
   - 对于103分钟数据：
     - GPT训练：1000-1500步即可
     - SoVITS训练：2000-3000步

### 数据质量优化
1. **噪音处理**（可选）：
   - 使用UVR5分离人声
   - 工具地址：https://github.com/Anjok07/ultimatevocalremovergui
   
2. **片段筛选**：
   - 保留清晰、无噪音的片段
   - 删除有背景音乐的片段
   - 保留情感丰富的片段

## 🔧 常见问题

### Q: WebUI无法启动？
A: 检查端口占用：`lsof -i :9874`

### Q: 训练速度慢？
A: 
1. 确认MPS加速已启用
2. 降低batch_size
3. 使用更少的训练步数

### Q: 生成的语音不像芙宁娜？
A: 
1. 增加训练步数
2. 使用更高质量的参考音频
3. 调整temperature参数（0.5-1.0）

## 📂 文件结构

```
/Volumes/Seagate/Furinaaa/
├── GPT-SoVITS/                    # GPT-SoVITS主目录
│   ├── venv/                      # 虚拟环境
│   ├── webui.py                   # WebUI启动脚本
│   ├── GPT_weights/               # 预训练模型
│   └── output/                    # 训练输出
│       └── furina/                # 芙宁娜模型输出
└── furina-ai/
    ├── data/
    │   ├── voice_raw/             # 原始语音
    │   ├── voice_processed/       # 处理后语音
    │   └── voice_sliced/          # 切片后语音（WebUI自动生成）
    └── models/
        └── gpt_sovits/
            └── furina/            # 训练好的模型（复制到这里）
```

## 🎯 下一步

1. **下载预训练模型**（最重要！）
2. **启动WebUI**：`python webui.py`
3. **按照界面指引完成训练**
4. **将训练好的模型集成到芙宁娜AI系统**

## 🔗 相关资源

- GPT-SoVITS官方文档：https://github.com/RVC-Boss/GPT-SoVITS
- 预训练模型下载：https://huggingface.co/lj1995/GPT-SoVITS
- ModelScope镜像：https://modelscope.cn/models/muzico/GPT-SoVITS

---

**预计总时间**：
- 数据准备：30分钟
- GPT训练：30-60分钟
- SoVITS训练：1-2小时
- 测试调优：30分钟
- **总计：2.5-4小时**

