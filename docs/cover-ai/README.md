# Furina Cover AI

芙宁娜《春日影》AI 翻唱实验项目。

这个项目用于在不破坏现有 `furina-ai` 和 `GPT-SoVITS` 工作成果的前提下，单独管理翻唱实验的素材、训练路线、模型输出和混音结果。

## 当前状态

- 已创建独立项目骨架。
- 当前没有《春日影》音频文件。
- 当前没有独立 RVC/SVC 翻唱模型。
- 当前芙宁娜说话素材仍保留在原位置，暂不复制大文件。

## 项目边界

本项目负责：

- 管理《春日影》翻唱实验资料。
- 记录芙宁娜音色数据来源。
- 规划 RVC/Applio 歌声转换训练路线。
- 存放分离后的人声、伴奏、转换结果和最终混音。

本项目不负责：

- 修改现有 `furina-ai` 对话系统。
- 修改现有 `GPT-SoVITS` 训练代码和 checkpoint。
- 下载、分发或内置受版权保护的歌曲音频。
- 将作品包装成官方内容或商用内容。

## 推荐技术路线

第一版建议走 RVC/Applio 风格的歌声转换路线：

1. 准备合法来源的《春日影》音频。
2. 分离人声和伴奏。
3. 准备芙宁娜音色训练素材。
4. 训练或导入芙宁娜 RVC 模型。
5. 将《春日影》人声转换为芙宁娜音色。
6. 调整音高、响度、去齿音、混响和混音。
7. 导出个人学习用途的最终版本。

GPT-SoVITS 现有成果更适合说话/TTS，不建议直接作为翻唱主模型使用。

## 目录说明

```text
furina-cover-ai/
├── README.md
├── TASKS.md
├── assets/
│   ├── furina_voice_dataset/
│   ├── haruhikage_source/
│   └── references/
├── docs/
│   ├── dataset_notes.md
│   ├── legal_notes.md
│   ├── pipeline.md
│   └── workspace_safety.md
├── models/
│   ├── rvc_furina/
│   └── checkpoints/
├── work/
│   ├── separated_vocals/
│   ├── pitch_tests/
│   └── mix_sessions/
└── outputs/
    └── haruhikage_furina_cover/
```

## 下一步

先不要把现有大文件搬进来。下一步应先完成两件事：

1. 确认现有芙宁娜语音素材中哪些适合训练翻唱音色。
2. 准备你自己合法持有的《春日影》音频文件，并放入 `assets/haruhikage_source/`。

推荐文件名：

```text
assets/haruhikage_source/haruhikage_original.wav
assets/haruhikage_source/haruhikage_instrumental.wav
assets/haruhikage_source/haruhikage_vocal.wav
```

如果只有完整歌曲，也可以先放：

```text
assets/haruhikage_source/haruhikage_full_mix.wav
```

