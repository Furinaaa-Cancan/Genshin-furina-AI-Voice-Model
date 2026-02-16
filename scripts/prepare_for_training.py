#!/usr/bin/env python3
"""
GPT-SoVITS训练数据准备脚本
将音频文件转换为适合训练的格式
"""

import os
import wave
from pathlib import Path


def convert_to_mono(input_file, output_file):
    """将立体声转换为单声道"""
    print(f"转换: {os.path.basename(input_file)} -> {os.path.basename(output_file)}")
    
    try:
        # 读取原始文件
        with wave.open(str(input_file), 'rb') as wav_in:
            params = wav_in.getparams()
            frames = wav_in.readframes(params.nframes)
            
            # 如果已经是单声道，直接复制
            if params.nchannels == 1:
                print("  ✓ 已经是单声道，直接复制")
                with wave.open(str(output_file), 'wb') as wav_out:
                    wav_out.setparams(params)
                    wav_out.writeframes(frames)
                return
            
            # 转换为单声道（简单平均法）
            print(f"  转换立体声 -> 单声道...")
            import struct
            
            # 解析立体声数据
            samples = struct.unpack(f'<{params.nframes * params.nchannels}h', frames)
            
            # 平均左右声道
            mono_samples = []
            for i in range(0, len(samples), 2):
                left = samples[i]
                right = samples[i + 1] if i + 1 < len(samples) else 0
                mono = (left + right) // 2
                mono_samples.append(mono)
            
            # 写入单声道文件
            mono_frames = struct.pack(f'<{len(mono_samples)}h', *mono_samples)
            
            with wave.open(str(output_file), 'wb') as wav_out:
                wav_out.setnchannels(1)
                wav_out.setsampwidth(params.sampwidth)
                wav_out.setframerate(params.framerate)
                wav_out.writeframes(mono_frames)
            
            print(f"  ✓ 转换完成")
            
    except Exception as e:
        print(f"  ❌ 转换失败: {e}")
        return False
    
    return True


def get_audio_info(file_path):
    """获取音频信息"""
    with wave.open(str(file_path), 'rb') as wav_file:
        return {
            'channels': wav_file.getnchannels(),
            'sample_width': wav_file.getsampwidth(),
            'frame_rate': wav_file.getframerate(),
            'n_frames': wav_file.getnframes(),
            'duration': wav_file.getnframes() / wav_file.getframerate()
        }


def main():
    """主函数"""
    base_dir = Path(__file__).parent.parent
    
    # 输入输出路径
    input_file = base_dir / "data" / "voice_raw" / "fyningna.wav"
    output_file = base_dir / "data" / "voice_processed" / "fyningna_mono.wav"
    
    print("\n" + "="*60)
    print("  GPT-SoVITS 训练数据准备")
    print("="*60 + "\n")
    
    # 检查输入文件
    if not input_file.exists():
        print(f"❌ 输入文件不存在: {input_file}")
        return
    
    # 创建输出目录
    output_file.parent.mkdir(parents=True, exist_ok=True)
    
    # 显示原始文件信息
    print("📁 原始文件信息:")
    info = get_audio_info(input_file)
    print(f"   文件: {input_file.name}")
    print(f"   声道: {info['channels']} ({'立体声' if info['channels'] == 2 else '单声道'})")
    print(f"   采样率: {info['frame_rate']} Hz")
    print(f"   位深: {info['sample_width'] * 8} bit")
    print(f"   时长: {info['duration'] / 60:.2f} 分钟")
    print()
    
    # 转换为单声道
    print("🔄 处理步骤:")
    if convert_to_mono(input_file, output_file):
        print()
        print("✅ 处理完成！")
        print()
        
        # 显示输出文件信息
        output_info = get_audio_info(output_file)
        output_size = os.path.getsize(output_file)
        print("📁 处理后文件信息:")
        print(f"   文件: {output_file.name}")
        print(f"   声道: {output_info['channels']} (单声道)")
        print(f"   大小: {output_size / (1024**2):.2f} MB")
        print(f"   位置: {output_file}")
        print()
        
        # 下一步说明
        print("="*60)
        print("  下一步操作")
        print("="*60)
        print()
        print("1. 检查音频是否有背景音乐")
        print("   如果有，使用UVR5去除：")
        print("   - 下载UVR5: https://github.com/Anjok07/ultimatevocalremovergui")
        print("   - 或使用在线工具")
        print()
        print("2. 安装GPT-SoVITS：")
        print("   bash scripts/setup_gpt_sovits.sh")
        print()
        print("3. 启动GPT-SoVITS WebUI训练：")
        print("   cd GPT-SoVITS")
        print("   python webui.py")
        print()
        print("4. 在WebUI中：")
        print("   - 上传处理好的音频文件")
        print("   - 自动切分和标注")
        print("   - 开始训练")
        print()
        print("详细步骤见: docs/GPT-SOVITS_GUIDE.md")
        print()
    else:
        print()
        print("❌ 处理失败！")
        print()


if __name__ == "__main__":
    main()

