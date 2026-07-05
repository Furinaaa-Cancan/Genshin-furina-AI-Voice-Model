#!/usr/bin/env python3
"""
单独测试 TTS 服务
"""

import sys
import os
from pathlib import Path

# 添加项目根目录到 PYTHONPATH
project_root = Path(__file__).parent
sys.path.insert(0, str(project_root / "src"))

# 添加 GPT-SoVITS 到 PYTHONPATH
gpt_sovits_root = project_root.parent / "GPT-SoVITS"
sys.path.insert(0, str(gpt_sovits_root))

# 设置BERT和HuBERT模型的绝对路径环境变量（修复路径问题）
os.environ["bert_path"] = str(gpt_sovits_root / "GPT_SoVITS/pretrained_models/chinese-roberta-wwm-ext-large")
os.environ["cnhubert_base_path"] = str(gpt_sovits_root / "GPT_SoVITS/pretrained_models/chinese-hubert-base")

# 设置GPT和SoVITS模型路径环境变量（覆盖weight.json配置）
os.environ["gpt_path"] = str(gpt_sovits_root / "GPT_SoVITS/pretrained_models/s1bert25hz-2kh-longer-epoch=68e-step=50232.ckpt")
os.environ["sovits_path"] = str(gpt_sovits_root / "logs/furina-voice/logs_s2_v2Pro/G_950.pth")

print("=== 测试芙宁娜 TTS 服务 ===\n")

# 导入服务
try:
    from tts_service import create_tts_service
    print("✅ tts_service 模块导入成功")
except ImportError as e:
    print(f"❌ 无法导入 tts_service: {e}")
    sys.exit(1)

# 模型路径
GPT_MODEL = str(gpt_sovits_root / "GPT_SoVITS/pretrained_models/s1bert25hz-2kh-longer-epoch=68e-step=50232.ckpt")
SOVITS_MODEL = str(gpt_sovits_root / "logs/furina-voice/logs_s2_v2Pro/G_950.pth")
REFERENCE_AUDIO = str(gpt_sovits_root / "output/slicer_opt/fyningna.wav_0000078400_0000283840.wav")
REFERENCE_TEXT = "芙宁娜"  # 匹配参考音频的文本

print("\n检查文件是否存在:")
print(f"  GPT模型: {'✅' if Path(GPT_MODEL).exists() else '❌'} {GPT_MODEL}")
print(f"  SoVITS模型: {'✅' if Path(SOVITS_MODEL).exists() else '❌'} {SOVITS_MODEL}")
print(f"  参考音频: {'✅' if Path(REFERENCE_AUDIO).exists() else '❌'} {REFERENCE_AUDIO}")

# 检查依赖
print("\n检查依赖模块:")
try:
    import torch
    print(f"  ✅ torch {torch.__version__}")
    print(f"     MPS可用: {torch.backends.mps.is_available()}")
except ImportError:
    print("  ❌ torch 未安装")

try:
    import numpy
    print(f"  ✅ numpy {numpy.__version__}")
except ImportError:
    print("  ❌ numpy 未安装")

try:
    import scipy
    print(f"  ✅ scipy {scipy.__version__}")
except ImportError:
    print("  ❌ scipy 未安装")

# 检查 GPT-SoVITS 模块
print("\n检查 GPT-SoVITS 模块:")
try:
    from GPT_SoVITS.inference_webui import get_tts_wav, change_sovits_weights, change_gpt_weights
    print("  ✅ GPT-SoVITS.inference_webui 导入成功")
    print("     - get_tts_wav: ✅")
    print("     - change_sovits_weights: ✅")
    print("     - change_gpt_weights: ✅")
except ImportError as e:
    print(f"  ❌ GPT-SoVITS.inference_webui 导入失败: {e}")
    sys.exit(1)

# 初始化 TTS 服务
print("\n初始化 TTS 服务...")
try:
    tts = create_tts_service(
        use_mock=False,
        gpt_model_path=GPT_MODEL,
        sovits_model_path=SOVITS_MODEL,
        reference_audio=REFERENCE_AUDIO,
        reference_text=REFERENCE_TEXT,
        reference_language="zh",  # zh=中英混合, all_zh=中文, en=英文, auto=多语种
        device="mps"
    )
    print("✅ TTS 服务初始化成功")
    
    # 显示统计信息
    stats = tts.get_stats()
    print("\nTTS 统计信息:")
    for key, value in stats.items():
        print(f"  {key}: {value}")
    
except Exception as e:
    print(f"❌ TTS 服务初始化失败: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)

# 测试语音合成
print("\n测试语音合成...")
import asyncio

async def test_synthesize():
    test_text = "你好，我是芙宁娜！"
    print(f"  合成文本: {test_text}")
    
    try:
        audio_file = await tts.synthesize(test_text, output_dir="test_audio_output")
        
        if audio_file and audio_file.exists():
            file_size = audio_file.stat().st_size
            print(f"  ✅ 语音合成成功！")
            print(f"     文件路径: {audio_file}")
            print(f"     文件大小: {file_size / 1024:.2f} KB")
            
            # 清理测试文件
            # audio_file.unlink()
            print(f"     (测试文件已保留，可手动播放验证)")
        else:
            print(f"  ❌ 语音合成失败 - 没有生成文件")
    
    except Exception as e:
        print(f"  ❌ 语音合成失败: {e}")
        import traceback
        traceback.print_exc()

try:
    asyncio.run(test_synthesize())
except Exception as e:
    print(f"❌ 测试执行失败: {e}")
    import traceback
    traceback.print_exc()

print("\n=== 测试完成 ===")





