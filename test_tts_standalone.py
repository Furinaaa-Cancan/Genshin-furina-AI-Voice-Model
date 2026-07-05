#!/usr/bin/env python3
"""
独立测试GPT-SoVITS语音生成
不依赖后端服务，直接调用模型
"""

import sys
import os
from pathlib import Path
import datetime

print("=" * 60)
print("  芙宁娜语音生成测试")
print("=" * 60)
print()

# 配置路径
BASE_DIR = Path(__file__).parent
GPT_SOVITS_DIR = BASE_DIR.parent / "GPT-SoVITS"

# 检查GPT-SoVITS是否存在
if not GPT_SOVITS_DIR.exists():
    print("❌ 错误: GPT-SoVITS未安装")
    print(f"   预期路径: {GPT_SOVITS_DIR}")
    print()
    print("请先运行安装脚本:")
    print("   bash scripts/setup_gpt_sovits_fresh.sh")
    sys.exit(1)

# 添加GPT-SoVITS到路径
sys.path.insert(0, str(GPT_SOVITS_DIR))
sys.path.insert(0, str(GPT_SOVITS_DIR / "GPT_SoVITS"))

print("✅ GPT-SoVITS路径已添加")
print()

# 检查模型文件
MODEL_DIR = BASE_DIR / "models" / "furina_voice"
GPT_MODEL = MODEL_DIR / "gpt.ckpt"
SOVITS_MODEL = MODEL_DIR / "sovits.pth"
REF_AUDIO = MODEL_DIR / "reference.wav"

print("检查模型文件...")
models_ready = True

if not GPT_MODEL.exists():
    print(f"❌ GPT模型未找到: {GPT_MODEL}")
    models_ready = False
else:
    print(f"✅ GPT模型: {GPT_MODEL.name}")

if not SOVITS_MODEL.exists():
    print(f"❌ SoVITS模型未找到: {SOVITS_MODEL}")
    models_ready = False
else:
    print(f"✅ SoVITS模型: {SOVITS_MODEL.name}")

if not REF_AUDIO.exists():
    print(f"❌ 参考音频未找到: {REF_AUDIO}")
    models_ready = False
else:
    print(f"✅ 参考音频: {REF_AUDIO.name}")

if not models_ready:
    print()
    print("⚠️  模型文件未完成")
    print()
    print("请先完成以下步骤:")
    print("1. 训练GPT-SoVITS模型")
    print("2. 将训练好的模型复制到:")
    print(f"   {MODEL_DIR}/")
    print()
    print("参考: COMPLETE_VOICE_TRAINING.md")
    sys.exit(1)

print()
print("=" * 60)
print("  加载GPT-SoVITS模型")
print("=" * 60)
print()

try:
    # 导入必要的模块
    from inference_webui import change_gpt_weights, change_sovits_weights
    from inference_webui import get_tts_wav
    
    print("✅ 导入GPT-SoVITS模块成功")
    
    # 加载模型
    print("加载GPT模型...")
    change_gpt_weights(str(GPT_MODEL))
    print("✅ GPT模型加载完成")
    
    print("加载SoVITS模型...")
    change_sovits_weights(str(SOVITS_MODEL))
    print("✅ SoVITS模型加载完成")
    
except ImportError as e:
    print(f"❌ 导入失败: {e}")
    print()
    print("可能的原因:")
    print("1. GPT-SoVITS依赖未完全安装")
    print("2. 模块路径不正确")
    print()
    print("解决方案:")
    print(f"   cd {Path(__file__).resolve().parent.parent / 'GPT-SoVITS'}")
    print("   source venv/bin/activate")
    print("   pip install -r requirements.txt")
    sys.exit(1)
except Exception as e:
    print(f"❌ 模型加载失败: {e}")
    sys.exit(1)

print()
print("=" * 60)
print("  开始语音合成测试")
print("=" * 60)
print()

# 测试文本
test_texts = [
    "哼哼～你好呀！",
    "本神今天心情很好！",
    "来点马卡龙就更完美了呢！",
    "旅行者，你来啦！",
]

# 参考文本（根据你的参考音频调整）
ref_text = "哼哼～你好呐！"
ref_language = "中文"

# 输出目录
output_dir = BASE_DIR / "test_audio_output"
output_dir.mkdir(exist_ok=True)

print(f"参考音频: {REF_AUDIO.name}")
print(f"参考文本: {ref_text}")
print(f"输出目录: {output_dir}")
print()

# 逐个合成测试
for i, text in enumerate(test_texts, 1):
    print(f"[{i}/{len(test_texts)}] 合成: {text}")
    
    try:
        # 生成时间戳
        timestamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
        output_file = output_dir / f"test_{i}_{timestamp}.wav"
        
        # 调用TTS
        # 参数: 参考音频路径, 参考文本, 参考语言, 目标文本, 目标语言, top_k, top_p, temperature
        synthesis_result = get_tts_wav(
            str(REF_AUDIO),
            ref_text,
            ref_language,
            text,
            "中文",
            top_k=10,
            top_p=0.9,
            temperature=0.8
        )
        
        # 保存音频
        if synthesis_result:
            # GPT-SoVITS返回的是音频数据
            with open(output_file, 'wb') as f:
                f.write(synthesis_result)
            
            print(f"   ✅ 已保存: {output_file.name}")
        else:
            print(f"   ❌ 合成失败")
            
    except Exception as e:
        print(f"   ❌ 错误: {e}")
    
    print()

print("=" * 60)
print("  测试完成！")
print("=" * 60)
print()
print(f"生成的音频文件位于: {output_dir}")
print()
print("播放测试音频:")
for wav_file in output_dir.glob("test_*.wav"):
    print(f"  afplay {wav_file}")
print()
