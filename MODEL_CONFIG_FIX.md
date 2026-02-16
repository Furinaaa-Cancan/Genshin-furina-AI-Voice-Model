# 模型配置修复说明

## 问题描述

之前的 Web 应用没有使用正确的训练模型，存在以下问题：

1. **配置文件路径错误**：`tts_config.yaml` 中的模型路径指向不存在的文件
2. **硬编码路径**：`app.py` 中硬编码了模型路径，没有使用配置文件
3. **配置不一致**：配置文件和实际代码使用的路径不一致

## 修复内容

### 1. 更新 TTS 配置文件 (`configs/tts_config.yaml`)

**修改前：**
```yaml
models:
  gpt_model: "models/gpt_sovits/furina/furina-gpt.ckpt"  # ❌ 不存在
  sovits_model: "models/gpt_sovits/furina/furina-sovits.pth"  # ❌ 不存在

reference:
  audio_path: "data/voice_processed/furina_ref.wav"  # ❌ 不存在
  text: "哼哼～你好呐！"  # ❌ 与实际音频不匹配
```

**修改后：**
```yaml
models:
  # 使用实际训练好的芙宁娜模型
  gpt_model: "/Volumes/Seagate/Furinaaa/GPT-SoVITS/GPT_weights_v2Pro/furina-e15.ckpt"  # ✅
  sovits_model: "/Volumes/Seagate/Furinaaa/GPT-SoVITS/SoVITS_weights_v2Pro/furina_e10_s3750.pth"  # ✅

reference:
  audio_path: "data/voice_raw/fyningna.wav"  # ✅
  text: "枫丹的子民们，聆听正义的判决吧！"  # ✅ 匹配实际音频
```

### 2. 修改应用程序 (`src/app.py`)

**主要变更：**

1. **添加配置文件支持**
   - 导入 `yaml` 模块
   - 添加 `load_config()` 函数从 YAML 文件读取配置
   - 支持相对路径自动转换为绝对路径

2. **移除硬编码路径**
   - 删除原有的硬编码模型路径常量
   - 从配置文件动态读取模型路径

3. **改进初始化流程**
   - `initialize_services()` 首先加载配置文件
   - 从配置中提取模型路径和参数
   - 添加详细的日志输出，显示使用的配置

**关键代码变化：**

```python
# 新增：配置加载函数
def load_config():
    """从配置文件加载配置"""
    config_dir = Path(__file__).parent.parent / "configs"
    
    # 加载 TTS 配置
    with open(config_dir / "tts_config.yaml", "r", encoding="utf-8") as f:
        tts_config = yaml.safe_load(f)
    
    # 加载应用配置
    with open(config_dir / "app_config.yaml", "r", encoding="utf-8") as f:
        app_config = yaml.safe_load(f)
    
    return {"tts": tts_config, "app": app_config}

# 修改：从配置文件读取路径
def initialize_services():
    config = load_config()
    
    # 从配置获取路径
    tts_config = config.get("tts", {}).get("tts", {})
    gpt_model_path = tts_config["models"]["gpt_model"]
    sovits_model_path = tts_config["models"]["sovits_model"]
    reference_audio_path = tts_config["reference"]["audio_path"]
    
    # 使用配置的路径初始化服务
    tts = create_tts_service(
        gpt_model_path=gpt_model_path,
        sovits_model_path=sovits_model_path,
        reference_audio=reference_audio_path,
        ...
    )
```

## 使用的模型

现在 Web 应用正确使用以下训练好的模型：

### GPT 模型
- **路径**: `/Volumes/Seagate/Furinaaa/GPT-SoVITS/GPT_weights_v2Pro/furina-e15.ckpt`
- **训练轮数**: 15 epochs
- **说明**: 使用最后一个 checkpoint，通常质量最好

### SoVITS 模型
- **路径**: `/Volumes/Seagate/Furinaaa/GPT-SoVITS/SoVITS_weights_v2Pro/furina_e10_s3750.pth`
- **训练轮数**: 10 epochs, 3750 steps
- **说明**: 使用最后一个 checkpoint

### 参考音频
- **路径**: `/Volumes/Seagate/Furinaaa/furina-ai/data/voice_raw/fyningna.wav`
- **内容**: "枫丹的子民们，聆听正义的判决吧！"
- **大小**: 1.0GB (原始音频)
- **语言**: 中文 (zh)

## 可用的其他模型版本

如果需要切换模型，可以在 `configs/tts_config.yaml` 中修改：

### GPT 模型选项
- `furina-e5.ckpt` - 5 epochs (早期版本)
- `furina-e10.ckpt` - 10 epochs (中期版本)
- `furina-e15.ckpt` - 15 epochs (当前使用) ⭐

### SoVITS 模型选项
- `furina_e5_s1875.pth` - 5 epochs, 1875 steps (早期版本)
- `furina_e10_s3750.pth` - 10 epochs, 3750 steps (当前使用) ⭐

## 验证配置

启动应用后，检查日志输出：

```
=== 初始化芙宁娜AI服务 ===
✓ 配置文件加载成功
使用配置:
  GPT模型: /Volumes/Seagate/Furinaaa/GPT-SoVITS/GPT_weights_v2Pro/furina-e15.ckpt
  SoVITS模型: /Volumes/Seagate/Furinaaa/GPT-SoVITS/SoVITS_weights_v2Pro/furina_e10_s3750.pth
  参考音频: /Volumes/Seagate/Furinaaa/furina-ai/data/voice_raw/fyningna.wav
✓ TTS服务初始化成功（使用mps）
```

## 后续建议

1. **模型评估**：测试不同 epoch 的模型，选择音质最好的版本
2. **参考音频优化**：如果需要，可以准备更短、更清晰的参考音频片段
3. **配置管理**：未来可以添加命令行参数或环境变量来覆盖配置
4. **模型版本控制**：在配置文件中添加模型版本和训练信息的注释

## 修改文件列表

- ✅ `configs/tts_config.yaml` - 更新为正确的模型路径
- ✅ `src/app.py` - 添加配置文件读取，移除硬编码路径
- ✅ `requirements.txt` - 已包含 `pyyaml>=6.0` 依赖

---

**修复时间**: 2025-11-08  
**状态**: ✅ 完成






