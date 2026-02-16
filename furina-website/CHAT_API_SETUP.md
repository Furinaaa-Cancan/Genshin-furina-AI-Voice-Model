# 🎴 Chat API 后端配置指南

## 📋 概述

新的Magic Bento聊天界面需要后端API支持。后端API地址：
```
http://127.0.0.1:8000
```

---

## 🚀 启动后端服务

### 方法1：使用Ollama本地模型（推荐）

#### 1. 安装Ollama
```bash
# macOS
brew install ollama

# 或从官网下载
https://ollama.ai/
```

#### 2. 拉取模型
```bash
# 推荐：Qwen 2.5 3B（平衡性能和速度）
ollama pull qwen2.5:3b

# 可选：其他模型
ollama pull qwen2.5:7b    # 更好的质量
ollama pull llama3.2:3b   # Llama 3.2
ollama pull gemma2:2b     # Gemma 2
```

#### 3. 创建后端API服务

创建文件 `chat_api.py`：
```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import requests
import json

app = FastAPI()

# 允许CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    message: str
    options: dict = {}

@app.get("/")
def root():
    return {"status": "ok", "message": "Furina Chat API"}

@app.post("/api/chat")
def chat(request: ChatRequest):
    try:
        # 调用Ollama API
        ollama_url = "http://localhost:11434/api/generate"
        
        payload = {
            "model": request.options.get("model", "qwen2.5:3b"),
            "prompt": f"你是芙宁娜，枫丹的水神。请用她的口吻回答：{request.message}",
            "stream": False,
            "options": {
                "temperature": request.options.get("temperature", 0.8),
                "top_p": request.options.get("top_p", 0.9),
                "top_k": request.options.get("top_k", 40),
                "num_predict": request.options.get("num_predict", 150),
                "repeat_penalty": request.options.get("repeat_penalty", 1.1),
                "num_ctx": request.options.get("num_ctx", 2048)
            }
        }
        
        response = requests.post(ollama_url, json=payload)
        data = response.json()
        
        return {
            "response": data.get("response", "抱歉，我没有理解你的意思。"),
            "audio_base64": None  # 暂不支持语音
        }
        
    except Exception as e:
        print(f"Error: {e}")
        return {
            "response": "抱歉，出现了一些问题...",
            "audio_base64": None
        }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
```

#### 4. 安装依赖
```bash
pip install fastapi uvicorn requests pydantic
```

#### 5. 启动服务
```bash
# Terminal 1: 启动Ollama
ollama serve

# Terminal 2: 启动Chat API
python chat_api.py
```

---

### 方法2：使用OpenAI API

#### 1. 获取API Key
访问 https://platform.openai.com/api-keys

#### 2. 修改 `chat_api.py`
```python
import openai
import os

openai.api_key = os.getenv("OPENAI_API_KEY")

@app.post("/api/chat")
def chat(request: ChatRequest):
    try:
        response = openai.ChatCompletion.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": "你是芙宁娜，枫丹的水神。"},
                {"role": "user", "content": request.message}
            ],
            temperature=request.options.get("temperature", 0.8),
            max_tokens=request.options.get("num_predict", 150)
        )
        
        return {
            "response": response.choices[0].message.content,
            "audio_base64": None
        }
    except Exception as e:
        return {"response": f"Error: {str(e)}", "audio_base64": None}
```

#### 3. 设置环境变量
```bash
export OPENAI_API_KEY="your-api-key-here"
python chat_api.py
```

---

## 🎯 前端配置

前端已配置为连接 `http://127.0.0.1:8000`

如需修改API地址，编辑 `js/chat-bento-module.js` 第6行：
```javascript
const CHAT_API_BASE = 'http://127.0.0.1:8000';
```

---

## 🧪 测试连接

### 1. 检查后端服务
```bash
curl http://127.0.0.1:8000/
```

应返回：
```json
{"status":"ok","message":"Furina Chat API"}
```

### 2. 测试聊天
```bash
curl -X POST http://127.0.0.1:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "你好",
    "options": {
      "model": "qwen2.5:3b",
      "temperature": 0.8
    }
  }'
```

### 3. 浏览器控制台
打开 http://localhost:8080/#chat
按F12打开控制台，应看到：
```
✓ Bento聊天模块已初始化
✓ 后端服务连接成功: http://127.0.0.1:8000
```

---

## 🔧 参数说明

### 可用模型
- `qwen2.5:3b` - Qwen 2.5 3B（推荐，快速）
- `qwen2.5:7b` - Qwen 2.5 7B（更好质量）
- `qwen2.5:14b` - Qwen 2.5 14B（最佳质量）
- `llama3.2:3b` - Llama 3.2 3B
- `gemma2:2b` - Gemma 2 2B

### 参数调整
- **Temperature** (0-2): 创意度，越高越随机
- **Top P** (0-1): 采样范围
- **Top K** (1-100): 候选token数量
- **Max Tokens** (50-500): 回复最大长度
- **Repeat Penalty** (1-2): 重复惩罚
- **Context Length** (512-8192): 上下文长度

---

## 📊 性能优化

### 使用更小的模型
```javascript
// chat-bento-module.js line 16
chatParams.model = 'qwen2.5:3b';  // 3B最快
```

### 减少Max Tokens
```javascript
chatParams.num_predict = 100;  // 更短更快
```

### 使用GPU加速
```bash
# Ollama会自动使用GPU（如果可用）
ollama run qwen2.5:3b
```

---

## ❓ 常见问题

### Q: 连接失败？
A: 确保后端服务运行在 http://127.0.0.1:8000

### Q: 响应太慢？
A: 使用更小的模型（3B）或减少max_tokens

### Q: 想要语音回复？
A: 需要集成GPT-SoVITS，参考语音API配置

---

## 📝 完整启动流程

```bash
# 1. 启动Ollama（Terminal 1）
ollama serve

# 2. 确保模型已下载
ollama pull qwen2.5:3b

# 3. 启动Chat API（Terminal 2）
cd /Volumes/Seagate/Furinaaa/furina-ai/furina-website
python chat_api.py

# 4. 启动前端（Terminal 3）
python3 -m http.server 8080

# 5. 访问
open http://localhost:8080/#chat
```

---

**后端API已准备好！现在可以与芙宁娜聊天了！** 🎴💬
