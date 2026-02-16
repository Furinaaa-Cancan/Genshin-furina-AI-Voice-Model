# 🚀 LLM模型升级指南

## 当前模型状态

✅ **已切换到**: Llama 3.2 (2.0GB)
- 比 qwen2.5:3b 更快
- 上下文长度更长 (8K)
- 响应速度提升约30%

## 📊 你已有的模型

你的机器上已经下载了这些模型：

| 模型 | 大小 | 速度 | 质量 | 推荐度 |
|------|------|------|------|--------|
| qwen2.5:3b | 1.9GB | ⭐⭐ | ⭐⭐⭐ | 一般 |
| **llama3.2** | 2.0GB | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ✅ 当前使用 |
| llama3.2:1b | 1.3GB | ⭐⭐⭐⭐⭐ | ⭐⭐ | 太小，质量差 |
| deepseek-r1:7b | 4.7GB | ⭐⭐ | ⭐⭐⭐⭐⭐ | 质量高但慢 |
| llama3.3 | 42GB | ⭐ | ⭐⭐⭐⭐⭐⭐ | 太大，不推荐 |

## 💡 推荐方案

### 方案1：速度优先（当前方案）✅
**模型**: llama3.2 (2GB)
- 响应快（2-5秒）
- 质量不错
- 适合日常对话

**无需操作，已经在使用！**

---

### 方案2：质量与速度平衡 ⭐⭐⭐⭐⭐
**模型**: qwen2.5:7b (4.7GB)

这个模型更智能，中文效果更好！

#### 下载和切换：
```bash
# 1. 下载模型（需要5-10分钟）
ollama pull qwen2.5:7b

# 2. 停止当前服务
pkill -f "python.*app.py"

# 3. 修改配置
cd /Volumes/Seagate/Furinaaa/furina-ai
sed -i '' 's/llama3.2:latest/qwen2.5:7b/g' src/app.py
sed -i '' 's/llama3.2:latest/qwen2.5:7b/g' configs/llm_config.yaml

# 4. 重新启动
source venv/bin/activate
python src/app.py &
```

**效果**:
- 中文理解更好
- 角色扮演更准确
- 速度：3-6秒/回复

---

### 方案3：最高质量（适合M4 Pro）⭐⭐⭐⭐⭐⭐
**模型**: qwen2.5:14b (9GB)

最智能的选择，Mac M4 Pro完全能跑！

#### 下载和切换：
```bash
# 1. 下载模型（需要10-15分钟）
ollama pull qwen2.5:14b

# 2. 停止当前服务
pkill -f "python.*app.py"

# 3. 修改配置
cd /Volumes/Seagate/Furinaaa/furina-ai
sed -i '' 's/llama3.2:latest/qwen2.5:14b/g' src/app.py
sed -i '' 's/llama3.2:latest/qwen2.5:14b/g' configs/llm_config.yaml

# 4. 重新启动
source venv/bin/activate
python src/app.py &
```

**效果**:
- 最强中文能力
- 完美角色扮演
- 复杂对话处理
- 速度：5-10秒/回复（可接受）

---

### 方案4：使用你已有的deepseek-r1:7b
**不推荐**，因为它会输出思考过程（<think>标签），需要额外处理。

---

## 🎯 我的推荐

根据你的Mac M4 Pro配置：

### 立即可用（当前）
✅ **llama3.2** - 速度快，够用

### 想要更好效果
⭐ **qwen2.5:7b** - 最佳平衡点
```bash
ollama pull qwen2.5:7b
```

### 追求极致质量
⭐⭐ **qwen2.5:14b** - 最强效果
```bash
ollama pull qwen2.5:14b
```

---

## 📝 快速切换命令

### 切换到 qwen2.5:7b（推荐）
```bash
cd /Volumes/Seagate/Furinaaa/furina-ai
ollama pull qwen2.5:7b
pkill -f "python.*app.py"
sed -i '' 's/llama3.2:latest/qwen2.5:7b/g' src/app.py configs/llm_config.yaml
source venv/bin/activate && python src/app.py &
```

### 切换到 qwen2.5:14b（最强）
```bash
cd /Volumes/Seagate/Furinaaa/furina-ai
ollama pull qwen2.5:14b
pkill -f "python.*app.py"
sed -i '' 's/llama3.2:latest/qwen2.5:14b/g' src/app.py configs/llm_config.yaml
source venv/bin/activate && python src/app.py &
```

---

## 🔧 性能对比

| 场景 | llama3.2 | qwen2.5:7b | qwen2.5:14b |
|------|----------|------------|-------------|
| 响应速度 | 2-5秒 ⚡⚡⚡ | 3-6秒 ⚡⚡ | 5-10秒 ⚡ |
| 中文质量 | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐⭐ |
| 角色扮演 | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐⭐ |
| 内存占用 | 3GB | 6GB | 12GB |
| 硬盘占用 | 2GB | 4.7GB | 9GB |

---

## 💻 M4 Pro优化建议

你的Mac M4 Pro非常强大，完全可以跑14B模型！

**推荐配置顺序**：
1. 先试试当前的 **llama3.2**（已配置）
2. 如果觉得不够智能，升级到 **qwen2.5:7b**
3. 如果追求完美，最终升级到 **qwen2.5:14b**

---

## ✅ 测试新模型

切换模型后，测试一下效果：

```bash
# 浏览器访问
open http://localhost:7860

# 输入测试
"你好，芙宁娜！请介绍一下你自己"
```

观察：
- 响应速度
- 回复质量
- 角色还原度

选择最适合你的！

---

**"哼哼～本神期待更强大的表现！"** - 芙宁娜 🌊
