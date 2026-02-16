# ⚡ 芙宁娜AI性能优化指南

## 🔍 当前问题

通过检测发现：
- ❌ **CPU利用率低**：只用了1.5个核心（152.8%），你有12核！
- ❌ **Metal加速未启用**：Ollama可能没用上Mac的GPU加速
- ❌ **并发限制**：没有配置并行处理

## 🚀 优化方案

### 方法1：配置Ollama环境变量（推荐）

编辑Ollama启动配置：

```bash
# 停止Ollama
brew services stop ollama

# 设置环境变量
launchctl setenv OLLAMA_NUM_PARALLEL 4
launchctl setenv OLLAMA_MAX_LOADED_MODELS 1
launchctl setenv OLLAMA_NUM_GPU 1
launchctl setenv OLLAMA_METAL 1

# 重启Ollama
brew services start ollama
```

### 方法2：使用脚本自动配置

```bash
cd /Volumes/Seagate/Furinaaa/furina-ai
cat > optimize_ollama.sh << 'EOF'
#!/bin/bash

echo "停止Ollama..."
brew services stop ollama
sleep 2

echo "配置环境变量..."
launchctl setenv OLLAMA_NUM_PARALLEL 4
launchctl setenv OLLAMA_MAX_LOADED_MODELS 1  
launchctl setenv OLLAMA_NUM_GPU 1
launchctl setenv OLLAMA_METAL 1

echo "重启Ollama..."
brew services start ollama
sleep 3

echo "✓ 优化完成！"
echo ""
echo "验证配置："
ps aux | grep ollama | grep -v grep
EOF

chmod +x optimize_ollama.sh
./optimize_ollama.sh
```

### 方法3：修改plist文件（永久生效）

```bash
# 编辑配置文件
nano ~/Library/LaunchAgents/homebrew.mxcl.ollama.plist
```

添加环境变量部分：

```xml
<key>EnvironmentVariables</key>
<dict>
  <key>OLLAMA_NUM_PARALLEL</key>
  <string>4</string>
  <key>OLLAMA_MAX_LOADED_MODELS</key>
  <string>1</string>
  <key>OLLAMA_NUM_GPU</key>
  <string>1</string>
  <key>OLLAMA_METAL</key>
  <string>1</string>
</dict>
```

然后：
```bash
brew services restart ollama
```

---

## 📊 环境变量说明

| 变量 | 作用 | 推荐值 | 说明 |
|------|------|--------|------|
| `OLLAMA_NUM_PARALLEL` | 并行请求数 | 4 | 允许同时处理多个请求 |
| `OLLAMA_MAX_LOADED_MODELS` | 最大加载模型数 | 1 | 避免内存浪费 |
| `OLLAMA_NUM_GPU` | GPU数量 | 1 | Mac有集成GPU |
| `OLLAMA_METAL` | Metal加速 | 1 | 启用Mac GPU加速 |

---

## 🎯 预期效果

### 优化前（当前）
- CPU使用：150% (1.5核)
- qwen2.5:32b速度：30-35秒
- qwen2.5:14b速度：未测试

### 优化后（预期）
- CPU使用：800-1000% (8-10核)
- qwen2.5:32b速度：**10-15秒** (快2-3倍)
- qwen2.5:14b速度：**3-5秒** (非常快)

---

## ✅ 验证优化效果

### 1. 检查CPU使用率

```bash
# 优化后应该看到800%+
ps aux | grep ollama | grep runner
```

### 2. 测试速度

```bash
cd /Volumes/Seagate/Furinaaa/furina-ai/src
source ../venv/bin/activate
python -c "
from llm_service import FurinaLLM
import time

llm = FurinaLLM(model='qwen2.5:32b')
start = time.time()
response = llm.chat_sync('你好')
elapsed = time.time() - start
print(f'耗时: {elapsed:.2f}秒')
print(f'回复: {response}')
"
```

### 3. 检查环境变量

```bash
launchctl getenv OLLAMA_NUM_PARALLEL
launchctl getenv OLLAMA_METAL
```

---

## 🔧 进一步优化

### 如果还是慢，切换到14b模型

```bash
# 下载14b
ollama pull qwen2.5:14b

# 停止应用
pkill -f "python.*app.py"

# 切换模型
cd /Volumes/Seagate/Furinaaa/furina-ai
sed -i '' 's/qwen2.5:32b/qwen2.5:14b/g' src/app.py
sed -i '' 's/qwen2.5:32b/qwen2.5:14b/g' configs/llm_config.yaml

# 重启
source venv/bin/activate && python src/app.py &
```

**14b优势：**
- 速度：3-5秒（优化后）
- 质量：⭐⭐⭐⭐⭐（几乎和32b一样）
- 体验：平滑流畅

---

## 💻 Mac M4 Pro最佳配置

基于你的硬件：
- CPU：12核（强大！）
- 内存：应该有32GB或更多
- GPU：集成Metal GPU

**推荐配置：**
```
模型：qwen2.5:14b
并行：4
Metal：启用
预期速度：3-5秒/回复
```

这是**性能和质量的完美平衡**！

---

## 🎊 总结

1. **配置Ollama环境变量** - 启用多核和Metal
2. **如果32b还是慢** - 换14b模型
3. **验证效果** - CPU应该用到800%+

**目标：**
- 从30秒 → 3-5秒
- 提升6-10倍！

**"哼哼～这才是本神应有的速度！"** - 芙宁娜 🌊

