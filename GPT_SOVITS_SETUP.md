# 🎤 使用GPT-SoVITS芙宁娜专属声音

本指南帮助你启用GPT-SoVITS，使用芙宁娜训练的专属声音模型。

## 📋 方案说明

为了避免复杂的Python模块导入问题，我们使用**API模式**：
- GPT-SoVITS作为独立服务运行
- 芙宁娜AI通过HTTP API调用语音合成
- 两个服务独立运行，互不干扰

## 🚀 快速启动（3步）

### 第1步：启动GPT-SoVITS API服务

**方式A：使用启动脚本（推荐）**
```bash
cd /Volumes/Seagate/Furinaaa/furina-ai
./start_gpt_sovits.sh
```

**方式B：手动启动**
```bash
cd /Volumes/Seagate/Furinaaa/GPT-SoVITS
python api_v2.py
```

等待看到类似输出：
```
 * Running on http://127.0.0.1:9880
```

**保持这个终端运行！** 不要关闭。

### 第2步：启动芙宁娜AI后端

**打开新终端**，运行：
```bash
cd /Volumes/Seagate/Furinaaa/furina-ai/src
python app.py
```

你应该看到：
```
✓ TTS服务初始化成功（GPT-SoVITS API）
```

如果显示：
```
⚠ GPT-SoVITS API未就绪
回退到Edge-TTS...
```
说明GPT-SoVITS服务器还没启动，回到第1步。

### 第3步：访问网页

```bash
# 如果前端还没启动，打开第三个终端
cd /Volumes/Seagate/Furinaaa/furina-ai/furina-website
python3 -m http.server 3000
```

访问：http://localhost:3000

## ✅ 验证GPT-SoVITS是否工作

### 测试API连接
```bash
curl http://127.0.0.1:9880/
```

应该返回API信息。

### 测试对话（带芙宁娜声音）
```bash
curl -X POST "http://localhost:8000/api/chat" \
  -H "Content-Type: application/json" \
  -d '{"message": "你好芙宁娜", "history": []}'
```

如果返回的`audio_base64`有很多字符（不是null），说明**成功！**

## 🎵 声音对比

| TTS服务 | 声音类型 | 质量 | 特点 |
|---------|---------|------|------|
| **Edge-TTS** | 通用中文女声 | ⭐⭐⭐⭐ | 清晰、自然、但不是芙宁娜 |
| **GPT-SoVITS** | 芙宁娜专属 | ⭐⭐⭐⭐⭐ | 真正的芙宁娜声音！ |

## 📁 模型文件位置

系统会自动使用以下模型：
- **GPT模型：** `/Volumes/Seagate/Furinaaa/GPT-SoVITS/GPT_weights_v2Pro/furina-e15.ckpt`
- **SoVITS模型：** `/Volumes/Seagate/Furinaaa/GPT-SoVITS/SoVITS_weights_v2Pro/furina_e10_s3750.pth`
- **参考音频：** `/Volumes/Seagate/Furinaaa/furina-ai/data/voice_raw/fyningna.wav`

## 🔧 切换TTS服务

### 强制使用Edge-TTS
```bash
cd /Volumes/Seagate/Furinaaa/furina-ai/src
USE_SIMPLE_TTS=true python app.py
```

### 强制使用GPT-SoVITS
```bash
cd /Volumes/Seagate/Furinaaa/furina-ai/src
USE_GPT_SOVITS_API=true python app.py
```
（这是默认行为）

## 🐛 故障排除

### 问题1：GPT-SoVITS API连接失败

**症状：**
```
⚠ GPT-SoVITS API模式失败
回退到Edge-TTS...
```

**解决：**
1. 确认GPT-SoVITS服务器正在运行：`ps aux | grep api`
2. 测试API：`curl http://127.0.0.1:9880/`
3. 检查端口：`lsof -i :9880`

### 问题2：模型文件不存在

**症状：**
```
GPT模型文件不存在: /path/to/model
```

**解决：**
1. 检查模型文件是否存在：`ls -la /Volumes/Seagate/Furinaaa/GPT-SoVITS/GPT_weights_v2Pro/`
2. 如果没有，需要训练芙宁娜模型
3. 或者修改配置文件`configs/tts_config.yaml`指向正确路径

### 问题3：音频播放失败

**症状：** 前端显示错误，没有声音

**解决：**
1. 打开浏览器控制台（F12）查看错误
2. 检查`audio_base64`是否有数据
3. 确认浏览器支持audio标签

### 问题4：依赖缺失

**症状：**
```
ModuleNotFoundError: No module named 'xxx'
```

**解决：**
```bash
cd /Volumes/Seagate/Furinaaa/GPT-SoVITS
pip install -r requirements.txt
```

## 📊 性能对比

### GPT-SoVITS
- **延迟：** 2-5秒
- **质量：** 极高，完全还原芙宁娜声音
- **资源：** 需要较多内存和计算

### Edge-TTS
- **延迟：** 1-2秒
- **质量：** 高，但是通用女声
- **资源：** 低，使用云端服务

## 🎯 推荐配置

### 开发/测试
使用Edge-TTS，快速迭代

### 生产/演示
使用GPT-SoVITS，最佳体验

## 📝 完整启动流程

打开**3个终端窗口**：

**终端1 - GPT-SoVITS服务器**
```bash
cd /Volumes/Seagate/Furinaaa/GPT-SoVITS
python api_v2.py
# 保持运行
```

**终端2 - 芙宁娜AI后端**
```bash
cd /Volumes/Seagate/Furinaaa/furina-ai/src
python app.py
# 保持运行
```

**终端3 - 前端网站**
```bash
cd /Volumes/Seagate/Furinaaa/furina-ai/furina-website
python3 -m http.server 3000
# 保持运行
```

**访问：** http://localhost:3000

## 🎉 享受芙宁娜的声音！

如果一切正常，你现在应该能听到**真正的芙宁娜声音**了！

试着问她一些问题，听听她用自己的声音回答！

---

**提示：** 如果GPT-SoVITS启动失败，系统会自动回退到Edge-TTS，确保服务可用性。
