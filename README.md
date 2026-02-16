<div align="center">

# 🌊 Furina AI - 芙宁娜AI语音对话系统

<img src="Bannar图.jpg" alt="Furina AI Banner" width="100%"/>

### 基于 GPT-SoVITS 和 Qwen2.5 的原神角色 AI 对话系统

[![Version](https://img.shields.io/badge/version-1.0.0-blue)](https://github.com/Furinaaa-Cancan/Genshin-furina-AI-Voice-Model)
[![Python](https://img.shields.io/badge/python-3.11+-green)](https://www.python.org/)
[![License](https://img.shields.io/badge/license-MIT-orange)](LICENSE)
[![GPT-SoVITS](https://img.shields.io/badge/GPT--SoVITS-latest-purple)](https://github.com/RVC-Boss/GPT-SoVITS)
[![Qwen](https://img.shields.io/badge/Qwen-2.5--3B-red)](https://github.com/QwenLM/Qwen)

[English](README_EN.md) | 简体中文

</div>

---

## 📸 项目展示

<div align="center">

### 🏠 主页界面
<img src="assets/screenshots/9a9b1dceb3f1a8d6f44e6f58e5f7cd13.jpg" alt="主页" width="90%"/>

*优雅的主页设计,展示项目核心功能和导航*

---

### 💬 AI 对话界面
<img src="assets/screenshots/f965c295c5087ab91d8543cf43fda5e3.jpg" alt="对话界面" width="90%"/>

*实时 AI 对话,支持文本和语音交互*

---

### 🎤 语音生成系统
<img src="assets/screenshots/336a45de960bef53a82e0457ad3a15dc.jpg" alt="语音生成" width="90%"/>

*强大的 TTS 系统,可精细调节语音参数*

---

### 🛠️ 技术栈展示
<img src="assets/screenshots/e10696cbcbfa4afda26ea253bfc92d16.jpg" alt="技术栈" width="90%"/>

*采用现代化 AI 技术栈构建*

</div>

## 📑 目录

- [项目展示](#-项目展示)
- [特性](#-特性)
- [技术栈](#-技术栈)
- [系统要求](#-系统要求)
- [快速开始](#-快速开始)
- [使用指南](#-使用指南)
- [训练指南](#-训练指南)
- [配置说明](#️-配置说明)
- [项目结构](#-项目结构)
- [故障排除](#-故障排除)
- [性能基准](#-性能基准)
- [贡献指南](#-贡献指南)
- [法律声明](#️-法律声明)
- [更新日志](#-更新日志)
- [路线图](#-路线图)

---

## ✨ 特性

### 🎯 核心功能

- 🧠 **智能对话系统**
  - 基于 Qwen2.5-3B 大语言模型
  - 完美还原芙宁娜的性格和语言风格
  - 支持多轮对话和上下文理解
  - 原神世界观知识库集成

- 🎵 **高质量语音克隆**
  - 使用 GPT-SoVITS 技术
  - 完美复刻芙宁娜的声线和语调
  - 支持情感表达和语气变化
  - 可调节语速、音调等参数

- 🎤 **实时语音识别**
  - 集成 Faster-Whisper ASR
  - 支持中英文混合识别
  - 低延迟实时处理
  - 高准确率语音转文字

- 🌐 **现代化 Web 界面**
  - 基于 React + TypeScript 构建
  - 优雅的深色主题设计
  - 响应式布局,支持移动端
  - 实时消息流式输出

### ⚡ 技术亮点

- 💻 **完全本地化部署**
  - 无需联网即可运行
  - 保护用户隐私和数据安全
  - 支持离线使用

- 🚀 **性能优化**
  - Mac M 系列芯片 MPS 加速
  - NVIDIA GPU CUDA 加速支持
  - 多线程并发处理
  - 智能缓存机制

- 🔧 **高度可定制**
  - 灵活的配置系统
  - 支持自定义角色设定
  - 可调节 AI 参数
  - 扩展性强

---

## 🛠️ 技术栈

### 后端技术

- **AI 框架**
  - [GPT-SoVITS](https://github.com/RVC-Boss/GPT-SoVITS) - 语音克隆
  - [Ollama](https://ollama.ai/) - LLM 推理引擎
  - [Qwen2.5](https://github.com/QwenLM/Qwen) - 大语言模型
  - [Faster-Whisper](https://github.com/guillaumekln/faster-whisper) - 语音识别

- **Python 生态**
  - FastAPI - 高性能 Web 框架
  - PyTorch - 深度学习框架
  - Gradio - 快速原型界面

### 前端技术

- **核心框架**
  - React 18 - UI 框架
  - TypeScript - 类型安全
  - Vite - 构建工具

- **UI 组件**
  - TailwindCSS - 样式框架
  - Lucide Icons - 图标库
  - Framer Motion - 动画库

### 开发工具

- Python 3.11+
- Node.js 18+
- Git
- Homebrew (Mac)

## 📋 系统要求

### 硬件要求

**Mac M4 Pro（推荐配置）：**
- CPU: Apple M4 Pro（12核心）
- 内存: 32GB以上
- 存储: 50GB可用空间
- 系统: macOS 12.3+

**其他平台：**
- CPU: 8核心以上
- GPU: NVIDIA显卡（8GB+ VRAM）或 Mac MPS
- 内存: 16GB以上
- 存储: 50GB可用空间

### 软件要求

- Python 3.11+
- Homebrew（Mac）
- Ollama
- Git

---

## 🚀 快速开始

### 📦 前置准备

在开始之前,请确保你的系统已安装:

- **Python 3.11+**: `python --version`
- **Node.js 18+**: `node --version`
- **Git**: `git --version`
- **Homebrew** (Mac): `/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"`

### 1️⃣ 克隆项目

```bash
# 克隆仓库
git clone https://github.com/Furinaaa-Cancan/Genshin-furina-AI-Voice-Model.git
cd furina-ai
```

### 2️⃣ 后端设置

```bash
# 创建 Python 虚拟环境
python3 -m venv venv

# 激活虚拟环境
source venv/bin/activate  # Mac/Linux
# venv\Scripts\activate  # Windows

# 安装 Python 依赖
pip install --upgrade pip
pip install -r requirements.txt
```

### 3️⃣ 安装 Ollama 和 LLM 模型

```bash
# Mac 用户
brew install ollama

# Linux 用户
curl -fsSL https://ollama.com/install.sh | sh

# 启动 Ollama 服务
brew services start ollama  # Mac
# sudo systemctl start ollama  # Linux

# 下载 Qwen2.5-3B 模型 (约 2GB)
ollama pull qwen2.5:3b

# 验证模型安装
ollama list
```

### 4️⃣ 前端设置

```bash
# 进入前端目录
cd furina-website

# 安装 Node.js 依赖
npm install

# 构建前端
npm run build

# 返回项目根目录
cd ..
```

### 5️⃣ 启动应用

#### 方式一: 一键启动 (推荐)

```bash
# 使用启动脚本
chmod +x start_all.sh
./start_all.sh
```

这将自动启动:
- 后端 API 服务 (端口 8000)
- 前端 Web 服务 (端口 3000)
- GPT-SoVITS 服务 (如果已配置)

#### 方式二: 分别启动

**启动后端:**
```bash
chmod +x start_backend.sh
./start_backend.sh
```

**启动前端:**
```bash
chmod +x start_furina_website.sh
./start_furina_website.sh
```

### 6️⃣ 访问应用

打开浏览器访问:
- **前端界面**: http://localhost:3000
- **后端 API**: http://localhost:8000
- **API 文档**: http://localhost:8000/docs

### 🎉 开始使用

现在你可以:
1. 在聊天界面与芙宁娜对话
2. 尝试不同的对话主题
3. 调整 AI 参数获得不同效果

> **提示**: 首次启动可能需要下载一些模型文件,请耐心等待。

---

## 📖 使用指南

### 💬 文本对话

<img src="assets/screenshots/9a9b1dceb3f1a8d6f44e6f58e5f7cd13.jpg" alt="主页" width="600"/>

1. **访问主页**: 打开浏览器访问 `http://localhost:3000`
2. **开始对话**: 点击"体验语音生成"或"AI Chat"按钮
3. **输入消息**: 在输入框中输入你想说的话
4. **获得回复**: 芙宁娜会以她独特的风格回复你

**对话技巧**:
- 可以询问关于枫丹、正义、审判等话题
- 尝试不同的语气和问题类型
- 支持多轮对话,AI 会记住上下文

### 🎤 语音生成

1. **选择模型**: 在右侧面板选择 Qwen2.5 模型
2. **调整参数**: 
   - Temperature: 控制创造性 (0.8 推荐)
   - Top P: 采样策略 (0.9 推荐)
   - Top K: 候选词数量 (40 推荐)
   - Max Tokens: 最大回复长度 (120 推荐)
3. **输入文本**: 在文本框输入要转换的文字
4. **生成语音**: 点击"Generate Voice"按钮
5. **播放试听**: 生成完成后可直接播放

### 🎙️ 语音对话 (需要训练模型)

完整的语音对话功能需要先训练 GPT-SoVITS 模型,详见 [训练指南](#-训练指南)。

训练完成后:
1. 启动语音服务: `./start_voice_service.sh`
2. 在对话界面切换到"Voice"模式
3. 点击麦克风图标开始录音
4. 说完后松开,系统会自动识别并回复

## 🎓 训练指南

### 准备语音数据

1. **下载芙宁娜语音包**

```bash
python scripts/download_voice_data.py --guide
```

推荐来源：
- B站：cv24180458（原神5.4全角色语音包）
- 格式：WAV，44.1kHz
- 时长：20-30分钟

2. **整理数据结构**

```
data/
├── voice_raw/          # 原始语音文件
├── voice_processed/    # 处理后的语音
├── voice_sliced/      # 切片后的训练数据
└── text/              # 文本标注
```

### 训练GPT-SoVITS模型

1. **克隆GPT-SoVITS**

```bash
cd furina-ai
git clone https://github.com/RVC-Boss/GPT-SoVITS.git
cd GPT-SoVITS
pip install -r requirements.txt
```

2. **启动WebUI训练**

```bash
python webui.py
```

3. **上传数据并训练**
   - 在WebUI中上传芙宁娜语音数据
   - 进行音频预处理
   - 训练SoVITS模型（2-4小时）
   - 训练GPT模型（2-4小时）

4. **保存模型**

将训练好的模型复制到：
```
models/gpt_sovits/furina/
├── furina-gpt.ckpt
└── furina-sovits.pth
```

5. **更新TTS配置**

编辑 `configs/tts_config.yaml`：
```yaml
tts:
  models:
    gpt_model: "models/gpt_sovits/furina/furina-gpt.ckpt"
    sovits_model: "models/gpt_sovits/furina/furina-sovits.pth"
```

### 微调LLM（可选）

1. **准备对话数据**

```bash
python scripts/prepare_training_data.py
```

2. **安装LLaMA-Factory**

```bash
git clone https://github.com/hiyouga/LLaMA-Factory.git
cd LLaMA-Factory
pip install -e .[torch,metrics]
```

3. **开始微调**

```bash
llamafactory-cli train ../configs/llama_factory_config.json
```

## 🛠️ 配置说明

### 角色配置

编辑 `configs/character.yaml` 自定义芙宁娜的性格和语言风格。

### LLM配置

编辑 `configs/llm_config.yaml` 调整对话参数：
- `temperature`: 创造性（0.0-2.0）
- `top_p`: 采样策略
- `max_history`: 最大历史轮数

### TTS配置

编辑 `configs/tts_config.yaml` 调整语音合成参数：
- `speed_factor`: 语速（0.5-2.0）
- `temperature`: 语音多样性

## 📁 项目结构

```
furina-ai/
├── src/                    # 源代码
│   ├── app.py             # Gradio主应用
│   ├── llm_service.py     # LLM服务
│   ├── tts_service.py     # TTS服务
│   ├── asr_service.py     # ASR服务
│   └── character.py       # 角色配置
├── configs/               # 配置文件
│   ├── character.yaml     # 角色设定
│   ├── llm_config.yaml    # LLM配置
│   ├── tts_config.yaml    # TTS配置
│   └── asr_config.yaml    # ASR配置
├── scripts/               # 工具脚本
│   ├── download_voice_data.py
│   └── prepare_training_data.py
├── data/                  # 数据目录
│   ├── voice_raw/
│   ├── voice_processed/
│   ├── voice_sliced/
│   └── text/
├── models/                # 模型目录
│   ├── llm/
│   ├── gpt_sovits/
│   └── asr/
├── logs/                  # 日志文件
├── requirements.txt       # Python依赖
├── pyproject.toml        # 项目配置
└── README.md             # 本文档
```

## 🔧 故障排除

### Ollama连接失败

```bash
# 检查Ollama服务状态
brew services list | grep ollama

# 重启服务
brew services restart ollama
```

### 模型下载慢

```bash
# 使用镜像源
export OLLAMA_HOST=http://localhost:11434
```

### MPS加速不工作

```python
# 检查MPS是否可用
import torch
print(torch.backends.mps.is_available())  # 应返回True
```

### 内存不足

- 减少 `max_history` 参数
- 降低 `num_ctx` 值
- 使用更小的模型（如qwen2.5:1.5b）

## 📊 性能基准

**Mac M4 Pro测试结果：**

- 文本响应延迟：1-3秒
- 语音识别延迟：实时
- 语音合成延迟：1-2秒
- 内存占用：8-12GB
- CPU使用：60-80%（推理时）

---

## 🤝 贡献指南

我们非常欢迎各种形式的贡献！无论是:

- 🐛 报告 Bug
- 💡 提出新功能建议
- 📝 改进文档
- 🔧 提交代码修复
- 🌍 翻译文档

### 如何贡献

1. **Fork 本项目**
   ```bash
   # 点击右上角的 Fork 按钮
   ```

2. **克隆你的 Fork**
   ```bash
   git clone https://github.com/your-username/furina-ai.git
   cd furina-ai
   ```

3. **创建特性分支**
   ```bash
   git checkout -b feature/AmazingFeature
   ```

4. **进行修改并提交**
   ```bash
   git add .
   git commit -m 'Add some AmazingFeature'
   ```

5. **推送到你的 Fork**
   ```bash
   git push origin feature/AmazingFeature
   ```

6. **创建 Pull Request**
   - 访问你的 Fork 页面
   - 点击 "New Pull Request"
   - 填写 PR 描述并提交

### 开发规范

- 遵循现有代码风格
- 添加必要的注释和文档
- 确保代码通过测试
- 提交信息清晰明确

### 行为准则

- 尊重他人
- 保持友善和专业
- 欢迎不同观点
- 共同营造良好社区氛围

## ⚠️ 法律声明

本项目仅供学习研究使用，不得用于商业用途。

- 原神角色、语音、形象等版权归米哈游所有
- 请遵守相关法律法规，尊重知识产权
- 使用他人声音进行语音克隆需获得授权
- 本项目开发者不对使用本项目产生的任何问题负责

---

## 📝 更新日志

### v1.0.0 (2025-02-16) 🎉

**首个正式版本发布!**

- ✨ 完整的 Web 界面上线
- ✅ 集成 Qwen2.5-3B LLM
- ✅ 实现流式对话功能
- ✅ React + TypeScript 前端重构
- ✅ FastAPI 后端架构
- ✅ GPT-SoVITS 语音克隆框架
- ✅ 支持 Mac M 系列芯片 MPS 加速
- ✅ 完善的文档和部署指南
- 🎨 优雅的深色主题 UI
- 🚀 性能优化和稳定性提升

### v0.1.0 (2025-01-08)

- 🎯 项目初始化
- 📦 基础架构搭建
- 🧪 原型验证

---

## 🎯 路线图

### 近期计划 (Q1 2025)

- [ ] 🎵 完成 GPT-SoVITS 模型训练
- [ ] 🎤 实现完整语音对话功能
- [ ] 📱 移动端响应式优化
- [ ] 🌐 多语言支持 (英文/日文)
- [ ] 🎨 更多主题选项

### 中期计划 (Q2-Q3 2025)

- [ ] 🧠 LoRA 微调提升角色一致性
- [ ] 😊 添加情感分析系统
- [ ] 💾 对话历史保存功能
- [ ] 🔊 语音情感表达优化
- [ ] 📊 用户数据统计面板

### 长期愿景

- [ ] 🎭 多角色支持
- [ ] 🎮 游戏内集成
- [ ] 📱 原生移动应用
- [ ] 🤖 Discord/Telegram Bot
- [ ] 🌍 云端部署方案
- [ ] 🎬 视频生成功能

---

## � 致谢

感谢以下开源项目和社区:

- [GPT-SoVITS](https://github.com/RVC-Boss/GPT-SoVITS) - 强大的语音克隆技术
- [Qwen](https://github.com/QwenLM/Qwen) - 优秀的大语言模型
- [Ollama](https://ollama.ai/) - 便捷的 LLM 部署工具
- [React](https://react.dev/) - 现代化前端框架
- [FastAPI](https://fastapi.tiangolo.com/) - 高性能 Python Web 框架
- 原神玩家社区 - 提供灵感和支持

特别感谢所有为本项目做出贡献的开发者! 🙏

---

## �📧 联系方式

- 💬 **问题反馈**: [GitHub Issues](https://github.com/Furinaaa-Cancan/Genshin-furina-AI-Voice-Model/issues)
- 🗨️ **讨论交流**: [GitHub Discussions](https://github.com/Furinaaa-Cancan/Genshin-furina-AI-Voice-Model/discussions)
- 📧 **邮件联系**: your-email@example.com
- 🐦 **Twitter**: [@YourHandle](https://twitter.com/yourhandle)

---

## 📜 开源协议

本项目采用 **MIT 协议**开源。详见 [LICENSE](LICENSE) 文件。

```
MIT License

Copyright (c) 2025 Furina AI Project

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction...
```

---

## ⭐ Star History

如果这个项目对你有帮助,请给个 Star 支持一下! ⭐

[![Star History Chart](https://api.star-history.com/svg?repos=Furinaaa-Cancan/Genshin-furina-AI-Voice-Model&type=Date)](https://star-history.com/#Furinaaa-Cancan/Genshin-furina-AI-Voice-Model&Date)

---

<div align="center">

### 🌊 Made with ❤️ for Furina fans 🌊

**"正义,终将得到伸张!"**

<img src="Fig1.jpg" alt="Furina" width="400"/>

---

**[⬆ 回到顶部](#-furina-ai---芙宁娜ai语音对话系统)**

</div>

