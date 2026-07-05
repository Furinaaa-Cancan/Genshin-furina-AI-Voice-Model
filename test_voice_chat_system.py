#!/usr/bin/env python3
"""
芙宁娜语音对话系统测试脚本
测试完整的语音对话流程
"""

import asyncio
import sys
import os
from pathlib import Path

# 添加src目录到路径
sys.path.insert(0, str(Path(__file__).parent / "src"))

from llm_service import FurinaLLM
from whisper_asr import create_whisper_service
from asr_service import create_asr_service
from voice_chat_service import VoiceChatService


async def test_llm():
    """测试LLM服务"""
    print("\n=== 测试 LLM 服务 ===")
    try:
        llm = FurinaLLM(model="qwen2.5:14b")
        response = await llm.chat("你好，芙宁娜！")
        print(f"✓ LLM测试成功")
        print(f"  芙宁娜: {response}")
        return llm
    except Exception as e:
        print(f"✗ LLM测试失败: {e}")
        return None


async def test_asr(use_whisper=True):
    """测试ASR服务"""
    print("\n=== 测试 ASR 服务 ===")
    try:
        if use_whisper:
            print("使用Whisper ASR...")
            asr = create_whisper_service(
                use_faster_whisper=True,
                model_size="base"
            )
        else:
            print("使用模拟ASR...")
            asr = create_asr_service(use_mock=True)
        
        print(f"✓ ASR初始化成功")
        print(f"  引擎: {asr.get_stats().get('engine', 'mock')}")
        return asr
    except Exception as e:
        print(f"✗ ASR测试失败: {e}")
        print("提示: 请运行 pip install faster-whisper 或 pip install openai-whisper")
        return None


async def test_tts_api():
    """测试TTS API"""
    print("\n=== 测试 TTS API ===")
    try:
        import requests
        
        # 检查健康状态
        response = requests.get("http://localhost:5001/api/health", timeout=3)
        if response.status_code == 200:
            data = response.json()
            print(f"✓ TTS API可用")
            print(f"  模型: {data.get('model_info', {}).get('name', 'Unknown')}")
            return True
        else:
            print(f"✗ TTS API响应异常: {response.status_code}")
            return False
    except Exception as e:
        print(f"✗ TTS API不可用: {e}")
        print("提示: 请先启动GPT-SoVITS服务器")
        print(f"  cd {Path(__file__).resolve().parent.parent / 'GPT-SoVITS'}")
        print("  conda activate gpt-sovits")
        print("  python furina_voice_api.py")
        return False


async def test_voice_chat_service(llm, asr):
    """测试完整的语音对话服务"""
    print("\n=== 测试语音对话服务 ===")
    
    if not llm or not asr:
        print("✗ 无法测试：LLM或ASR未初始化")
        return False
    
    try:
        voice_chat = VoiceChatService(
            llm_service=llm,
            asr_service=asr,
            tts_api_url="http://localhost:5001"
        )
        
        print(f"✓ 语音对话服务初始化成功")
        stats = voice_chat.get_stats()
        print(f"  TTS可用: {stats['tts_available']}")
        print(f"  ASR模式: {stats['asr_mode']}")
        print(f"  LLM模型: {stats['llm_model']}")
        
        return voice_chat
    except Exception as e:
        print(f"✗ 语音对话服务初始化失败: {e}")
        return None


async def test_text_to_speech(voice_chat):
    """测试TTS功能"""
    print("\n=== 测试文本转语音 ===")
    
    if not voice_chat:
        print("✗ 语音对话服务未初始化")
        return
    
    try:
        test_text = "哼哼～你好呐！能见到本神，是不是感到很荣幸？"
        print(f"合成文本: {test_text}")
        
        audio_base64 = await voice_chat.text_to_speech(test_text)
        
        if audio_base64:
            print(f"✓ TTS合成成功")
            print(f"  音频数据长度: {len(audio_base64)} bytes")
        else:
            print(f"✗ TTS合成失败")
    except Exception as e:
        print(f"✗ TTS测试失败: {e}")


async def main():
    """主测试函数"""
    print("=" * 60)
    print("🌊 芙宁娜语音对话系统 - 系统测试")
    print("=" * 60)
    
    # 1. 测试LLM
    llm = await test_llm()
    
    # 2. 测试ASR（先尝试Whisper，失败则使用模拟）
    asr = await test_asr(use_whisper=True)
    if not asr:
        asr = await test_asr(use_whisper=False)
    
    # 3. 测试TTS API
    tts_available = await test_tts_api()
    
    # 4. 测试语音对话服务
    voice_chat = await test_voice_chat_service(llm, asr)
    
    # 5. 测试TTS功能
    if tts_available and voice_chat:
        await test_text_to_speech(voice_chat)
    
    # 总结
    print("\n" + "=" * 60)
    print("测试总结")
    print("=" * 60)
    print(f"LLM服务:      {'✓ 正常' if llm else '✗ 失败'}")
    print(f"ASR服务:      {'✓ 正常' if asr else '✗ 失败'}")
    print(f"TTS API:      {'✓ 正常' if tts_available else '✗ 失败'}")
    print(f"语音对话服务: {'✓ 正常' if voice_chat else '✗ 失败'}")
    
    if llm and asr and tts_available and voice_chat:
        print("\n🎉 系统测试通过！可以开始使用语音对话功能。")
    else:
        print("\n⚠️ 部分服务未就绪，请检查上述失败项。")
    
    print("=" * 60)


if __name__ == "__main__":
    asyncio.run(main())
