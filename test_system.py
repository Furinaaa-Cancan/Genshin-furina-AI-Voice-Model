#!/usr/bin/env python3
"""
芙宁娜AI系统测试脚本
测试所有组件是否正常工作
"""

import sys
import os

# 添加src目录到路径
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'src'))

import asyncio
import logging
from datetime import datetime

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def print_section(title):
    """打印分节标题"""
    print("\n" + "=" * 60)
    print(f"  {title}")
    print("=" * 60 + "\n")


def test_imports():
    """测试模块导入"""
    print_section("测试1: 模块导入")
    
    try:
        from character import FURINA_SYSTEM_PROMPT, GENERATION_CONFIG
        print("✓ character 模块导入成功")
        
        from llm_service import FurinaLLM
        print("✓ llm_service 模块导入成功")
        
        from tts_service import create_tts_service
        print("✓ tts_service 模块导入成功")
        
        from asr_service import create_asr_service
        print("✓ asr_service 模块导入成功")
        
        return True
    except Exception as e:
        print(f"✗ 模块导入失败: {e}")
        return False


def test_ollama_connection():
    """测试Ollama连接"""
    print_section("测试2: Ollama连接")
    
    try:
        import ollama
        
        # 测试连接
        response = ollama.list()
        print("✓ Ollama连接成功")
        
        # 检查模型
        models = [model['name'] for model in response.get('models', [])]
        if 'qwen2.5:3b' in models:
            print("✓ Qwen2.5-3B模型已安装")
            return True
        else:
            print("✗ Qwen2.5-3B模型未安装")
            print("  请运行: ollama pull qwen2.5:3b")
            return False
            
    except Exception as e:
        print(f"✗ Ollama连接失败: {e}")
        print("  请确保Ollama服务正在运行")
        return False


async def test_llm_service():
    """测试LLM服务"""
    print_section("测试3: LLM服务")
    
    try:
        from llm_service import FurinaLLM
        
        llm = FurinaLLM()
        print("✓ LLM服务初始化成功")
        
        # 测试对话
        test_input = "你好，芙宁娜！"
        print(f"\n测试输入: {test_input}")
        
        start_time = datetime.now()
        response = await llm.chat(test_input)
        elapsed = (datetime.now() - start_time).total_seconds()
        
        print(f"芙宁娜回复: {response}")
        print(f"✓ 响应时间: {elapsed:.2f}秒")
        
        # 测试历史
        history = llm.get_history()
        print(f"✓ 对话历史: {len(history)} 条消息")
        
        return True
        
    except Exception as e:
        print(f"✗ LLM服务测试失败: {e}")
        return False


async def test_tts_service():
    """测试TTS服务"""
    print_section("测试4: TTS服务")
    
    try:
        from tts_service import create_tts_service
        
        tts = create_tts_service(use_mock=True)
        print("✓ TTS服务初始化成功（模拟模式）")
        
        # 测试合成
        test_text = "哼哼～你好呐！"
        print(f"\n测试文本: {test_text}")
        
        result = await tts.synthesize(test_text)
        print("✓ 语音合成测试完成")
        
        stats = tts.get_stats()
        print(f"✓ TTS状态: {stats}")
        
        return True
        
    except Exception as e:
        print(f"✗ TTS服务测试失败: {e}")
        return False


async def test_asr_service():
    """测试ASR服务"""
    print_section("测试5: ASR服务")
    
    try:
        from asr_service import create_asr_service
        
        asr = create_asr_service(use_mock=True)
        print("✓ ASR服务初始化成功（模拟模式）")
        
        # 测试识别
        test_audio = "test_audio.wav"
        print(f"\n测试音频: {test_audio}")
        
        result = await asr.transcribe(test_audio)
        print(f"识别结果: {result}")
        print("✓ 语音识别测试完成")
        
        stats = asr.get_stats()
        print(f"✓ ASR状态: {stats}")
        
        return True
        
    except Exception as e:
        print(f"✗ ASR服务测试失败: {e}")
        return False


def test_configuration():
    """测试配置文件"""
    print_section("测试6: 配置文件")
    
    import yaml
    from pathlib import Path
    
    base_dir = Path(__file__).parent
    config_files = [
        "configs/character.yaml",
        "configs/llm_config.yaml",
        "configs/tts_config.yaml",
        "configs/asr_config.yaml",
        "configs/app_config.yaml",
    ]
    
    all_ok = True
    for config_file in config_files:
        config_path = base_dir / config_file
        if config_path.exists():
            try:
                with open(config_path, 'r', encoding='utf-8') as f:
                    yaml.safe_load(f)
                print(f"✓ {config_file}")
            except Exception as e:
                print(f"✗ {config_file}: {e}")
                all_ok = False
        else:
            print(f"✗ {config_file}: 文件不存在")
            all_ok = False
    
    return all_ok


def test_directories():
    """测试目录结构"""
    print_section("测试7: 目录结构")
    
    from pathlib import Path
    
    base_dir = Path(__file__).parent
    required_dirs = [
        "src",
        "configs",
        "scripts",
        "data/voice_raw",
        "data/voice_processed",
        "data/voice_sliced",
        "data/text",
        "models/llm",
        "models/gpt_sovits/pretrained",
        "models/gpt_sovits/furina",
        "models/asr",
        "logs",
    ]
    
    all_ok = True
    for dir_path in required_dirs:
        full_path = base_dir / dir_path
        if full_path.exists():
            print(f"✓ {dir_path}")
        else:
            print(f"✗ {dir_path}: 目录不存在")
            all_ok = False
    
    return all_ok


def test_mps_availability():
    """测试MPS加速可用性"""
    print_section("测试8: MPS加速")
    
    try:
        import torch
        
        if torch.backends.mps.is_available():
            print("✓ MPS加速可用")
            print(f"  PyTorch版本: {torch.__version__}")
            return True
        else:
            print("✗ MPS加速不可用")
            print("  这不影响基本功能，但会降低性能")
            return True  # 不算失败
            
    except Exception as e:
        print(f"⚠ 无法检测MPS: {e}")
        return True  # 不算失败


async def run_all_tests():
    """运行所有测试"""
    print("\n" + "=" * 60)
    print("  🌊 芙宁娜AI系统测试")
    print("=" * 60)
    
    results = {}
    
    # 运行所有测试
    results['imports'] = test_imports()
    results['ollama'] = test_ollama_connection()
    results['llm'] = await test_llm_service()
    results['tts'] = await test_tts_service()
    results['asr'] = await test_asr_service()
    results['config'] = test_configuration()
    results['dirs'] = test_directories()
    results['mps'] = test_mps_availability()
    
    # 打印总结
    print_section("测试总结")
    
    passed = sum(1 for v in results.values() if v)
    total = len(results)
    
    for test_name, result in results.items():
        status = "✓ 通过" if result else "✗ 失败"
        print(f"{test_name:15s}: {status}")
    
    print(f"\n总计: {passed}/{total} 项测试通过")
    
    if passed == total:
        print("\n🎉 所有测试通过！系统运行正常。")
        print("\n启动应用: ./start.sh 或 python src/app.py")
        return 0
    else:
        print(f"\n⚠️  有 {total - passed} 项测试失败，请检查上述错误信息。")
        return 1


def main():
    """主函数"""
    try:
        exit_code = asyncio.run(run_all_tests())
        sys.exit(exit_code)
    except KeyboardInterrupt:
        print("\n\n测试被用户中断")
        sys.exit(1)
    except Exception as e:
        print(f"\n\n测试过程中发生错误: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)


if __name__ == "__main__":
    main()

