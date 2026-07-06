# Dataset Notes

## 当前已知素材

工作区中已有这些芙宁娜相关语音文件：

```text
../语言/fyningna.wav
../furina-ai/data/voice_raw/fyningna.wav
../furina-ai/data/voice_processed/fyningna_mono.wav
```

其中：

- `../语言/fyningna.wav` 约 1.0 GB，疑似原始长音频。
- `../furina-ai/data/voice_raw/fyningna.wav` 约 1.0 GB，可能是同一份原始音频的项目内副本。
- `../furina-ai/data/voice_processed/fyningna_mono.wav` 约 523 MB，可能是处理后的单声道版本。

这些素材暂不复制进本项目，避免制造新的大文件重复。

## 第一版训练建议

第一版可以从现有说话素材开始，用于验证流程：

1. 从长音频中切出低噪、无重叠、无背景音乐的短片段。
2. 每段控制在 3 到 15 秒。
3. 删除爆音、噪声、长静音、多人声片段。
4. 保留不同音高、不同情绪、不同语速的片段。
5. 将可用片段放入：

```text
assets/furina_voice_dataset/
```

## 翻唱数据风险

只用说话素材训练翻唱模型，可能出现：

- 高音发虚。
- 长音颤抖。
- 歌唱咬字不自然。
- 强伴奏分离后的人声转换有金属感。

解决方向：

- 增加更干净的角色语音。
- 增加合法来源的歌唱素材。
- 多测试 pitch 参数。
- 做多版模型对比。

## 数据记录格式

建议后续建立 `assets/furina_voice_dataset/manifest.csv`：

```csv
file,duration_seconds,source,notes,usable_for_training
sample_001.wav,8.2,source_fyningna,clean speech,true
sample_002.wav,5.7,source_fyningna,noise at end,false
```

