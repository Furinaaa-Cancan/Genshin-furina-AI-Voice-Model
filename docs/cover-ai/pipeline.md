# 《春日影》芙宁娜翻唱 Pipeline

## 目标

把《春日影》的人声转换为芙宁娜音色，并与伴奏重新混音，形成个人学习用途的试听版。

## 总体流程

```text
合法来源歌曲音频
    ↓
人声/伴奏分离
    ↓
人声预处理
    ↓
芙宁娜 RVC/SVC 模型转换
    ↓
音高和音色修正
    ↓
混音
    ↓
试听版/最终版导出
```

## Phase 1: 源音频准备

需要用户提供自己合法持有的音频文件。

推荐放置路径：

```text
assets/haruhikage_source/haruhikage_full_mix.wav
```

如果已经有人声和伴奏：

```text
assets/haruhikage_source/haruhikage_vocal.wav
assets/haruhikage_source/haruhikage_instrumental.wav
```

质量建议：

- 优先 WAV 或 FLAC。
- 避免低码率 MP3。
- 避免带强混响、现场观众声、压缩噪声的音源。

## Phase 2: 人声/伴奏分离

如果只有完整歌曲，需要做源分离。

输出建议：

```text
work/separated_vocals/haruhikage_vocal.wav
work/separated_vocals/haruhikage_instrumental.wav
```

验收标准：

- 人声文件中伴奏残留尽量少。
- 伴奏文件中主唱残留尽量少。
- 人声文件没有明显水声、金属声或断裂。

## Phase 3: 芙宁娜音色素材准备

当前可用候选素材：

```text
../语言/fyningna.wav
../furina-ai/data/voice_raw/fyningna.wav
../furina-ai/data/voice_processed/fyningna_mono.wav
```

第一版可以先用说话素材训练，但要接受以下限制：

- 歌声高音可能不稳。
- 长音和颤音可能不像真实歌声。
- 快速换气和强情绪段落可能出现电子感。

更好的素材：

- 干净、低噪、无背景音乐的人声。
- 尽量覆盖不同音高和语气。
- 若能合法获得唱歌素材，优先加入单独数据集。

## Phase 4: 模型训练

推荐第一版用 RVC/Applio 类型工具。

模型输出建议：

```text
models/rvc_furina/
models/checkpoints/
```

记录内容：

- 训练工具名称和版本。
- 训练数据来源。
- 训练轮数。
- f0/pitch 方案。
- 最佳 checkpoint。
- 试听问题。

## Phase 5: 人声转换

输入：

```text
work/separated_vocals/haruhikage_vocal.wav
```

输出：

```text
work/pitch_tests/haruhikage_furina_test_01.wav
```

每次转换都要记录：

- 模型版本。
- pitch shift。
- index rate。
- filter radius。
- resample rate。
- protect 参数。
- 主观听感。

## Phase 6: 混音导出

中间文件：

```text
work/mix_sessions/
```

最终输出：

```text
outputs/haruhikage_furina_cover/haruhikage_furina_cover_v1.wav
```

验收标准：

- 人声音量不被伴奏盖住。
- 人声和伴奏节奏对齐。
- 没有明显爆音、破音、削波。
- 输出响度稳定。
- 文件名包含版本号。

