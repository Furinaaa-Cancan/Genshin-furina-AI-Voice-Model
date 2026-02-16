# 🌊 芙宁娜语音对话系统 - 快速开始

## 🎯 功能概述

真实的和芙宁娜语音对话！完整流程：

```
你的语音 → Whisper识别 → 千问生成回复 → GPT-SoVITS合成芙宁娜声音 → 播放
```

## ⚡ 快速启动（3步）

### 第1步：安装依赖

```bash
# 安装Ollama
curl -fsSL https://ollama.com/install.sh | sh

# 下载千问模型
ollama pull qwen2.5:14b

# 安装Python依赖
cd /Volumes/Seagate/Furinaaa/furina-ai
pip3 install -r requirements_voice_chat.txt

# 安装Whisper（二选一）
pip3 install openai-whisper        # 标准版
# pip3 install faster-whisper      # 更快版本（推荐）
```

### 第2步：启动GPT-SoVITS语音服务

**在终端1中运行：**
```bash
cd /Volumes/Seagate/Furinaaa/GPT-SoVITS
conda activate gpt-sovits
python furina_voice_api.py
```

等待看到 `✅ 服务器准备就绪` 和 `Running on http://0.0.0.0:5001`

### 第3步：启动芙宁娜AI服务

**在终端2中运行：**
```bash
cd /Volumes/Seagate/Furinaaa/furina-ai/src
python3 app.py
```

等待看到 `✓ 语音对话服务初始化成功` 和 `Uvicorn running on http://127.0.0.1:8000`

## 🧪 测试系统

```bash
cd /Volumes/Seagate/Furinaaa/furina-ai
python3 test_voice_chat_system.py
```

成功输出应该显示：
```
✓ LLM测试成功
✓ ASR初始化成功
✓ TTS API可用
✓ 语音对话服务初始化成功
🎉 系统测试通过！
```

## 📡 API使用

### 1. 语音对话（完整流程）

```bash
# 上传音频文件，获得芙宁娜的语音回复
curl -X POST http://127.0.0.1:8000/api/voice_chat \
  -F "audio=@your_voice.wav"
```

### 2. 文本对话

```bash
curl -X POST http://127.0.0.1:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "你好，芙宁娜！"}'
```

### 3. 仅TTS（文本转语音）

```bash
curl -X POST http://127.0.0.1:8000/api/tts \
  -H "Content-Type: application/json" \
  -d '{"text": "哼哼～你好呐！"}'
```

## 🔧 配置选项

### 切换ASR模式

编辑 `src/app.py` 第225行：

```python
use_real_whisper = True   # True=Whisper, False=模拟ASR
```

### 选择Whisper模型大小

编辑 `src/app.py` 第232行：

```python
model_size="base"  # tiny/base/small/medium/large
```

推荐：
- 快速测试：`tiny`
- 日常使用：`base` ⭐
- 高准确度：`medium`

## 📊 系统架构

```
┌─────────────┐
│  用户语音    │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Whisper    │ ← 语音识别
│  ASR        │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Qwen2.5    │ ← 对话生成
│  14B LLM    │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ GPT-SoVITS  │ ← 语音合成
│  芙宁娜声音  │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ 芙宁娜语音   │
└─────────────┘
```

## 🐛 常见问题

### Whisper加载失败
```bash
pip3 install openai-whisper
```

### Ollama连接失败
```bash
ollama serve  # 启动Ollama服务
ollama list   # 检查模型
```

### TTS API不可用
确保GPT-SoVITS服务在5001端口运行：
```bash
curl http://localhost:5001/api/health
```

## 📚 完整文档

详细使用指南：[芙宁娜语音对话系统_使用指南.md](./芙宁娜语音对话系统_使用指南.md)

## 🎉 开始对话

一切就绪！现在你可以：

1. 录制你的声音问芙宁娜问题
2. 通过API发送音频文件
3. 接收芙宁娜的声音回复

**享受和芙宁娜的对话吧！** 🌊
