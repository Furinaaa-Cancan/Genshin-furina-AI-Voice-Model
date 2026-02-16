# 🎤 芙宁娜语音TTS - 快速开始

## 🎯 目标

验证你训练的芙宁娜模型是否真的可用！

---

## 📋 两步验证法

### 步骤1：启动API服务器（终端1）

打开**第一个终端**，运行：

```bash
cd /Volumes/Seagate/Furinaaa/furina-ai
./start_gpt_sovits_api.sh
```

**你会看到**：
```
正在启动API服务器...
加载模型...
✅ 服务器已启动: http://127.0.0.1:9880
```

⚠️ **保持这个终端运行！** 不要关闭它。

---

### 步骤2：测试语音合成（终端2）

打开**第二个终端**，运行：

```bash
cd /Volumes/Seagate/Furinaaa/furina-ai
python test_api_mode.py
```

**脚本会自动**：
1. 检测API服务器是否运行
2. 合成3段芙宁娜语音
3. 保存到 `test_api_output/` 目录

---

## 🎧 听听效果

测试完成后，播放生成的音频：

```bash
# Mac上播放
open test_api_output/test_1.wav
open test_api_output/test_2.wav
open test_api_output/test_3.wav
```

**判断标准**：
- ✅ 声音像芙宁娜吗？
- ✅ 发音清晰吗？
- ✅ 语调自然吗？

---

## 📊 结果判断

### 情况A：效果很好 ✅
- **含义**：你的模型训练成功了！
- **下一步**：
  1. 保持API服务器运行
  2. 修改furina-ai后端使用API模式
  3. 你的AI芙宁娜就能说话了！

### 情况B：效果一般 ⚠️
- **含义**：模型可用但需要优化
- **下一步**：
  1. 调整API参数（temperature, top_p）
  2. 换不同的参考音频试试
  3. 或者增加训练epoch数

### 情况C：效果很差 ❌
- **含义**：需要重新训练
- **原因**：
  - 训练数据质量问题（噪音、音乐）
  - 训练epoch太少
  - 数据标注错误
- **下一步**：查看 `VOICE_SOLUTION.md` 第3步

---

## 🔧 故障排除

### 问题1：API服务器启动失败

**检查**：
```bash
# 检查端口是否被占用
lsof -i :9880

# 如果被占用，杀掉进程
kill -9 <PID>
```

### 问题2：模型文件找不到

**检查**：
```bash
ls -lh /Volumes/Seagate/Furinaaa/GPT-SoVITS/GPT_weights_v2Pro/furina-e15.ckpt
ls -lh /Volumes/Seagate/Furinaaa/GPT-SoVITS/SoVITS_weights_v2Pro/furina_e10_s3750.pth
```

### 问题3：合成失败

**查看API日志**：
- 在终端1（API服务器）中查看错误信息
- 常见原因：
  - 参考音频路径错误
  - 模型版本不匹配
  - 内存不足

---

## 📱 手动测试（可选）

如果你想手动调用API：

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
  --output my_test.wav
```

---

## 🎯 下一步

**测试后请告诉我**：

1. **效果如何**？（好/一般/差）
2. **声音像芙宁娜吗**？
3. **是否需要重新训练**？

根据你的反馈，我会帮你：
- ✅ 效果好 → 集成到furina-ai
- ⚠️ 效果一般 → 调优参数
- ❌ 效果差 → 重新训练指导

---

**现在就开始吧！** 🚀
