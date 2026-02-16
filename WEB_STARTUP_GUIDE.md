# Web 应用启动指南

## 问题诊断

如果 web 前端对话没有结果或者没有声音，可能是以下原因：

### 常见问题

1. **后端服务没有启动** ❌
   - Web 前端需要后端 API（`http://localhost:8000`）支持
   - 没有启动后端会导致对话无响应

2. **Ollama 服务没有运行** ❌
   - LLM 需要 Ollama 运行 qwen2.5:14b 模型
   - 没有 Ollama 会导致对话失败

3. **模型文件路径错误** ❌
   - TTS 需要正确的 GPT-SoVITS 模型路径
   - 已在 `MODEL_CONFIG_FIX.md` 中修复

4. **端口冲突** ❌
   - 后端使用 8000 端口，前端可能使用其他端口
   - 需要确保端口可用

## 正确的启动流程

### 步骤 1: 启动 Ollama 服务

```bash
# 启动 Ollama（在后台运行）
ollama serve &

# 验证 Ollama 是否运行
ollama list

# 确保有 qwen2.5:14b 模型
# 如果没有，下载模型：
# ollama pull qwen2.5:14b
```

### 步骤 2: 启动后端 API 服务

```bash
cd /Volumes/Seagate/Furinaaa/furina-ai

# 激活虚拟环境（如果有）
source venv/bin/activate

# 启动后端服务
python src/app.py
```

**预期输出：**
```
=== 初始化芙宁娜AI服务 ===
✓ 配置文件加载成功
使用配置:
  GPT模型: /Volumes/Seagate/Furinaaa/GPT-SoVITS/GPT_weights_v2Pro/furina-e15.ckpt
  SoVITS模型: /Volumes/Seagate/Furinaaa/GPT-SoVITS/SoVITS_weights_v2Pro/furina_e10_s3750.pth
  参考音频: /Volumes/Seagate/Furinaaa/furina-ai/data/voice_raw/fyningna.wav
✓ LLM服务初始化成功
✓ TTS服务初始化成功（使用mps）
✓ ASR服务初始化成功（模拟模式）
=== 服务初始化完成 ===

启动FastAPI服务器 (http://127.0.0.1:8000)...
```

### 步骤 3: 测试后端 API

在新的终端窗口中：

```bash
cd /Volumes/Seagate/Furinaaa/furina-ai

# 运行测试脚本
python test_backend.py
```

**预期输出：**
```
=== 测试芙宁娜 AI 后端 API ===

1. 检查服务器状态...
   ✅ 服务器正在运行

2. 测试 /api/chat 端点...
   ✅ 聊天 API 正常
   响应文本: 你好！欢迎来到枫丹...
   音频数据: 有

3. 测试 /api/tts 端点...
   ✅ TTS API 正常
   音频数据: 有

=== 测试完成 ===
```

### 步骤 4: 启动前端

```bash
cd /Volumes/Seagate/Furinaaa/furina-ai/furina-website

# 使用 Python 启动简单的 HTTP 服务器
python3 -m http.server 3000

# 或使用 Node.js（如果安装了）
# npx serve -p 3000
```

### 步骤 5: 访问网站

在浏览器中打开：
```
http://localhost:3000
```

滚动到 "AI对话" 部分，测试对话功能。

## 故障排查

### 问题 1: "对话没有结果"

**症状：** 发送消息后没有任何回复

**检查步骤：**

1. 打开浏览器开发者工具（F12）
2. 查看 Console 标签是否有错误
3. 查看 Network 标签，检查 `/api/chat` 请求
   - 状态码是否为 200？
   - 响应是否包含 `response` 字段？

**可能原因：**
- ❌ 后端服务没有启动 → 启动 `python src/app.py`
- ❌ Ollama 没有运行 → 启动 `ollama serve`
- ❌ 端口错误 → 检查前端 API_CONFIG.baseURL 是否为 `http://localhost:8000`

### 问题 2: "有文字但没有声音"

**症状：** 芙宁娜有文字回复，但没有语音

**检查步骤：**

1. 查看后端日志，是否有 TTS 错误
2. 检查 Network 标签中 `/api/chat` 的响应
   - `audio_base64` 字段是否为 null？

**可能原因：**
- ❌ 模型路径错误 → 检查 `configs/tts_config.yaml`
- ❌ 模型文件不存在 → 验证模型文件是否存在
- ❌ MPS/CUDA 不可用 → 后端会自动降级到 CPU

### 问题 3: "后端启动失败"

**检查：**

```bash
# 检查 Python 环境
python --version  # 应该是 3.8+

# 检查依赖
pip list | grep -E "torch|ollama|fastapi|pyyaml"

# 如果缺少依赖
pip install -r requirements.txt
```

### 问题 4: "TTS 加载失败"

**检查模型文件：**

```bash
# 检查 GPT 模型
ls -lh /Volumes/Seagate/Furinaaa/GPT-SoVITS/GPT_weights_v2Pro/furina-e15.ckpt

# 检查 SoVITS 模型
ls -lh /Volumes/Seagate/Furinaaa/GPT-SoVITS/SoVITS_weights_v2Pro/furina_e10_s3750.pth

# 检查参考音频
ls -lh /Volumes/Seagate/Furinaaa/furina-ai/data/voice_raw/fyningna.wav
```

如果文件不存在，说明路径配置有问题。

## 调试模式

启用详细日志：

```bash
# 设置日志级别为 DEBUG
export LOG_LEVEL=DEBUG

# 启动后端
python src/app.py
```

## 快速测试脚本

创建 `quick_start.sh`：

```bash
#!/bin/bash

echo "=== 芙宁娜 AI Web 快速启动 ==="

# 1. 检查 Ollama
if ! pgrep -x "ollama" > /dev/null; then
    echo "启动 Ollama..."
    ollama serve &
    sleep 2
fi

# 2. 启动后端
echo "启动后端 API..."
cd /Volumes/Seagate/Furinaaa/furina-ai
python src/app.py &
BACKEND_PID=$!
sleep 5

# 3. 测试后端
echo "测试后端..."
python test_backend.py

# 4. 启动前端
echo "启动前端..."
cd furina-website
python3 -m http.server 3000 &
FRONTEND_PID=$!

echo ""
echo "✅ 所有服务已启动！"
echo ""
echo "访问: http://localhost:3000"
echo ""
echo "按 Ctrl+C 停止所有服务"

# 等待用户中断
trap "kill $BACKEND_PID $FRONTEND_PID; exit" INT
wait
```

使用：
```bash
chmod +x quick_start.sh
./quick_start.sh
```

## 架构说明

```
┌─────────────────┐
│   浏览器前端     │  localhost:3000
│  (furina-       │
│   website/)     │
└────────┬────────┘
         │ HTTP
         ▼
┌─────────────────┐
│  FastAPI 后端    │  localhost:8000
│  (src/app.py)   │
└────────┬────────┘
         │
    ┌────┴────┐
    ▼         ▼
┌─────┐  ┌────────┐
│Ollama│  │GPT-    │
│LLM  │  │SoVITS  │
└─────┘  │TTS     │
         └────────┘
```

## 总结

**必须运行的服务：**
1. ✅ Ollama（LLM 模型服务）
2. ✅ 后端 API（FastAPI，端口 8000）
3. ✅ 前端服务器（任意 HTTP 服务器，如端口 3000）

**依赖关系：**
- 前端 → 后端 API
- 后端 API → Ollama + GPT-SoVITS

如果任何一个环节失败，整个链路都会中断。

---

**最后更新：** 2025-11-08  
**状态：** ✅ 已修复前端 mock 响应格式问题






