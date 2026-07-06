# Furinaaa Workspace Overview

这个工作区现在按两条主线理解：

1. `furina-ai/` + `GPT-SoVITS/`：现有芙宁娜语音对话和 TTS 训练成果。
2. `furina-cover-ai/`：新建的《春日影》芙宁娜 AI 翻唱实验项目。

## 当前目录角色

```text
Furinaaa/
├── GPT-SoVITS/          # GPT-SoVITS 上游项目 + 芙宁娜 TTS 训练产物
├── furina-ai/           # 芙宁娜 AI 对话、TTS、ASR、网页前端
├── furina-cover-ai/     # 新建：芙宁娜《春日影》翻唱实验
├── .ollama/             # 本地 Ollama 模型缓存
├── 语言/                # 原始语音素材
└── 网页图片/            # 网页截图素材
```

## 已确认存在的 TTS 关键文件

```text
GPT-SoVITS/GPT_SoVITS/pretrained_models/s1bert25hz-2kh-longer-epoch=68e-step=50232.ckpt
GPT-SoVITS/logs/furina-voice/logs_s2_v2Pro/G_950.pth
GPT-SoVITS/output/slicer_opt/fyningna.wav_0000078400_0000283840.wav
```

旧文档里常见的这两个文件当前未确认存在：

```text
GPT-SoVITS/GPT_weights_v2Pro/furina-e15.ckpt
GPT-SoVITS/SoVITS_weights_v2Pro/furina_e10_s3750.pth
```

因此当前运行配置已优先指向已确认存在的文件。

## 推荐启动入口

```bash
cd /Volumes/Seagate/GitHub项目/Furinaaa/furina-ai
./quick_start.sh
```

也可以分开启动：

```bash
cd /Volumes/Seagate/GitHub项目/Furinaaa/furina-ai
./start_backend.sh
./start_all.sh
```

GPT-SoVITS API：

```bash
cd /Volumes/Seagate/GitHub项目/Furinaaa/furina-ai
./start_gpt_sovits_api.sh
```

## 翻唱项目下一步

`furina-cover-ai/` 已经准备好目录和文档，但还没有歌曲音频或翻唱模型。

后续应先把你自己合法持有的《春日影》音频放入：

```text
furina-cover-ai/assets/haruhikage_source/
```

然后再做人声/伴奏分离、RVC/Applio 训练和混音。

## 不建议现在执行

以下脚本包含清理、重建或删除逻辑，执行前要单独审查：

```text
furina-ai/scripts/clean_and_rebuild.sh
```

## 已知整理点

- 工作区仍有大量历史 `._*` macOS 元数据文件，旧项目中还没有全局清理。
- `GPT-SoVITS/` 内有既有修改和大量训练 checkpoint，暂不移动或删除。
- `furina-ai/venv/` 很大，但可运行性优先，暂不删除。

