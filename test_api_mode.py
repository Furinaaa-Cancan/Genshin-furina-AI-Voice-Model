#!/usr/bin/env python3
"""
测试GPT-SoVITS API模式
这是正确的方式 - 让GPT-SoVITS独立运行，通过API调用
"""

import requests
import time
import subprocess
import sys
from pathlib import Path

print("=" * 60)
print("芙宁娜TTS - API模式测试")
print("=" * 60)

# 配置
API_URL = "http://127.0.0.1:9880"
GPT_SOVITS_ROOT = Path(__file__).resolve().parent.parent / "GPT-SoVITS"

# 测试文本
TEST_TEXTS = [
    "你好，我是芙宁娜！",
    "枫丹的子民们，聆听正义的判决吧！",
    "哼哼，今天的表演很精彩吧？"
]

def check_api_status():
    """检查API是否在运行"""
    try:
        response = requests.get(f"{API_URL}/", timeout=2)
        return response.status_code == 200
    except:
        return False

def start_api_server():
    """启动GPT-SoVITS API服务器"""
    print("\n📝 启动GPT-SoVITS API服务器...")
    print(f"工作目录: {GPT_SOVITS_ROOT}")
    print(f"命令: python api_v2.py -a 127.0.0.1 -p 9880 -c GPT_SoVITS/configs/tts_infer.yaml")
    print("\n⚠️  请在新终端中手动运行以下命令：")
    print("-" * 60)
    print(f"cd {GPT_SOVITS_ROOT}")
    print("python api_v2.py -a 127.0.0.1 -p 9880 -c GPT_SoVITS/configs/tts_infer.yaml")
    print("-" * 60)
    print("\n等待API服务器启动...")
    
    # 等待用户启动服务器
    for i in range(60):
        time.sleep(1)
        if check_api_status():
            print("\n✅ API服务器已就绪！")
            return True
        if i % 5 == 0:
            print(f"   等待中... ({i}/60秒)")
    
    print("\n❌ API服务器未启动")
    return False

def test_tts(text, output_file):
    """测试TTS合成"""
    print(f"\n🎤 合成文本: {text}")
    
    # 准备请求数据
    data = {
        "text": text,
        "text_lang": "zh",
        "ref_audio_path": "furina_ref_5s.wav",
        "prompt_text": "哼哼，你好呐！",
        "prompt_lang": "zh",
        "top_k": 10,
        "top_p": 0.8,
        "temperature": 0.8,
        "text_split_method": "cut5"
    }
    
    try:
        # 调用API
        response = requests.post(
            f"{API_URL}/tts",
            json=data,
            timeout=30
        )
        
        if response.status_code == 200:
            # 保存音频
            with open(output_file, 'wb') as f:
                f.write(response.content)
            
            file_size = Path(output_file).stat().st_size
            print(f"   ✅ 合成成功！")
            print(f"   文件: {output_file}")
            print(f"   大小: {file_size / 1024:.2f} KB")
            return True
        else:
            print(f"   ❌ 合成失败: {response.status_code}")
            print(f"   错误: {response.text}")
            return False
            
    except Exception as e:
        print(f"   ❌ 请求失败: {e}")
        return False

def main():
    print("\n步骤1: 检查API服务器状态")
    
    if check_api_status():
        print("✅ API服务器已在运行")
    else:
        print("⚠️  API服务器未运行")
        if not start_api_server():
            print("\n❌ 无法启动API服务器，请手动启动后重试")
            sys.exit(1)
    
    # 创建输出目录
    output_dir = Path("test_api_output")
    output_dir.mkdir(exist_ok=True)
    
    print(f"\n步骤2: 测试语音合成")
    print(f"输出目录: {output_dir}")
    
    # 测试所有文本
    success_count = 0
    for i, text in enumerate(TEST_TEXTS, 1):
        output_file = output_dir / f"test_{i}.wav"
        if test_tts(text, output_file):
            success_count += 1
        time.sleep(1)  # 避免请求过快
    
    # 总结
    print("\n" + "=" * 60)
    print("测试完成")
    print("=" * 60)
    print(f"成功: {success_count}/{len(TEST_TEXTS)}")
    
    if success_count > 0:
        print(f"\n✅ 语音文件已保存到: {output_dir}/")
        print("\n📢 请播放这些音频文件，检查：")
        print("   1. 声音是否像芙宁娜？")
        print("   2. 发音是否清晰？")
        print("   3. 语调是否自然？")
        print("\n如果效果好 → 可以集成到furina-ai")
        print("如果效果不好 → 需要重新训练或调整数据")
    else:
        print("\n❌ 所有测试都失败了")
        print("请检查：")
        print("   1. API服务器是否正常运行")
        print("   2. 模型文件是否存在")
        print("   3. 参考音频是否正确")

if __name__ == "__main__":
    main()
