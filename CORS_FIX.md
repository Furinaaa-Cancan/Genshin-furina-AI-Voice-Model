# CORS 跨域问题修复

## 🔍 真正的问题

用户反馈："web 里面完全就是硬编码一样的回复，根本不是 LLM 模型，然后语音也没有"

**问题分析：**
- ❌ 前端显示硬编码的 mock 响应
- ❌ 不是 LLM 生成的内容  
- ❌ 没有语音

**根本原因：后端没有配置 CORS，导致前端请求被浏览器拦截！**

## 什么是 CORS？

CORS = Cross-Origin Resource Sharing（跨域资源共享）

当前端和后端在不同的端口（或域名）时：
- 前端：`http://localhost:3000` 
- 后端：`http://localhost:8000` 

浏览器会阻止跨域请求，除非后端明确允许。

## 问题流程

```
前端 (localhost:3000)
    ↓ 发送请求到 /api/chat
    ↓
后端 (localhost:8000)
    ↓
❌ 浏览器拦截：No 'Access-Control-Allow-Origin' header
    ↓
前端收到错误
    ↓
catch (error) { return getMockResponse() }  ← 使用硬编码响应
    ↓
用户看到硬编码回复，没有 LLM，没有语音
```

## ✅ 修复内容

在 `src/app.py` 中添加 CORS 中间件：

```python
from fastapi.middleware.cors import CORSMiddleware

# 配置CORS - 允许前端跨域访问
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:8080",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:8080",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## 🧪 如何验证修复

### 方法 1：使用浏览器开发者工具（推荐）

1. **启动后端**
   ```bash
   cd /Volumes/Seagate/Furinaaa/furina-ai
   python src/app.py
   ```

2. **启动前端**
   ```bash
   cd /Volumes/Seagate/Furinaaa/furina-ai/furina-website
   python3 -m http.server 3000
   ```

3. **打开浏览器**
   - 访问 http://localhost:3000
   - 按 `F12` 打开开发者工具
   - 切换到 `Network` 标签

4. **发送消息**
   - 在 AI 对话框输入："你好，芙宁娜！"
   - 点击发送

5. **查看 Network 标签**

   **修复前（CORS 错误）：**
   ```
   Request: POST http://localhost:8000/api/chat
   Status: (failed) net::ERR_FAILED
   Console 错误: 
     Access to fetch at 'http://localhost:8000/api/chat' 
     from origin 'http://localhost:3000' has been blocked by CORS policy
   ```

   **修复后（成功）：**
   ```
   Request: POST http://localhost:8000/api/chat
   Status: 200 OK
   Response: 
     {
       "response": "你好！欢迎来到枫丹...",  ← LLM 生成
       "audio_base64": "UklGRi4..."          ← 有语音数据
     }
   ```

6. **查看 Console 标签**

   **修复前：**
   ```
   ❌ AI API错误: TypeError: Failed to fetch
   ```

   **修复后：**
   ```
   ✅ 没有错误
   （或者只有信息日志）
   ```

### 方法 2：使用启动脚本

```bash
cd /Volumes/Seagate/Furinaaa/furina-ai
./quick_start.sh
```

观察日志输出，确保：
- ✅ Ollama 运行中
- ✅ 后端启动成功
- ✅ 前端启动成功

然后访问 http://localhost:3000 测试对话。

### 方法 3：手动测试 API

```bash
# 测试后端 API 直接访问（不涉及 CORS）
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"你好","history":[]}'
```

如果返回 JSON 响应，说明后端工作正常。

## 🎯 预期结果

修复后，当你在 web 前端发送消息：

1. **看到加载动画**
2. **3-10 秒后显示回复：**
   - ✅ **LLM 生成的文本**（不是硬编码）
   - ✅ **芙宁娜的语音**（使用训练的模型）
3. **回复内容应该：**
   - 符合上下文
   - 有芙宁娜的性格特点
   - 每次都不同（不是固定回复）

## 📊 对比

### 修复前（使用 Mock）

**用户消息：** "你好，芙宁娜！"

**回复（固定）：**
```
你好！欢迎来到枫丹。我是芙宁娜，有什么我可以帮助你的吗？
```

再问一次同样的问题，回复还是一样的。❌

### 修复后（使用 LLM）

**用户消息：** "你好，芙宁娜！"

**回复（动态生成）：**
```
哼哼～你好呀！本神很高兴见到你！
在枫丹的舞台上，你是来观看审判的吗？
还是有什么事情需要水神的帮助呢～？
```

再问一次，回复会不同：
```
你好！枫丹的子民，欢迎来到正义的殿堂。
本神芙宁娜随时为你服务！
```

**特点：**
- ✅ 每次都不同
- ✅ 有芙宁娜的语气
- ✅ 能记住上下文
- ✅ 有语音播放

## 🔧 检查清单

在测试之前，确保：

- [ ] Ollama 正在运行
  ```bash
  pgrep ollama || ollama serve &
  ```

- [ ] qwen2.5:14b 模型已安装
  ```bash
  ollama list | grep qwen2.5
  ```

- [ ] 后端服务正在运行
  ```bash
  curl -s http://localhost:8000/docs > /dev/null && echo "✅ 后端运行中"
  ```

- [ ] 前端服务正在运行
  ```bash
  curl -s http://localhost:3000 > /dev/null && echo "✅ 前端运行中"
  ```

- [ ] 浏览器控制台没有 CORS 错误
  - 打开 F12 → Console 标签
  - 应该没有红色的 CORS 相关错误

## 🐛 故障排查

### 问题 1：还是显示硬编码回复

**可能原因：**
1. 后端没有重启（还在运行旧代码）
2. 后端根本没启动
3. Ollama 没有运行

**解决方法：**
```bash
# 1. 停止旧的后端进程
pkill -f "python src/app.py"

# 2. 启动 Ollama
ollama serve &

# 3. 重新启动后端
cd /Volumes/Seagate/Furinaaa/furina-ai
python src/app.py
```

### 问题 2：浏览器控制台还是显示 CORS 错误

**检查：**
- 后端是否真的重启了？
- `src/app.py` 的修改是否保存了？

**验证：**
```bash
grep -n "CORSMiddleware" /Volumes/Seagate/Furinaaa/furina-ai/src/app.py
```

应该能看到导入和配置的代码。

### 问题 3：有 LLM 回复但没有语音

**说明：** CORS 已经修复了，但 TTS 还有问题。

**检查：**
```bash
# 测试 TTS 是否工作
cd /Volumes/Seagate/Furinaaa/furina-ai
python test_tts_only.py
```

参考 `TTS_FIX.md` 进行 TTS 故障排查。

### 问题 4：LLM 响应很慢

**正常现象：**
- 14B 模型在 CPU/MPS 上较慢
- 首次响应可能需要 10-30 秒
- 后续响应会快一些（模型已加载）

**优化：**
- 使用更小的模型（如 qwen2.5:7b）
- 使用 GPU（如果有）

## 📝 修改的文件

1. ✅ `src/app.py` - 添加 CORS 中间件
2. ✅ `src/tts_service.py` - 修复函数名（之前的修复）
3. ✅ `CORS_FIX.md` - 本文档

## 🎉 成功标志

当一切正常时：

1. **浏览器 Network 标签：**
   ```
   /api/chat  200 OK  ✅
   Response: {response: "...", audio_base64: "..."}
   ```

2. **浏览器 Console 标签：**
   ```
   ✅ 没有 CORS 错误
   ✅ 没有 fetch 错误
   ```

3. **前端对话框：**
   - ✅ 显示 LLM 生成的动态回复
   - ✅ 自动播放芙宁娜的语音
   - ✅ 每次回复都不同

4. **后端日志：**
   ```
   用户输入: 你好，芙宁娜！
   芙宁娜回复: 哼哼～你好呀...
   开始语音合成: "哼哼～你好呀..."
   语音合成成功，文件保存至: ...
   ```

---

**修复时间：** 2025-11-08  
**关键问题：** 缺少 CORS 配置  
**状态：** ✅ 已修复






