#!/usr/bin/env python3
"""
芙宁娜语音对话演示脚本
展示如何使用API进行语音对话
"""

import requests
import base64
import json
from pathlib import Path
import os

# 禁用代理
os.environ['NO_PROXY'] = '*'
os.environ['no_proxy'] = '*'
for proxy_var in ['HTTP_PROXY', 'HTTPS_PROXY', 'http_proxy', 'https_proxy']:
    if proxy_var in os.environ:
        del os.environ[proxy_var]

API_BASE = "http://127.0.0.1:8000"

def text_chat(message: str):
    """文本对话"""
    print(f"\n你: {message}")
    
    response = requests.post(
        f"{API_BASE}/api/chat",
        json={"message": message},
        timeout=30
    )
    
    if response.status_code == 200:
        data = response.json()
        print(f"芙宁娜: {data['response']}")
        
        # 如果有音频，保存
        if data.get('audio_base64'):
            audio_data = base64.b64decode(data['audio_base64'])
            output_file = Path("furina_response.mp3")
            with open(output_file, 'wb') as f:
                f.write(audio_data)
            print(f"💾 语音已保存到: {output_file}")
            print(f"   可以使用播放器播放")
        
        return data
    else:
        print(f"错误: {response.status_code}")
        return None


def voice_chat(audio_file: str):
    """语音对话（完整流程）"""
    print(f"\n🎤 处理语音文件: {audio_file}")
    
    with open(audio_file, 'rb') as f:
        files = {'audio': f}
        response = requests.post(
            f"{API_BASE}/api/voice_chat",
            files=files,
            timeout=60
        )
    
    if response.status_code == 200:
        data = response.json()
        
        if data.get('error'):
            print(f"⚠️ 错误: {data['error']}")
        
        print(f"识别文本: {data.get('recognized_text', 'N/A')}")
        print(f"芙宁娜: {data.get('response_text', 'N/A')}")
        
        # 保存回复音频
        if data.get('response_audio_base64'):
            audio_data = base64.b64decode(data['response_audio_base64'])
            output_file = Path("furina_voice_response.wav")
            with open(output_file, 'wb') as f:
                f.write(audio_data)
            print(f"💾 回复语音已保存到: {output_file}")
        
        return data
    else:
        print(f"错误: {response.status_code}")
        return None


def main():
    print("=" * 60)
    print("🌊 芙宁娜语音对话演示")
    print("=" * 60)
    
    # 测试1: 文本对话
    print("\n【测试1：文本对话】")
    text_chat("你好，芙宁娜！")
    
    print("\n【测试2：继续对话】")
    text_chat("能给我讲讲枫丹吗？")
    
    # 测试2: 语音对话（如果有音频文件）
    test_audio = "test_voice.wav"
    if Path(test_audio).exists():
        print("\n【测试3：语音对话】")
        voice_chat(test_audio)
    else:
        print(f"\n【测试3：跳过】")
        print(f"  如果有音频文件，请命名为 {test_audio}")
        print(f"  然后运行此脚本来测试完整的语音对话流程")
    
    print("\n" + "=" * 60)
    print("✅ 演示完成！")
    print("=" * 60)
    print("\nAPI端点:")
    print("  - 文本对话: POST http://127.0.0.1:8000/api/chat")
    print("  - 语音对话: POST http://127.0.0.1:8000/api/voice_chat")
    print("  - API文档: http://127.0.0.1:8000/docs")
    print("\n现在你可以:")
    print("  1. 录制你的声音（WAV格式）")
    print("  2. 通过API发送音频")
    print("  3. 听芙宁娜用她的声音回复你！")
    print("\n🎉 享受和芙宁娜的对话吧！")


if __name__ == "__main__":
    main()
