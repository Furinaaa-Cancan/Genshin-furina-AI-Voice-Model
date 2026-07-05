#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import sys
import os
import time
import requests
import subprocess
import threading
from pathlib import Path

def test_model_files():
    """测试模型文件是否存在"""
    print("🔍 检查模型文件...")
    
    project_root = Path(__file__).resolve().parent
    workspace_root = project_root.parent
    gpt_sovits_path = str(workspace_root / "GPT-SoVITS")
    files_to_check = [
        f"{gpt_sovits_path}/logs/furina-voice/logs_s2_v2Pro/G_950.pth",
        f"{gpt_sovits_path}/GPT_SoVITS/pretrained_models/s1bert25hz-2kh-longer-epoch=68e-step=50232.ckpt",
        f"{gpt_sovits_path}/output/slicer_opt/fyningna.wav_0000078400_0000283840.wav"
    ]
    
    all_exist = True
    for file_path in files_to_check:
        if os.path.exists(file_path):
            size_mb = os.path.getsize(file_path) / (1024*1024)
            print(f"✅ {os.path.basename(file_path)} ({size_mb:.1f} MB)")
        else:
            print(f"❌ 缺失: {os.path.basename(file_path)}")
            all_exist = False
    
    return all_exist

def test_dependencies():
    """测试Python依赖"""
    print("📦 检查Python依赖...")
    
    required_packages = ['flask', 'flask_cors', 'soundfile']
    missing_packages = []
    
    for package in required_packages:
        try:
            __import__(package)
            print(f"✅ {package}")
        except ImportError:
            print(f"❌ 缺失: {package}")
            missing_packages.append(package)
    
    return len(missing_packages) == 0

def start_api_server():
    """启动API服务器"""
    print("🚀 启动API服务器...")
    
    try:
        # 使用subprocess启动服务器
        process = subprocess.Popen(
            ['python3', 'furina_voice_api.py'],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            cwd=str(Path(__file__).resolve().parent)
        )
        
        # 等待服务器启动
        time.sleep(5)
        
        return process
    except Exception as e:
        print(f"❌ 启动失败: {e}")
        return None

def test_api_endpoints():
    """测试API端点"""
    print("🧪 测试API端点...")
    
    base_url = "http://localhost:5000"
    
    # 测试健康检查
    try:
        response = requests.get(f"{base_url}/api/health", timeout=10)
        if response.status_code == 200:
            data = response.json()
            if data.get('model_loaded'):
                print("✅ 健康检查通过，模型已加载")
            else:
                print("⚠️  服务运行但模型未加载")
        else:
            print(f"❌ 健康检查失败: {response.status_code}")
            return False
    except requests.exceptions.RequestException as e:
        print(f"❌ 无法连接到API: {e}")
        return False
    
    # 测试预设端点
    try:
        response = requests.get(f"{base_url}/api/presets", timeout=5)
        if response.status_code == 200:
            presets = response.json().get('presets', [])
            print(f"✅ 预设加载成功 ({len(presets)} 条)")
        else:
            print("❌ 预设加载失败")
    except Exception as e:
        print(f"❌ 预设测试失败: {e}")
    
    # 测试语音生成
    try:
        print("🎵 测试语音生成...")
        response = requests.post(
            f"{base_url}/api/generate_voice",
            json={"text": "测试语音生成"},
            timeout=30
        )
        
        if response.status_code == 200:
            data = response.json()
            if data.get('success'):
                print(f"✅ 语音生成成功 (时长: {data.get('duration', 0):.2f}秒)")
                return True
            else:
                print(f"❌ 语音生成失败: {data.get('error')}")
        else:
            print(f"❌ 语音生成请求失败: {response.status_code}")
    except Exception as e:
        print(f"❌ 语音生成测试失败: {e}")
    
    return False

def test_web_interface():
    """测试网页界面"""
    print("🌐 测试网页界面...")
    
    try:
        response = requests.get("http://localhost:5000/voice", timeout=5)
        if response.status_code == 200:
            print("✅ 语音生成页面可访问")
            return True
        else:
            print(f"❌ 页面访问失败: {response.status_code}")
    except Exception as e:
        print(f"❌ 网页测试失败: {e}")
    
    return False

def main():
    print("🧪 芙宁娜语音集成测试")
    print("=" * 50)
    
    # 1. 检查模型文件
    if not test_model_files():
        print("\n❌ 模型文件检查失败，请确保训练完成")
        return False
    
    print()
    
    # 2. 检查依赖
    if not test_dependencies():
        print("\n❌ 依赖检查失败，请安装所需包")
        print("运行: pip3 install --break-system-packages flask flask-cors soundfile")
        return False
    
    print()
    
    # 3. 启动服务器 (在后台)
    server_process = start_api_server()
    if not server_process:
        print("\n❌ 无法启动API服务器")
        return False
    
    try:
        # 等待服务器完全启动
        print("⏳ 等待服务器启动...")
        time.sleep(10)
        
        print()
        
        # 4. 测试API
        api_success = test_api_endpoints()
        
        print()
        
        # 5. 测试网页
        web_success = test_web_interface()
        
        print()
        print("=" * 50)
        
        if api_success and web_success:
            print("🎉 集成测试通过！")
            print("✅ 芙宁娜语音服务已成功集成到网站")
            print()
            print("🌐 访问地址:")
            print("   - 语音生成页面: http://localhost:5000/voice")
            print("   - API健康检查: http://localhost:5000/api/health")
            print("   - 主页: http://localhost:5000/")
            print()
            print("💡 使用说明:")
            print("   1. 在浏览器中打开上述地址")
            print("   2. 输入文本生成芙宁娜的声音")
            print("   3. 可以下载生成的音频文件")
            print()
            print("🛑 停止服务: 按 Ctrl+C")
            
            # 保持服务器运行
            try:
                server_process.wait()
            except KeyboardInterrupt:
                print("\n🛑 停止服务器...")
                server_process.terminate()
                
            return True
        else:
            print("❌ 集成测试失败")
            return False
            
    finally:
        # 确保服务器进程被终止
        if server_process and server_process.poll() is None:
            server_process.terminate()
            server_process.wait()

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
