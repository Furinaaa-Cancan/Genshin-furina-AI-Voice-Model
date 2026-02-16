# 芙宁娜语音TTS解决方案

## 📊 当前状况评估

### 已有资源
- ✅ 训练数据：2小时+芙宁娜语音（fyningna.wav, 1GB+）
- ✅ 训练模型：
  - GPT模型：`/Volumes/Seagate/Furinaaa/GPT-SoVITS/GPT_weights_v2Pro/furina-e15.ckpt`
  - SoVITS模型：`/Volumes/Seagate/Furinaaa/GPT-SoVITS/SoVITS_weights_v2Pro/furina_e10_s3750.pth`
- ✅ 参考音频：`furina_ref_5s.wav` (5秒)

### 数据量评估
- **2小时语音对GPT-SoVITS来说已经足够**（官方建议20-30分钟起）
- 关键是**训练质量**和**数据清洗**

### 当前问题
- ❌ 模型质量未验证（从未成功合成过）
- ❌ 集成方式错误（路径依赖问题太多）
- ❌ 没有先测试就直接集成

---

## 🎯 推荐方案：API模式（解耦合）

### 方案优势
1. **GPT-SoVITS独立运行**：避免路径和依赖问题
2. **易于调试**：可以直接在WebUI中测试
3. **更稳定**：官方推荐的使用方式
4. **可扩展**：未来可以换其他TTS服务

---

## 📝 实施步骤

### 步骤1：验证模型质量（30分钟）⭐ 关键

#### 1.1 启动GPT-SoVITS WebUI
```bash
cd /Volumes/Seagate/Furinaaa/GPT-SoVITS
python webui.py
```

#### 1.2 在WebUI中测试模型
1. 打开浏览器：`http://localhost:9874`
2. 切换到"推理"标签页
3. 选择你训练的模型：
   - GPT模型：`GPT_weights_v2Pro/furina-e15.ckpt`
   - SoVITS模型：`SoVITS_weights_v2Pro/furina_e10_s3750.pth`
4. 上传参考音频：`furina_ref_5s.wav`
5. 输入参考文本：`哼哼，你好呐！`
6. 输入要合成的文本：`你好，我是芙宁娜，枫丹的水神。`
7. 点击"合成"

**判断标准**：
- ✅ 声音像芙宁娜
- ✅ 发音清晰
- ✅ 语调自然
- ❌ 如果效果不好 → 需要重新训练或调整数据

---

### 步骤2：使用API模式集成（1小时）

如果步骤1测试通过，使用API模式：

#### 2.1 启动GPT-SoVITS API服务器
```bash
cd /Volumes/Seagate/Furinaaa/GPT-SoVITS
python api_v2.py -a 127.0.0.1 -p 9880 -c GPT_SoVITS/configs/tts_infer.yaml
```

#### 2.2 配置API参数
编辑 `GPT_SoVITS/configs/tts_infer.yaml`：
```yaml
gpt_path: "GPT_weights_v2Pro/furina-e15.ckpt"
sovits_path: "SoVITS_weights_v2Pro/furina_e10_s3750.pth"
ref_audio_path: "furina_ref_5s.wav"
ref_text_free: false
```

#### 2.3 测试API
```bash
curl -X POST "http://127.0.0.1:9880/tts" \
  -H "Content-Type: application/json" \
  -d '{
    "text": "你好，我是芙宁娜！",
    "text_lang": "zh",
    "ref_audio_path": "furina_ref_5s.wav",
    "prompt_text": "哼哼，你好呐！",
    "prompt_lang": "zh"
  }' \
  --output test_output.wav
```

#### 2.4 集成到furina-ai
- furina-ai后端通过HTTP调用GPT-SoVITS API
- 已有的`gpt_sovits_tts.py`（GPTSoVITSTTSAPI类）可以直接使用
- 无需导入GPT-SoVITS代码，避免所有路径问题

---

### 步骤3：优化（可选）

如果步骤1/2效果不理想：

#### 3.1 数据质量问题
- 检查fyningna.wav是否有噪音、音乐、多人对话
- 使用GPT-SoVITS的数据预处理工具清洗数据
- 使用UVR5去除背景音乐

#### 3.2 重新训练
```bash
cd /Volumes/Seagate/Furinaaa/GPT-SoVITS
python webui.py
```
在WebUI中：
1. 数据标注 → 上传fyningna.wav
2. 自动切分音频（3-10秒片段）
3. 自动生成文本标注（ASR）
4. 手动校对标注（重要！）
5. 训练SoVITS模型（2-4小时）
6. 训练GPT模型（2-4小时）

#### 3.3 训练建议
- **Epoch数量**：SoVITS 8-15 epochs，GPT 10-20 epochs
- **数据筛选**：只保留芙宁娜单人清晰语音
- **参考音频**：选择3-10秒的清晰片段

---

## 🔄 备选方案

如果GPT-SoVITS效果仍不理想：

### 方案B：使用其他TTS
- **Fish Speech**：更新的开源TTS，训练更简单
- **Edge-TTS**：微软TTS，中文女声（临时方案）
- **CosyVoice**：阿里的TTS，零样本效果好

---

## ⏱️ 时间估算

| 任务 | 预计时间 |
|------|---------|
| 验证现有模型 | 30分钟 |
| API模式集成 | 1小时 |
| 数据清洗（如需要）| 2-4小时 |
| 重新训练（如需要）| 6-8小时 |

---

## 🎬 立即行动

**现在就做**：
```bash
# 1. 启动GPT-SoVITS WebUI测试模型
cd /Volumes/Seagate/Furinaaa/GPT-SoVITS
python webui.py
```

在WebUI中测试你的模型，听听效果如何。

**然后告诉我**：
- 合成的声音像芙宁娜吗？
- 发音清晰吗？
- 需要重新训练吗？

根据你的反馈，我们再决定下一步！
