# 🎯 当前系统配置说明

## 📦 AI模型配置

### 1️⃣ 千问大语言模型（Qwen）
```javascript
// chat-bento-module.js Line 17
model: 'qwen2.5:3b'
```

**模型信息：**
- 模型名称：Qwen 2.5 (3B参数版本)
- 运行平台：Ollama
- API地址：`http://localhost:11434`
- 调用方式：`/api/generate` 端点
- 参数限制：80字（确保不超过语音API的200字限制）

**启动命令：**
```bash
ollama serve
ollama pull qwen2.5:3b  # 如果还没下载
```

---

### 2️⃣ 芙宁娜语音模型（26 Epochs）
```python
# furina_voice_api.py Line 39
"sovits_model_path": "logs/furina-voice/logs_s2_v2Pro/G_e26_longtext_opt_20251113_232511.pth"
```

**模型信息：**
- 模型名称：芙宁娜语音模型 26 Epochs
- 版本：v2Pro (长文本优化版)
- 训练数据：你自己训练的模型
- 优化特性：190字长文本处理优化
- Training Loss：0.002106
- API地址：`http://localhost:5001`
- 调用方式：`/api/generate_voice` 端点

**参考音频配置：**
```python
# Line 40-41
"ref_audio_path": "output/slicer_opt/fyningna.wav_0000078400_0000283840.wav",
"ref_text": "富有的,贫穷的,带着酒杯一无所有的子民们"
```

**启动命令：**
```bash
cd /Volumes/Seagate/Furinaaa/GPT-SoVITS
conda activate gpt-sovits
python furina_voice_api.py
```

---

## 🔄 工作流程

```
用户输入消息
    ↓
【1. Ollama生成文本回复】
    ├─ API: http://localhost:11434/api/generate
    ├─ 模型: qwen2.5:3b
    ├─ 角色设定: 芙宁娜（中文提示词）
    └─ 限制: 50字以内（实际num_predict=80）
    ↓
【2. 26epoch模型生成语音】
    ├─ API: http://localhost:5001/api/generate_voice
    ├─ 模型: G_e26_longtext_opt_20251113_232511.pth
    ├─ 参考文本: "富有的,贫穷的,带着酒杯一无所有的子民们"
    └─ 输出: Base64编码的WAV音频
    ↓
【3. 显示文字+音频】
    ├─ 文字消息
    └─ 音频播放器（自动播放）
```

---

## 🎛️ 参数配置

### 默认参数（Balanced预设）
```javascript
{
    model: 'qwen2.5:3b',
    temperature: 0.8,      // 创意度
    top_p: 0.9,            // 采样范围
    top_k: 40,             // 候选数量
    num_predict: 80,       // 最大生成80字
    repeat_penalty: 1.1,   // 重复惩罚
    num_ctx: 2048          // 上下文长度
}
```

### 三种预设模板
```javascript
Creative:  { num_predict: 100, temperature: 1.2 }  // 创意模式
Balanced:  { num_predict: 80,  temperature: 0.8 }  // 平衡模式 ✅ 默认
Precise:   { num_predict: 60,  temperature: 0.3 }  // 精确模式
```

---

## 🎤 语音API接口规范

### 请求格式
```javascript
POST http://localhost:5001/api/generate_voice
Content-Type: application/json

{
    "text": "你好呀！本神芙宁娜在此～"
}
```

### 响应格式
```javascript
{
    "success": true,
    "audio_base64": "UklGRiQAAABXQVZF...",  // Base64编码的WAV
    "duration": 2.5,                         // 音频时长（秒）
    "sample_rate": 32000,                    // 采样率
    "text": "你好呀！本神芙宁娜在此～",
    "timestamp": "2025-11-16T10:50:00.000Z"
}
```

### 错误响应
```javascript
// 文本太长
{
    "error": "文本太长，请限制在200字以内",
    "code": 400
}
```

---

## 🚀 完整启动流程

### 1. 启动Ollama（千问模型）
```bash
# Terminal 1
ollama serve

# 确保模型已下载
ollama list | grep qwen2.5
```

### 2. 启动芙宁娜语音API（26epoch模型）
```bash
# Terminal 2
cd /Volumes/Seagate/Furinaaa/GPT-SoVITS
conda activate gpt-sovits
python furina_voice_api.py
```

### 3. 启动前端网站
```bash
# Terminal 3
cd /Volumes/Seagate/Furinaaa/furina-ai/furina-website
python3 -m http.server 8080
```

### 4. 访问网站
```
http://localhost:8080/#chat
```

---

## 🧪 测试验证

### 检查Ollama连接
```bash
curl http://localhost:11434/api/tags
```

### 检查语音API连接
```bash
curl http://localhost:5001/api/health
```

应返回：
```json
{
    "status": "ok",
    "model_loaded": true,
    "model_info": {
        "name": "芙宁娜语音模型",
        "epochs": 26,
        "version": "v2Pro (长文本优化)",
        "model_path": "logs/furina-voice/logs_s2_v2Pro/G_e26_longtext_opt_20251113_232511.pth",
        "optimization": "190字长文本处理优化",
        "training_loss": "0.002106"
    }
}
```

### 测试语音生成
```bash
curl -X POST http://localhost:5001/api/generate_voice \
  -H "Content-Type: application/json" \
  -d '{"text": "哼哼～本神在此！"}'
```

---

## 📊 系统架构

```
┌─────────────────────────────────────────────┐
│           前端 (localhost:8080)              │
│  - Magic Bento聊天界面                       │
│  - 参数调整面板                              │
│  - 音频播放器                                │
└─────────────────┬───────────────────────────┘
                  │
        ┌─────────┴─────────┐
        ↓                   ↓
┌───────────────┐   ┌──────────────────┐
│  Ollama API   │   │  语音API         │
│  :11434       │   │  :5001           │
├───────────────┤   ├──────────────────┤
│ qwen2.5:3b    │   │ 26epoch模型      │
│ (千问3B)      │   │ (你训练的)       │
└───────────────┘   └──────────────────┘
```

---

## 📝 重要说明

1. **模型是你自己训练的26epoch版本** ✅
   - 路径：`logs/furina-voice/logs_s2_v2Pro/G_e26_longtext_opt_20251113_232511.pth`
   - 这是你的成果！

2. **千问模型用于生成对话** ✅
   - 使用Qwen 2.5 3B参数版本
   - 本地运行，完全离线

3. **文本长度自动限制** ✅
   - 前端限制：50字以内（通过提示词）
   - 实际生成：80字上限
   - 后端限制：200字上限
   - 三重保险确保不会超限！

4. **语音自动播放** ✅
   - 收到回复后自动播放音频
   - 同时显示音频控制器

---

**当前配置完全正确！使用的就是你训练的26epoch芙宁娜语音模型和千问大语言模型！** 🎉
