# 🎓 芙宁娜语音训练完整指南

## 当前状态 ✅

### 已完成
- ✅ 项目结构搭建
- ✅ LLM对话系统（可用）
- ✅ Gradio UI界面（可用）
- ✅ 语音文件收集（103分钟）
- ✅ 音频格式转换（单声道）
- ✅ 所有配置文件就绪

### 音频文件信息
```
原始文件: fyningna.wav (1.02GB, 立体声)
处理文件: fyningna_mono.wav (522MB, 单声道)
时长: 103.48分钟
格式: 16bit, 44100Hz, 单声道
位置: data/voice_processed/fyningna_mono.wav
```

---

## 🚀 训练步骤（完整流程）

### 第一步：安装GPT-SoVITS

```bash
cd /Volumes/Seagate/Furinaaa/furina-ai

# 运行安装脚本
bash scripts/setup_gpt_sovits.sh
```

这会自动：
1. 克隆GPT-SoVITS仓库
2. 安装所有依赖
3. 创建模型目录

**预计时间**: 10-15分钟

---

### 第二步：下载预训练模型

GPT-SoVITS需要预训练基础模型。

#### 方法1：从Hugging Face下载（推荐）

访问：https://huggingface.co/lj1995/GPT-SoVITS

下载以下文件：
- `s1bert25hz-2kh-longer-epoch=68e-step=50232.ckpt`
- `s2G488k.pth`

放到：
```
GPT-SoVITS/GPT_SoVITS/pretrained_models/
```

#### 方法2：从百度网盘等镜像下载

搜索"GPT-SoVITS 预训练模型"找到下载链接

**预计时间**: 10-20分钟（取决于网速）

---

### 第三步：准备训练数据（可选但推荐）

#### 3.1 检查音频质量

播放 `data/voice_processed/fyningna_mono.wav` 检查：
- 是否有背景音乐？
- 是否有噪音？
- 音量是否合适？

#### 3.2 去除背景音（如果需要）

如果有背景音乐，使用UVR5：

1. **下载UVR5**
   - GitHub: https://github.com/Anjok07/ultimatevocalremovergui
   - 或搜索"UVR5 Mac版本"

2. **处理音频**
   - 打开UVR5
   - 选择模型：UVR-MDX-NET-Inst_HQ_3
   - 导入：`data/voice_processed/fyningna_mono.wav`
   - 导出纯人声到：`data/voice_processed/`

**预计时间**: 30-60分钟（处理时间）

---

### 第四步：启动GPT-SoVITS WebUI

```bash
cd GPT-SoVITS
python webui.py
```

浏览器会自动打开：`http://localhost:9874`

**提示**: 如果没有自动打开，手动访问该地址

---

### 第五步：在WebUI中训练

#### 5.1 数据处理页面

1. **上传音频**
   - 点击"上传音频"
   - 选择：`/Volumes/Seagate/Furinaaa/furina-ai/data/voice_processed/fyningna_mono.wav`
   - （如果用UVR5处理过，选择处理后的文件）

2. **自动切分**
   - 点击"自动切分"
   - 系统会将103分钟音频切成多个2-15秒的片段
   - 等待切分完成（约5-10分钟）

3. **文本标注**（关键步骤！）
   
   **方法A：自动标注（推荐）**
   - 点击"自动标注"
   - 使用ASR自动识别文本
   - 等待完成（约20-40分钟）
   - **手动检查前50-100条，纠正错误**

   **方法B：手动标注**
   - 逐个听音频片段
   - 输入对应的文本
   - 更准确但耗时（预计10-20小时）

#### 5.2 训练SoVITS模型

1. **进入"SoVITS训练"页面**

2. **配置参数**
   ```
   实验名称: furina
   总epoch数: 10
   Batch Size: 4 (Mac建议)
   保存频率: 5
   ```

3. **开始训练**
   - 点击"开始训练"
   - 训练时间：**2-4小时**（Mac M4 Pro）
   - 观察loss曲线下降

4. **保存最佳模型**
   - 训练完成后选择loss最低的checkpoint

#### 5.3 训练GPT模型

1. **进入"GPT训练"页面**

2. **加载SoVITS模型**
   - 选择刚才训练好的SoVITS checkpoint

3. **配置参数**
   ```
   实验名称: furina_gpt
   总epoch数: 15
   Batch Size: 4
   ```

4. **开始训练**
   - 点击"开始训练"
   - 训练时间：**2-4小时**
   - 观察loss曲线

---

### 第六步：测试模型

1. **进入"推理"页面**

2. **加载模型**
   - GPT模型：选择训练好的checkpoint
   - SoVITS模型：选择训练好的checkpoint

3. **选择参考音频**
   - 从切分的片段中选一个清晰的（2-5秒）
   - 例如："哼哼～你好呐！"

4. **测试合成**
   - 输入文本："本神今天心情很好！"
   - 点击"合成"
   - 试听效果

5. **调整参数**
   - Top K: 5-10
   - Top P: 0.8-1.0
   - Temperature: 0.8-1.0
   - 反复测试找最佳参数

---

### 第七步：集成到芙宁娜AI

#### 7.1 复制模型文件

```bash
# 从GPT-SoVITS目录复制训练好的模型
cp GPT-SoVITS/logs/furina/*.ckpt models/gpt_sovits/furina/
cp GPT-SoVITS/logs/furina/*.pth models/gpt_sovits/furina/

# 复制参考音频
cp GPT-SoVITS/output/reference/furina_ref.wav data/voice_processed/
```

#### 7.2 更新配置

编辑 `configs/tts_config.yaml`:

```yaml
tts:
  provider: "gpt-sovits"
  models:
    gpt_model: "models/gpt_sovits/furina/furina-gpt-e15.ckpt"
    sovits_model: "models/gpt_sovits/furina/furina-sovits-e10.pth"
  reference:
    audio_path: "data/voice_processed/furina_ref.wav"
    text: "哼哼～你好呐！"
    language: "zh"
```

#### 7.3 更新TTS服务代码

在 `src/tts_service.py` 中实现实际的GPT-SoVITS调用。

---

## ⏱️ 时间预算

| 步骤 | 预计时间 | 说明 |
|------|---------|------|
| 安装GPT-SoVITS | 10-15分钟 | 下载和配置 |
| 下载预训练模型 | 10-20分钟 | 取决于网速 |
| 音频预处理（UVR5） | 30-60分钟 | 如果需要 |
| 自动切分+标注 | 30-50分钟 | ASR处理 |
| 训练SoVITS | 2-4小时 | Mac M4 Pro |
| 训练GPT | 2-4小时 | Mac M4 Pro |
| 测试和调优 | 30-60分钟 | 参数调整 |
| **总计** | **6-10小时** | 完整流程 |

*注：如果手动标注文本，需要额外10-20小时*

---

## 💡 训练技巧

### 数据质量优先

- ✅ 选择清晰、无噪音的音频
- ✅ 背景音乐越少越好
- ✅ 情感丰富的片段效果更好
- ✅ 文本标注准确度 > 数量

### 参数调整

**SoVITS训练：**
- Batch Size过大 → 内存不足
- Batch Size过小 → 训练慢
- Mac M4 Pro建议：4

**GPT训练：**
- Epoch太少 → 效果不好
- Epoch太多 → 过拟合
- 建议：15-20

### 监控训练

- 每5个epoch保存一次
- 观察loss曲线（应该下降）
- 定期用推理页面测试效果
- 选择效果最好的checkpoint

### Mac M4 Pro优化

```python
# 在GPT-SoVITS中启用MPS
device = "mps" if torch.backends.mps.is_available() else "cpu"

# 混合精度训练
fp16 = True

# 适当的batch size
batch_size = 4
```

---

## 🐛 常见问题

### Q1: 训练时内存不足

**解决**:
- 减小batch_size（改为2）
- 关闭其他应用
- 重启Mac释放内存

### Q2: 合成的声音不像芙宁娜

**原因**:
- 训练数据不足
- 训练轮数不够
- 参考音频选择不当

**解决**:
- 延长训练时间
- 选择更有代表性的参考音频
- 调整推理参数

### Q3: 训练速度很慢

**原因**:
- Mac CPU/MPS性能限制
- Batch size设置

**解决**:
- 这是正常的，耐心等待
- 可以考虑使用Google Colab（免费GPU）
- 或租用云GPU（AutoDL等）

### Q4: WebUI打不开

**解决**:
```bash
# 检查端口是否被占用
lsof -i :9874

# 手动指定端口
python webui.py --port 9875
```

---

## 📊 效果评估

训练完成后，测试以下内容：

### 基础测试
```
哼哼～你好呐！
本神今天心情很好！
来点马卡龙就更完美了呢！
```

### 情感测试
```
这...这是什么问题！（生气）
谢谢你的关心呐～（温柔）
Bravo！真是精彩的表演！（兴奋）
```

### 长句测试
```
作为统治枫丹数百年的水神，本神见证了无数的审判和正义的伸张。
```

### 评分标准
- 音色相似度：>90%
- 情感表现：自然流畅
- 发音准确度：>95%
- 韵律节奏：符合芙宁娜特点

---

## 🎉 完成后

训练和集成完成后，你将拥有：

✅ 完整的芙宁娜AI对话系统
✅ 真实的芙宁娜语音合成
✅ 文本+语音双模式交互
✅ 完全本地运行，无需联网

启动应用：
```bash
./start.sh
```

访问：http://localhost:7860

享受与芙宁娜的完整语音对话！

---

## 📞 需要帮助？

遇到问题请：
1. 查看 `docs/GPT-SOVITS_GUIDE.md`
2. 检查 `logs/` 目录的日志文件
3. 访问GPT-SoVITS GitHub Issues
4. 查看项目README.md

---

**祝训练成功！让芙宁娜真正开口说话吧！** 🎊

*"哼哼～本神已经准备好了！"* - 芙宁娜

