# 🎵 后端语音集成指南

## 🔍 当前问题

### **语音为null**
```json
{
  "response": "哎呀，本神最喜欢的自然是那香甜多层的马卡龙了！...",
  "audio_base64": null  // ← 没有语音！
}
```

**原因：**
- ✅ 后端API只返回了文本
- ✅ 没有调用GPT-SoVITS语音生成
- ✅ 需要在后端集成语音API

---

## 🛠️ 解决方案

### **后端API修改（Python FastAPI）**

```python
# backend/api.py
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import requests
import base64

app = FastAPI()

class ChatRequest(BaseModel):
    message: str
    options: dict = {}

@app.post("/api/chat")
async def chat(request: ChatRequest):
    """
    聊天API - 返回文本 + 语音
    """
    try:
        # 1. 调用LLM生成文本
        text_response = await generate_text(
            request.message, 
            request.options
        )
        
        # 2. 调用语音生成API
        audio_base64 = None
        try:
            voice_response = requests.post(
                'http://localhost:5001/api/generate_voice',
                json={'text': text_response},
                timeout=10  # 10秒超时
            )
            
            if voice_response.status_code == 200:
                # GPT-SoVITS返回的是WAV文件blob
                audio_bytes = voice_response.content
                audio_base64 = base64.b64encode(audio_bytes).decode('utf-8')
                print(f"✅ 语音生成成功，大小: {len(audio_bytes)} bytes")
            else:
                print(f"⚠️ 语音生成失败: {voice_response.status_code}")
                
        except Exception as voice_error:
            print(f"⚠️ 语音生成异常: {voice_error}")
            # 语音生成失败不影响文本返回
        
        return {
            'response': text_response,
            'audio_base64': audio_base64  # ← 返回语音Base64
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


async def generate_text(message: str, options: dict) -> str:
    """
    调用Ollama生成文本
    """
    import ollama
    
    response = ollama.chat(
        model=options.get('model', 'qwen2.5:1.5b'),
        messages=[
            {
                'role': 'system',
                'content': '你是芙宁娜，枫丹的水神。说话优雅、自信，带有一丝戏剧性。'
            },
            {
                'role': 'user',
                'content': message
            }
        ],
        options={
            'temperature': options.get('temperature', 0.8),
            'top_p': options.get('top_p', 0.9),
            'top_k': options.get('top_k', 40),
            'num_predict': options.get('num_predict', 150),
        }
    )
    
    return response['message']['content']
```

---

## 📝 完整后端示例

### **requirements.txt**

```
fastapi==0.104.1
uvicorn==0.24.0
ollama==0.1.7
requests==2.31.0
python-multipart==0.0.6
```

### **main.py**

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import requests
import base64
import ollama

app = FastAPI()

# CORS配置
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8080"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    message: str
    options: dict = {}

@app.post("/api/chat")
async def chat(request: ChatRequest):
    """聊天API - 返回文本+语音"""
    
    # 1. 生成文本
    try:
        response = ollama.chat(
            model=request.options.get('model', 'qwen2.5:1.5b'),
            messages=[
                {
                    'role': 'system',
                    'content': '你是芙宁娜，枫丹的水神。'
                },
                {
                    'role': 'user',
                    'content': request.message
                }
            ],
            options={
                'temperature': request.options.get('temperature', 0.8),
                'num_predict': request.options.get('num_predict', 150),
            }
        )
        
        text_response = response['message']['content']
        
    except Exception as e:
        return {
            'response': f'抱歉，本神现在有点忙... ({e})',
            'audio_base64': None
        }
    
    # 2. 生成语音
    audio_base64 = None
    try:
        voice_response = requests.post(
            'http://localhost:5001/api/generate_voice',
            json={'text': text_response},
            timeout=10
        )
        
        if voice_response.ok:
            audio_base64 = base64.b64encode(
                voice_response.content
            ).decode('utf-8')
            print(f"✅ 语音已生成")
            
    except Exception as e:
        print(f"⚠️ 语音生成失败: {e}")
    
    return {
        'response': text_response,
        'audio_base64': audio_base64
    }

@app.get("/api/health")
async def health():
    """健康检查"""
    return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
```

---

## 🚀 启动后端

### **步骤1：安装依赖**

```bash
cd /Volumes/Seagate/Furinaaa/furina-ai/backend
pip install -r requirements.txt
```

### **步骤2：确保模型已下载**

```bash
ollama pull qwen2.5:1.5b
```

### **步骤3：启动后端**

```bash
python main.py
```

**输出：**
```
INFO:     Started server process [12345]
INFO:     Waiting for application startup.
INFO:     Application startup complete.
INFO:     Uvicorn running on http://0.0.0.0:8000
```

---

## 🎵 启动语音服务

### **步骤1：激活环境**

```bash
cd /Volumes/Seagate/Furinaaa/GPT-SoVITS
conda activate gpt-sovits
```

### **步骤2：启动语音API**

```bash
python furina_voice_api.py
```

**输出：**
```
INFO:     Started server process [12346]
INFO:     Uvicorn running on http://0.0.0.0:5001
```

---

## 🧪 测试完整流程

### **测试聊天API**

```bash
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "你好",
    "options": {"model": "qwen2.5:1.5b"}
  }'
```

**期望返回：**
```json
{
  "response": "哼哼～你好呐！本神芙宁娜在此...",
  "audio_base64": "UklGRi4..." // ← Base64编码的WAV
}
```

---

## 📊 性能优化

### **方案1：异步语音生成（推荐）**

```python
import asyncio
import aiohttp

async def generate_voice_async(text: str) -> str:
    """异步生成语音"""
    async with aiohttp.ClientSession() as session:
        async with session.post(
            'http://localhost:5001/api/generate_voice',
            json={'text': text},
            timeout=aiohttp.ClientTimeout(total=10)
        ) as response:
            if response.status == 200:
                audio_bytes = await response.read()
                return base64.b64encode(audio_bytes).decode('utf-8')
    return None

@app.post("/api/chat")
async def chat(request: ChatRequest):
    # 生成文本
    text_response = await generate_text(...)
    
    # 异步生成语音（不阻塞）
    audio_base64 = await generate_voice_async(text_response)
    
    return {
        'response': text_response,
        'audio_base64': audio_base64
    }
```

**效果：**
- 文本 + 语音总时间 = 文本时间 + 语音时间
- 异步后：总时间 = max(文本时间, 语音时间)

---

### **方案2：先返回文本，后返回语音**

```python
from fastapi.responses import StreamingResponse
import json

@app.post("/api/chat")
async def chat(request: ChatRequest):
    """流式返回：先文本，后语音"""
    
    async def generate():
        # 1. 先返回文本
        text = await generate_text(...)
        yield json.dumps({
            'type': 'text',
            'content': text
        }) + '\n'
        
        # 2. 再返回语音
        audio = await generate_voice_async(text)
        yield json.dumps({
            'type': 'audio',
            'content': audio
        }) + '\n'
    
    return StreamingResponse(
        generate(), 
        media_type='application/x-ndjson'
    )
```

---

## ✅ 检查清单

**后端准备：**
- [ ] FastAPI后端已安装
- [ ] Ollama已安装并运行
- [ ] qwen2.5:1.5b已下载
- [ ] GPT-SoVITS已启动（端口5001）
- [ ] 后端集成了语音API

**测试验证：**
- [ ] `curl localhost:8000/api/health` 返回ok
- [ ] `curl localhost:5001/api/health` 返回ok
- [ ] 聊天返回包含 `audio_base64`
- [ ] 前端可以播放语音

---

## 🎉 完成后效果

### **前端收到的数据**

```json
{
  "response": "哼哼～你好呐！本神芙宁娜在此恭候多时了！",
  "audio_base64": "UklGRi4..." // ← 有语音了！
}
```

### **前端播放器**

```
┌─────────────────────────┐
│ 🌊 芙宁娜              │
│ 哼哼～你好呐！...       │
│ [▶ 播放语音]           │  ← 可以点击
└─────────────────────────┘
```

---

## 📝 总结

**需要做的：**
1. ✅ 修改后端API（集成语音生成）
2. ✅ 确保GPT-SoVITS运行
3. ✅ 测试完整流程

**预期效果：**
- ⚡ 响应时间：32s → 20s（改用1.5b）
- 🎵 语音功能：无 → 有
- ✨ 用户体验：大幅提升

**立即开始集成吧！** 🚀
