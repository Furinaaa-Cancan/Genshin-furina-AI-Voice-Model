"""
芙宁娜语音数据下载指南和工具脚本
"""

import os
from pathlib import Path

VOICE_DATA_GUIDE = """
=============================================================
         芙宁娜语音数据收集指南
=============================================================

一、语音数据来源

1. B站资源（推荐）
   - 链接: https://www.bilibili.com/read/cv24180458
   - 内容: 原神5.4全角色语音包
   - 包含: 中日英韩四种语言 + 文本标注
   - 芙宁娜语音: 约20-30分钟（中文）
   
2. Fish Audio
   - 链接: https://fish.audio/m/6eaa4952a38646cd8bdaa57fdef86d91/
   - 可作为参考对比

3. 游戏内录制
   - 使用OBS等录屏软件
   - 录制芙宁娜的对话场景
   - 需要后期音频提取

二、数据质量要求

✓ 采样率: 44.1kHz 或 48kHz
✓ 格式: WAV 或 FLAC（无损）
✓ 时长: 单条 2-15秒
✓ 总量: 至少 20分钟，推荐 30-60分钟
✓ 要求: 
  - 清晰无噪音
  - 无背景音乐（或很少）
  - 单人发音
  - 情感丰富

三、数据处理流程

1. 下载原始语音包
   └─> data/voice_raw/

2. 使用UVR5去除背景音
   └─> data/voice_processed/

3. 切分成合适长度片段
   └─> data/voice_sliced/

4. 整理文本标注
   └─> data/text/voice_labels.json

四、使用本脚本

1. 手动下载：
   访问B站链接，下载芙宁娜语音包
   解压到 data/voice_raw/

2. 自动化（如果有API）：
   运行: python scripts/download_voice_data.py --auto

五、下一步

数据准备好后，运行训练脚本：
python scripts/train_gpt_sovits.py

=============================================================
"""


def print_guide():
    """打印下载指南"""
    print(VOICE_DATA_GUIDE)


def check_data_directories():
    """检查数据目录是否存在"""
    base_dir = Path(__file__).parent.parent
    data_dirs = [
        base_dir / "data" / "voice_raw",
        base_dir / "data" / "voice_processed",
        base_dir / "data" / "voice_sliced",
        base_dir / "data" / "text",
    ]
    
    print("\n检查数据目录...")
    for dir_path in data_dirs:
        if dir_path.exists():
            files = list(dir_path.glob("*"))
            print(f"✓ {dir_path.relative_to(base_dir)}: {len(files)} 个文件")
        else:
            print(f"✗ {dir_path.relative_to(base_dir)}: 不存在")
    print()


def create_sample_labels():
    """创建示例标注文件"""
    import json
    
    base_dir = Path(__file__).parent.parent
    labels_file = base_dir / "data" / "text" / "voice_labels_template.json"
    
    sample_labels = {
        "metadata": {
            "character": "芙宁娜 (Furina)",
            "game": "原神 (Genshin Impact)",
            "language": "zh-CN",
            "total_duration_seconds": 0,
            "total_clips": 0
        },
        "clips": [
            {
                "id": "furina_001",
                "audio_file": "furina_001.wav",
                "text": "哼哼～你好呐！",
                "duration": 2.5,
                "emotion": "cheerful",
                "notes": "招呼语，语气欢快"
            },
            {
                "id": "furina_002",
                "audio_file": "furina_002.wav",
                "text": "本神今天心情很好！",
                "duration": 3.2,
                "emotion": "confident",
                "notes": "自称本神，展现神明的自信"
            },
            {
                "id": "furina_003",
                "audio_file": "furina_003.wav",
                "text": "真是的...你这个人啊...",
                "duration": 3.8,
                "emotion": "slightly annoyed",
                "notes": "略带无奈的语气"
            }
        ]
    }
    
    labels_file.parent.mkdir(parents=True, exist_ok=True)
    with open(labels_file, 'w', encoding='utf-8') as f:
        json.dump(sample_labels, f, ensure_ascii=False, indent=2)
    
    print(f"✓ 创建示例标注文件: {labels_file}")


def main():
    """主函数"""
    import argparse
    
    parser = argparse.ArgumentParser(description="芙宁娜语音数据下载工具")
    parser.add_argument("--guide", action="store_true", help="显示下载指南")
    parser.add_argument("--check", action="store_true", help="检查数据目录")
    parser.add_argument("--create-template", action="store_true", help="创建标注模板")
    
    args = parser.parse_args()
    
    if args.guide or not any(vars(args).values()):
        print_guide()
    
    if args.check:
        check_data_directories()
    
    if args.create_template:
        create_sample_labels()


if __name__ == "__main__":
    main()

