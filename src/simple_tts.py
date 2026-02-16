"""
简单TTS服务 - 使用Edge-TTS快速实现
用于在GPT-SoVITS调试期间提供语音功能
"""

import edge_tts
import asyncio
import os
from pathlib import Path
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

class SimpleTTS:
    """使用Edge-TTS的简单TTS服务"""
    
    def __init__(self, voice="zh-CN-XiaoxiaoNeural"):
        """
        初始化简单TTS服务
        
        Args:
            voice: Edge-TTS语音名称
                - zh-CN-XiaoxiaoNeural (女声，温柔)
                - zh-CN-XiaoyiNeural (女声，年轻)
                - zh-CN-YunxiNeural (男声)
        """
        self.voice = voice
        logger.info(f"初始化简单TTS服务 (使用 {voice})")
    
    async def synthesize(self, text: str, output_dir: str = "audio_output") -> Path:
        """
        合成语音
        
        Args:
            text: 要合成的文本
            output_dir: 输出目录
            
        Returns:
            生成的音频文件路径
        """
        try:
            # 创建输出目录
            output_path = Path(output_dir)
            output_path.mkdir(parents=True, exist_ok=True)
            
            # 生成文件名
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S_%f")
            output_file = output_path / f"tts_{timestamp}.mp3"
            
            # 使用Edge-TTS合成
            communicate = edge_tts.Communicate(text, self.voice)
            await communicate.save(str(output_file))
            
            logger.info(f"TTS合成成功: {output_file}")
            return output_file
            
        except Exception as e:
            logger.error(f"TTS合成失败: {e}")
            return None
    
    def get_stats(self):
        """获取服务状态"""
        return {
            "model_loaded": True,
            "device": "edge-tts",
            "voice": self.voice
        }


async def test_simple_tts():
    """测试简单TTS"""
    tts = SimpleTTS()
    
    test_texts = [
        "你好，我是芙宁娜，枫丹的水神。",
        "正义与优雅，是我一直坚守的信念。",
        "在枫丹的舞台上，每一场审判都是对真理的追求。"
    ]
    
    for text in test_texts:
        print(f"合成: {text}")
        result = await tts.synthesize(text)
        if result:
            print(f"成功: {result}\n")
        else:
            print("失败\n")


if __name__ == "__main__":
    print("=== 测试简单TTS服务 ===\n")
    print("首先安装依赖: pip install edge-tts\n")
    asyncio.run(test_simple_tts())
