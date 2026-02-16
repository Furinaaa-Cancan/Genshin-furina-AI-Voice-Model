#!/usr/bin/env python3
"""
音频文件分析工具
分析芙宁娜语音文件的详细信息
"""

import wave
import os
from pathlib import Path


def analyze_wav_file(file_path):
    """分析WAV文件"""
    print(f"\n{'='*60}")
    print(f"分析文件: {os.path.basename(file_path)}")
    print(f"{'='*60}\n")
    
    # 文件信息
    file_size = os.path.getsize(file_path)
    print(f"📁 文件大小: {file_size / (1024**3):.2f} GB ({file_size:,} bytes)")
    
    # 打开WAV文件
    try:
        with wave.open(str(file_path), 'rb') as wav_file:
            # 基本参数
            n_channels = wav_file.getnchannels()
            sample_width = wav_file.getsampwidth()
            frame_rate = wav_file.getframerate()
            n_frames = wav_file.getnframes()
            
            # 计算时长
            duration_seconds = n_frames / frame_rate
            duration_minutes = duration_seconds / 60
            duration_hours = duration_minutes / 60
            
            print(f"\n🎵 音频参数:")
            print(f"   声道数: {n_channels} ({'立体声' if n_channels == 2 else '单声道'})")
            print(f"   采样位深: {sample_width * 8} bit")
            print(f"   采样率: {frame_rate} Hz")
            print(f"   总帧数: {n_frames:,}")
            
            print(f"\n⏱️  时长信息:")
            print(f"   总时长: {duration_hours:.2f} 小时")
            print(f"   总时长: {duration_minutes:.2f} 分钟")
            print(f"   总时长: {duration_seconds:.2f} 秒")
            
            # 数据率
            byte_rate = frame_rate * n_channels * sample_width
            bit_rate = byte_rate * 8 / 1000  # kbps
            
            print(f"\n📊 数据率:")
            print(f"   比特率: {bit_rate:.0f} kbps")
            print(f"   字节率: {byte_rate:,} bytes/sec")
            
            # GPT-SoVITS训练建议
            print(f"\n💡 GPT-SoVITS训练建议:")
            if duration_minutes < 10:
                print("   ⚠️  音频太短（<10分钟），建议至少20分钟")
            elif duration_minutes < 20:
                print("   ⚡ 音频时长可用，但建议增加到20-30分钟")
            elif duration_minutes < 60:
                print("   ✅ 音频时长很好！适合训练高质量模型")
            else:
                print("   ✨ 音频时长充足！可以训练出色的模型")
                print(f"   💡 建议: 可以选择质量最好的30-60分钟片段进行训练")
            
            # 格式检查
            print(f"\n✅ 格式检查:")
            if sample_width == 2:  # 16-bit
                print("   ✓ 位深16-bit (推荐)")
            else:
                print(f"   ⚠️  位深{sample_width*8}-bit (建议转换为16-bit)")
            
            if frame_rate in [32000, 40000, 44100, 48000]:
                print(f"   ✓ 采样率{frame_rate}Hz (支持)")
            else:
                print(f"   ⚠️  采样率{frame_rate}Hz (建议转换为44100Hz或48000Hz)")
            
            if n_channels == 2:
                print("   ⚠️  立体声 (建议转换为单声道以节省空间)")
            else:
                print("   ✓ 单声道 (推荐)")
            
            # 下一步建议
            print(f"\n🚀 下一步操作:")
            print("   1. 使用UVR5去除背景音乐（如果有）")
            print("   2. 将音频切分成2-15秒的片段")
            print("   3. 准备每个片段对应的文本标注")
            print("   4. 使用GPT-SoVITS WebUI进行训练")
            
    except Exception as e:
        print(f"❌ 错误: {e}")


def main():
    """主函数"""
    base_dir = Path(__file__).parent.parent
    audio_file = base_dir / "data" / "voice_raw" / "fyningna.wav"
    
    if not audio_file.exists():
        print(f"❌ 文件不存在: {audio_file}")
        print("\n请确保语音文件位于: data/voice_raw/fyningna.wav")
        return
    
    analyze_wav_file(audio_file)
    
    print(f"\n{'='*60}")
    print("分析完成！")
    print(f"{'='*60}\n")


if __name__ == "__main__":
    main()

