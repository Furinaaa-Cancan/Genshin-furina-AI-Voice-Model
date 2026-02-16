# 🚀 快速入门指南

## 5分钟启动芙宁娜AI

### 前置条件检查

确保你已经安装：
- ✅ Python 3.11+
- ✅ Homebrew (Mac)
- ✅ 至少20GB可用磁盘空间

### 步骤1：一键启动

```bash
# 进入项目目录
cd /Volumes/Seagate/Furinaaa/furina-ai

# 运行启动脚本（自动安装所有依赖）
./start.sh
```

启动脚本会自动：
1. 检查Python版本
2. 创建虚拟环境
3. 安装依赖包
4. 安装Ollama
5. 下载Qwen2.5-3B模型（约1.9GB）
6. 启动应用

### 步骤2：访问应用

打开浏览器访问：
```
http://localhost:7860
```

### 步骤3：开始对话

在"文本对话"标签页输入：
```
你好，芙宁娜！
```

芙宁娜会用她的风格回复你！

## 🎯 下一步

### 启用语音功能

语音功能需要训练GPT-SoVITS模型：

#### 1. 准备语音数据

```bash
# 查看数据收集指南
python scripts/download_voice_data.py --guide
```

推荐来源：
- **B站**: cv24180458（原神5.4全角色语音包）
- 下载后放到 `data/voice_raw/` 目录

#### 2. 训练GPT-SoVITS

```bash
# 克隆GPT-SoVITS
git clone https://github.com/RVC-Boss/GPT-SoVITS.git
cd GPT-SoVITS

# 安装依赖
pip install -r requirements.txt

# 启动WebUI
python webui.py
```

详细步骤见：[GPT-SoVITS集成指南](GPT-SOVITS_GUIDE.md)

#### 3. 集成到芙宁娜AI

训练完成后：
```bash
# 复制模型文件
cp GPT-SoVITS/logs/furina/*.ckpt models/gpt_sovits/furina/
cp GPT-SoVITS/logs/furina/*.pth models/gpt_sovits/furina/

# 更新配置
# 编辑 configs/tts_config.yaml
```

重启应用即可使用语音功能！

### 微调LLM（可选）

提升角色一致性：

```bash
# 准备训练数据
python scripts/prepare_training_data.py

# 安装LLaMA-Factory
git clone https://github.com/hiyouga/LLaMA-Factory.git
cd LLaMA-Factory
pip install -e .[torch,metrics]

# 开始微调
llamafactory-cli train ../configs/llama_factory_config.json
```

## 🛠️ 常用命令

### 启动应用
```bash
./start.sh
# 或
python src/app.py
```

### 测试系统
```bash
python test_system.py
```

### 查看日志
```bash
tail -f logs/app.log
```

### 清除对话历史
在应用界面点击"清除历史"按钮

## ❓ 常见问题

### Q: 启动失败怎么办？

**A**: 运行测试脚本诊断问题：
```bash
python test_system.py
```

### Q: 响应速度慢？

**A**: 
1. 检查CPU使用率
2. 降低 `num_ctx` 参数
3. 使用更小的模型

### Q: 模型下载失败？

**A**:
```bash
# 检查Ollama服务
brew services list | grep ollama

# 重新下载
ollama pull qwen2.5:3b
```

### Q: 想更换其他模型？

**A**: 编辑 `configs/llm_config.yaml`:
```yaml
llm:
  model:
    name: "qwen2.5:1.5b"  # 更小更快
    # 或 "qwen2.5:7b"      # 更大更好
```

## 📚 更多资源

- [完整文档](../README.md)
- [GPT-SoVITS指南](GPT-SOVITS_GUIDE.md)
- [配置说明](../configs/)
- [问题反馈](https://github.com/your-repo/issues)

## 🎉 享受与芙宁娜的对话吧！

有问题随时查看文档或提issue！

