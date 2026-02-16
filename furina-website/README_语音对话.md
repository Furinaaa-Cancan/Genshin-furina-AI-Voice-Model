# 🌊 芙宁娜语音对话网站

## ✨ 已完成集成！

完整的芙宁娜AI语音对话系统已集成到网站上。

## 🎯 功能特性

### 💬 文字对话模式
- 实时文本聊天
- 自动生成芙宁娜语音
- 优雅的聊天气泡界面
- 输入中提示动画

### 🎤 语音对话模式
- 麦克风录音
- Whisper语音识别
- 千问智能回复
- GPT-SoVITS语音播放

## 🚀 快速启动

### 方式1：访问已运行的网站

网站已在运行中！直接访问：

**👉 http://localhost:8080/chat.html**

### 方式2：一键启动脚本

```bash
cd /Volumes/Seagate/Furinaaa/furina-ai
./start_all.sh
```

### 方式3：手动启动

```bash
# 确保后端运行
cd /Volumes/Seagate/Furinaaa/furina-ai/src
python3 app.py

# 启动网站
cd /Volumes/Seagate/Furinaaa/furina-ai/furina-website
python3 -m http.server 8080

# 访问
open http://localhost:8080/chat.html
```

## 🎮 使用说明

### 文字对话
1. 打开 chat.html 页面
2. 点击 **"💬 文字对话"** 按钮
3. 输入消息，按回车或点击发送
4. 芙宁娜会文字+语音回复

### 语音对话
1. 点击 **"🎤 语音对话"** 按钮
2. 点击大麦克风图标开始录音
3. 说出你的问题
4. 再次点击停止录音
5. 系统自动识别并回复

## 🔗 相关页面

- **语音对话**: http://localhost:8080/chat.html ⭐ 新页面
- **语音生成**: http://localhost:8080/voice.html
- **主页**: http://localhost:8080/index.html
- **API文档**: http://127.0.0.1:8000/docs

## 📱 功能展示

### 界面预览

```
┌─────────────────────────────────────┐
│ 🌊 芙宁娜            [●在线]        │
│ 枫丹的水神                          │
├─────────────────────────────────────┤
│                                     │
│ 🌊 哼哼～你好呐！                   │
│    欢迎来到枫丹...                  │
│    [▶ 播放语音]                     │
│                                     │
│                   你好，芙宁娜 👤   │
│                                     │
│ 🌊 本神今天心情很好呢...            │
│    [▶ 播放语音]                     │
│                                     │
├─────────────────────────────────────┤
│ [💬 文字对话] [🎤 语音对话]        │
│                                     │
│ [输入消息...]          [发送]      │
└─────────────────────────────────────┘
```

## 🎨 特色功能

- ✅ 实时对话交互
- ✅ 语音识别转文字
- ✅ 智能回复生成
- ✅ 真实声音播放
- ✅ 优雅动画效果
- ✅ 移动端适配
- ✅ 暗色主题设计

## 💡 技术栈

**前端**
- HTML5 + CSS3
- JavaScript (ES6+)
- Web Audio API
- MediaRecorder API

**后端**
- FastAPI
- Qwen2.5 (14B)
- Whisper ASR
- GPT-SoVITS

## 🎊 现在开始使用

打开浏览器访问：

👉 **http://localhost:8080/chat.html**

开始和芙宁娜对话吧！🌊
