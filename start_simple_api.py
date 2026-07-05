#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import os
import sys
import subprocess
import time
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent
WORKSPACE_ROOT = PROJECT_ROOT.parent
GPT_SOVITS_ROOT = WORKSPACE_ROOT / "GPT-SoVITS"

def start_gpt_sovits_api():
    """启动GPT-SoVITS API服务器"""
    
    print("🚀 启动GPT-SoVITS API服务器...")
    
    gpt_sovits_path = str(GPT_SOVITS_ROOT)
    
    # 切换到GPT-SoVITS目录
    os.chdir(gpt_sovits_path)
    
    # 启动API服务器
    cmd = ["python", "api_v2.py", "--host", "0.0.0.0", "--port", "9880"]
    
    print(f"📍 执行命令: {' '.join(cmd)}")
    print(f"📁 工作目录: {gpt_sovits_path}")
    
    process = subprocess.Popen(
        cmd,
        cwd=gpt_sovits_path,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        bufsize=1,
        universal_newlines=True
    )
    
    # 实时输出日志
    try:
        for line in process.stdout:
            print(line.rstrip())
            # 检查是否启动成功
            if "Running on" in line:
                print("✅ GPT-SoVITS API服务器启动成功！")
                print("📍 API地址: http://localhost:9880")
                
    except KeyboardInterrupt:
        print("\n🛑 停止服务器...")
        process.terminate()
        process.wait()
    
    return process

def start_web_interface():
    """启动Web界面"""
    
    print("🌐 启动Web界面...")
    
    gpt_sovits_path = str(GPT_SOVITS_ROOT)
    
    # 切换到GPT-SoVITS目录
    os.chdir(gpt_sovits_path)
    
    # 启动WebUI
    cmd = ["python", "webui.py", "--share"]
    
    print(f"📍 执行命令: {' '.join(cmd)}")
    
    process = subprocess.Popen(
        cmd,
        cwd=gpt_sovits_path,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        bufsize=1,
        universal_newlines=True
    )
    
    # 实时输出日志
    try:
        for line in process.stdout:
            print(line.rstrip())
            # 检查是否启动成功
            if "Running on local URL" in line:
                print("✅ WebUI启动成功！")
                
    except KeyboardInterrupt:
        print("\n🛑 停止WebUI...")
        process.terminate()
        process.wait()
    
    return process

def main():
    print("🎭 芙宁娜语音服务启动器")
    print("=" * 50)
    
    choice = input("""
选择启动方式:
1. 🔧 API服务器 (用于程序调用)
2. 🌐 Web界面 (用于浏览器访问)
3. 🚀 同时启动两个服务

请输入选择 (1/2/3): """).strip()
    
    if choice == "1":
        start_gpt_sovits_api()
    elif choice == "2":
        start_web_interface()
    elif choice == "3":
        print("🚀 同时启动API和Web服务...")
        print("注意: 按Ctrl+C停止所有服务")
        
        # 启动API服务器
        api_process = subprocess.Popen(
            ["python", "api_v2.py", "--host", "0.0.0.0", "--port", "9880"],
            cwd=str(GPT_SOVITS_ROOT)
        )
        
        time.sleep(3)
        
        # 启动Web界面
        web_process = subprocess.Popen(
            ["python", "webui.py"],
            cwd=str(GPT_SOVITS_ROOT)
        )
        
        print("✅ 两个服务都已启动")
        print("📍 API地址: http://localhost:9880")
        print("📍 Web地址: http://localhost:9874")
        print("🛑 按Ctrl+C停止所有服务")
        
        try:
            # 等待用户中断
            api_process.wait()
            web_process.wait()
        except KeyboardInterrupt:
            print("\n🛑 停止所有服务...")
            api_process.terminate()
            web_process.terminate()
            api_process.wait()
            web_process.wait()
            print("✅ 所有服务已停止")
    else:
        print("❌ 无效选择")

if __name__ == "__main__":
    main()
