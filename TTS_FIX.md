# TTS 语音问题修复

## 🔍 问题发现

用户反馈："语音也是没有啊"

经过仔细检查，发现了**真正的问题**！

## ❌ 根本原因

### 问题 1: 函数名错误

在 `src/tts_service.py` 第 110 行：

```python
# 错误的代码 ❌
from GPT_SoVITS.inference_webui import get_tts_wav, change_sovits_weights_l, change_gpt_weights_l, get_loaded_models

# 调用也是错的
change_sovits_weights_l(str(self.sovits_model_path))
change_gpt_weights_l(str(self.gpt_model_path))
```

**实际的函数名是：**
- `change_sovits_weights` (不是 `change_sovits_weights_l`)
- `change_gpt_weights` (不是 `change_gpt_weights_l`)

### 问题 2: 缩进错误

在 `src/tts_service.py` 第 64 行：

```python
# 错误的缩进 ❌
# 检查模型文件
    self._check_models()  # 多了 4 个空格
```

这两个错误导致：
1. ❌ 导入 GPT-SoVITS 模块失败
2. ❌ TTS 服务无法初始化
3. ❌ `self.model_loaded = False`
4. ❌ 后端返回 `audio_base64: null`
5. ❌ **前端没有声音**

## ✅ 修复内容

### 修复 1: 更正函数名

```python
# 正确的代码 ✅
from GPT_SoVITS.inference_webui import get_tts_wav, change_sovits_weights, change_gpt_weights

# 正确的调用
change_sovits_weights(str(self.sovits_model_path))
change_gpt_weights(str(self.gpt_model_path))
```

### 修复 2: 修正缩进

```python
# 正确的缩进 ✅
# 检查模型文件
self._check_models()
```

## 🧪 测试方法

### 方法 1: 单独测试 TTS

运行新的测试脚本：

```bash
cd /Volumes/Seagate/Furinaaa/furina-ai
python test_tts_only.py
```

**预期输出（成功）：**
```
=== 测试芙宁娜 TTS 服务 ===

✅ tts_service 模块导入成功

检查文件是否存在:
  GPT模型: ✅ /Volumes/Seagate/Furinaaa/GPT-SoVITS/GPT_weights_v2Pro/furina-e15.ckpt
  SoVITS模型: ✅ /Volumes/Seagate/Furinaaa/GPT-SoVITS/SoVITS_weights_v2Pro/furina_e10_s3750.pth
  参考音频: ✅ /Volumes/Seagate/Furinaaa/furina-ai/data/voice_raw/fyningna.wav

检查依赖模块:
  ✅ torch 2.x.x
     MPS可用: True
  ✅ numpy 1.x.x
  ✅ scipy 1.x.x

检查 GPT-SoVITS 模块:
  ✅ GPT-SoVITS.inference_webui 导入成功
     - get_tts_wav: ✅
     - change_sovits_weights: ✅
     - change_gpt_weights: ✅

初始化 TTS 服务...
正在加载GPT-SoVITS模型，这可能需要一些时间...
GPT-SoVITS模型加载成功！
✅ TTS 服务初始化成功

TTS 统计信息:
  model_loaded: True
  device: mps
  gpt_model: furina-e15.ckpt
  sovits_model: furina_e10_s3750.pth

测试语音合成...
  合成文本: 你好，我是芙宁娜！
  ✅ 语音合成成功！
     文件路径: test_audio_output/furina_tts_xxx.wav
     文件大小: xxx KB

=== 测试完成 ===
```

### 方法 2: 测试完整后端

```bash
# 终端 1: 启动后端
cd /Volumes/Seagate/Furinaaa/furina-ai
python src/app.py

# 终端 2: 测试 API
python test_backend.py
```

查看后端日志，应该看到：

```
✓ TTS服务初始化成功（使用mps）
```

而不是：

```
✗ TTS服务初始化失败: cannot import name 'change_sovits_weights_l'
```

### 方法 3: 完整 Web 测试

```bash
# 使用一键启动脚本
./quick_start.sh
```

然后访问 http://localhost:3000，发送消息，应该：
- ✅ 有文字回复
- ✅ **有语音播放** 🔊

## 📊 问题对比

### 修复前

```
用户发送消息
    ↓
后端处理
    ↓
LLM 生成文本 ✅
    ↓
TTS 尝试合成语音
    ↓
导入错误: ImportError ❌
    ↓
self.model_loaded = False ❌
    ↓
synthesize() 返回 None ❌
    ↓
audio_base64 = null ❌
    ↓
前端: 只有文字，没有声音 🔇
```

### 修复后

```
用户发送消息
    ↓
后端处理
    ↓
LLM 生成文本 ✅
    ↓
TTS 尝试合成语音
    ↓
正确导入 GPT-SoVITS ✅
    ↓
self.model_loaded = True ✅
    ↓
synthesize() 成功生成 WAV ✅
    ↓
audio_base64 = "..." ✅
    ↓
前端: 文字 + 语音 🔊
```

## 🎯 为什么之前没发现？

1. **错误被 try-except 捕获**
   - 导入失败后，`except ImportError` 捕获错误
   - 只打印日志，不中断程序
   - TTS 服务被设置为 `None`，继续运行

2. **前端有 fallback**
   - 如果后端不可用，前端使用 mock 响应
   - Mock 也能返回文字（但没有音频）
   - 看起来"正常工作"，只是没声音

3. **模型配置问题掩盖了代码问题**
   - 最初关注点在模型路径配置错误
   - 即使修复了配置，代码本身也有 bug
   - 需要两个问题都修复才能正常工作

## 🔧 完整的修复链

为了让 TTS 真正工作，需要修复：

1. ✅ **模型配置** (`configs/tts_config.yaml`)
   - 使用正确的训练模型路径

2. ✅ **后端配置加载** (`src/app.py`)
   - 从 YAML 读取配置

3. ✅ **TTS 函数名** (`src/tts_service.py`) ⭐ **关键修复**
   - 修正 `change_sovits_weights_l` → `change_sovits_weights`
   - 修正 `change_gpt_weights_l` → `change_gpt_weights`

4. ✅ **缩进错误** (`src/tts_service.py`)
   - 修正 `_check_models()` 的缩进

5. ✅ **前端 mock 格式** (`furina-website/js/script.js`)
   - 返回正确的对象格式

## 🚀 现在如何测试

### 快速测试（推荐）

```bash
# 1. 单独测试 TTS（最快）
python test_tts_only.py

# 2. 如果成功，启动完整应用
./quick_start.sh
```

### 详细测试

```bash
# 1. 检查 Ollama
ollama serve &
ollama list | grep qwen2.5

# 2. 测试 TTS
python test_tts_only.py

# 3. 启动后端
python src/app.py
# 查看日志中是否有 "✓ TTS服务初始化成功"

# 4. 测试后端 API
python test_backend.py
# 查看是否显示 "音频数据: 有"

# 5. 启动前端
cd furina-website
python3 -m http.server 3000

# 6. 打开浏览器测试
# http://localhost:3000
```

## 🎉 预期效果

修复后，当你在 web 前端发送消息时：

1. **看到加载动画** (typing...)
2. **3-10 秒后**：
   - ✅ 显示芙宁娜的文字回复
   - ✅ **同时自动播放芙宁娜的声音** 🔊
3. **声音特征**：
   - 使用你训练的芙宁娜模型
   - 声音应该接近原始角色
   - 音质取决于训练质量

## 📝 修改的文件

1. `src/tts_service.py` - 修复函数名和缩进
2. `test_tts_only.py` - 新增 TTS 测试脚本
3. `TTS_FIX.md` - 本文档

## 🔍 如何验证修复

运行 `test_tts_only.py` 后：

**成功标志：**
- ✅ 看到 "✅ GPT-SoVITS.inference_webui 导入成功"
- ✅ 看到 "✅ TTS 服务初始化成功"
- ✅ 看到 "model_loaded: True"
- ✅ 看到 "✅ 语音合成成功！"
- ✅ 生成 WAV 文件可以播放

**失败标志：**
- ❌ "ImportError: cannot import name 'change_sovits_weights_l'"
- ❌ "model_loaded: False"
- ❌ "❌ TTS 服务初始化失败"

---

**修复时间：** 2025-11-08  
**关键问题：** 函数名错误 (`change_sovits_weights_l`)  
**状态：** ✅ 已修复






