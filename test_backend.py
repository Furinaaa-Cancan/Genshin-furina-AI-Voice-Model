#!/usr/bin/env python3
"""
测试后端 API 是否正常工作
"""

import requests
import json

API_URL = "http://localhost:8000"

def test_api():
    print("=== 测试芙宁娜 AI 后端 API ===\n")
    
    # 测试 1: 检查服务器是否运行
    print("1. 检查服务器状态...")
    try:
        response = requests.get(f"{API_URL}/docs", timeout=2)
        if response.status_code == 200:
            print("   ✅ 服务器正在运行\n")
        else:
            print(f"   ⚠️  服务器响应异常: {response.status_code}\n")
    except requests.exceptions.ConnectionError:
        print("   ❌ 无法连接到服务器")
        print("   请先运行: python src/app.py\n")
        return
    except Exception as e:
        print(f"   ❌ 连接失败: {e}\n")
        return
    
    # 测试 2: 测试聊天 API
    print("2. 测试 /api/chat 端点...")
    try:
        payload = {
            "message": "你好，芙宁娜！",
            "history": []
        }
        
        response = requests.post(
            f"{API_URL}/api/chat",
            json=payload,
            timeout=30
        )
        
        if response.status_code == 200:
            data = response.json()
            print(f"   ✅ 聊天 API 正常")
            print(f"   响应文本: {data.get('response', 'N/A')[:100]}...")
            print(f"   音频数据: {'有' if data.get('audio_base64') else '无'}\n")
        else:
            print(f"   ❌ 聊天 API 失败: {response.status_code}")
            print(f"   错误信息: {response.text}\n")
    
    except Exception as e:
        print(f"   ❌ 聊天 API 测试失败: {e}\n")
    
    # 测试 3: 测试 TTS API
    print("3. 测试 /api/tts 端点...")
    try:
        payload = {
            "text": "正义与优雅，是我的信念。"
        }
        
        response = requests.post(
            f"{API_URL}/api/tts",
            json=payload,
            timeout=30
        )
        
        if response.status_code == 200:
            data = response.json()
            print(f"   ✅ TTS API 正常")
            print(f"   音频数据: {'有' if data.get('audio_base64') else '无'}")
            print(f"   错误信息: {data.get('error', 'N/A')}\n")
        else:
            print(f"   ❌ TTS API 失败: {response.status_code}")
            print(f"   错误信息: {response.text}\n")
    
    except Exception as e:
        print(f"   ❌ TTS API 测试失败: {e}\n")
    
    print("=== 测试完成 ===")

if __name__ == "__main__":
    test_api()






