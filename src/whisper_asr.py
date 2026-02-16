"""
Whisper ASR服务模块
使用OpenAI Whisper进行高质量中文语音识别
"""

import logging
from typing import Optional
from pathlib import Path
import asyncio

logger = logging.getLogger(__name__)


class WhisperASR:
    """Whisper ASR服务类"""
    
    def __init__(
        self,
        model_size: str = "base",
        device: str = "cpu",
        language: str = "zh",
    ):
        """
        初始化Whisper ASR服务
        
        Args:
            model_size: 模型大小 (tiny/base/small/medium/large)
                - tiny: 最快，准确度较低
                - base: 平衡速度和准确度（推荐）
                - small: 较好的准确度
                - medium: 高准确度，速度较慢
                - large: 最高准确度，最慢
            device: 设备类型 (cpu/cuda)
            language: 主要识别语言 (zh=中文)
        """
        self.model_size = model_size
        self.device = device
        self.language = language
        
        self.model = None
        self.model_loaded = False
        
        logger.info(f"初始化Whisper ASR服务: {model_size} ({device})")
        
        # 自动加载模型
        self.load_model()
    
    def load_model(self):
        """加载Whisper模型"""
        if self.model_loaded:
            logger.info("Whisper模型已加载")
            return
        
        try:
            logger.info(f"正在加载Whisper模型: {self.model_size}")
            
            import whisper
            
            # 加载模型
            self.model = whisper.load_model(self.model_size, device=self.device)
            
            self.model_loaded = True
            logger.info(f"✓ Whisper模型加载成功 ({self.model_size})")
            
        except ImportError:
            logger.error("✗ Whisper未安装，请运行: pip install openai-whisper")
            logger.info("或者使用更快的实现: pip install faster-whisper")
            self.model_loaded = False
        except Exception as e:
            logger.error(f"✗ 模型加载失败: {e}")
            self.model_loaded = False
    
    async def transcribe(
        self,
        audio_path: str,
        language: Optional[str] = None,
    ) -> str:
        """
        转录音频文件
        
        Args:
            audio_path: 音频文件路径
            language: 指定语言（可选）
            
        Returns:
            识别出的文本
        """
        if not self.model_loaded:
            logger.warning("模型未加载，尝试加载...")
            self.load_model()
        
        if not self.model_loaded:
            logger.error("模型加载失败，无法进行语音识别")
            return ""
        
        try:
            logger.info(f"识别音频: {audio_path}")
            
            lang = language or self.language
            
            # 在异步环境中运行同步的whisper转录
            result = await asyncio.to_thread(
                self.model.transcribe,
                audio_path,
                language=lang,
                verbose=False
            )
            
            text = result["text"].strip()
            logger.info(f"识别结果: {text}")
            return text
            
        except Exception as e:
            logger.error(f"语音识别失败: {e}")
            return ""
    
    def get_stats(self) -> dict:
        """获取ASR服务统计信息"""
        return {
            "model_loaded": self.model_loaded,
            "model_size": self.model_size,
            "device": self.device,
            "language": self.language,
            "engine": "openai-whisper"
        }


class FasterWhisperASR:
    """Faster-Whisper ASR服务类（性能更好的实现）"""
    
    def __init__(
        self,
        model_size: str = "base",
        device: str = "cpu",
        compute_type: str = "int8",
        language: str = "zh",
    ):
        """
        初始化Faster-Whisper ASR服务
        
        Args:
            model_size: 模型大小 (tiny/base/small/medium/large-v2)
            device: 设备类型 (cpu/cuda)
            compute_type: 计算类型 (int8/float16/float32)
            language: 主要识别语言
        """
        self.model_size = model_size
        self.device = device
        self.compute_type = compute_type
        self.language = language
        
        self.model = None
        self.model_loaded = False
        
        logger.info(f"初始化Faster-Whisper ASR服务: {model_size} ({device})")
        
        # 自动加载模型
        self.load_model()
    
    def load_model(self):
        """加载Faster-Whisper模型"""
        if self.model_loaded:
            logger.info("Faster-Whisper模型已加载")
            return
        
        try:
            logger.info(f"正在加载Faster-Whisper模型: {self.model_size}")
            
            from faster_whisper import WhisperModel
            
            # 加载模型
            self.model = WhisperModel(
                self.model_size,
                device=self.device,
                compute_type=self.compute_type
            )
            
            self.model_loaded = True
            logger.info(f"✓ Faster-Whisper模型加载成功 ({self.model_size})")
            
        except ImportError:
            logger.error("✗ Faster-Whisper未安装，请运行: pip install faster-whisper")
            self.model_loaded = False
        except Exception as e:
            logger.error(f"✗ 模型加载失败: {e}")
            self.model_loaded = False
    
    async def transcribe(
        self,
        audio_path: str,
        language: Optional[str] = None,
    ) -> str:
        """
        转录音频文件
        
        Args:
            audio_path: 音频文件路径
            language: 指定语言（可选）
            
        Returns:
            识别出的文本
        """
        if not self.model_loaded:
            logger.warning("模型未加载，尝试加载...")
            self.load_model()
        
        if not self.model_loaded:
            logger.error("模型加载失败，无法进行语音识别")
            return ""
        
        try:
            logger.info(f"识别音频: {audio_path}")
            
            lang = language or self.language
            
            # Faster-Whisper的转录是迭代器模式
            segments, info = await asyncio.to_thread(
                self.model.transcribe,
                audio_path,
                language=lang,
                beam_size=5,
                vad_filter=True,  # 启用VAD过滤
            )
            
            # 合并所有片段
            text_segments = [segment.text for segment in segments]
            text = " ".join(text_segments).strip()
            
            logger.info(f"识别结果: {text}")
            return text
            
        except Exception as e:
            logger.error(f"语音识别失败: {e}")
            return ""
    
    def get_stats(self) -> dict:
        """获取ASR服务统计信息"""
        return {
            "model_loaded": self.model_loaded,
            "model_size": self.model_size,
            "device": self.device,
            "compute_type": self.compute_type,
            "language": self.language,
            "engine": "faster-whisper"
        }


# 工厂函数
def create_whisper_service(
    use_faster_whisper: bool = True,
    model_size: str = "base",
    device: str = "cpu",
    **kwargs
):
    """
    创建Whisper ASR服务实例
    
    Args:
        use_faster_whisper: 是否使用Faster-Whisper（推荐）
        model_size: 模型大小
        device: 设备类型
        **kwargs: 其他参数
        
    Returns:
        Whisper ASR服务实例
    """
    if use_faster_whisper:
        return FasterWhisperASR(
            model_size=model_size,
            device=device,
            **kwargs
        )
    else:
        return WhisperASR(
            model_size=model_size,
            device=device,
            **kwargs
        )


# 测试函数
async def test_whisper():
    """测试Whisper ASR"""
    print("=== 测试Whisper ASR ===\n")
    
    # 尝试使用Faster-Whisper
    try:
        asr = create_whisper_service(use_faster_whisper=True, model_size="base")
        print("✓ 使用Faster-Whisper\n")
    except:
        print("⚠ Faster-Whisper不可用，使用标准Whisper\n")
        asr = create_whisper_service(use_faster_whisper=False, model_size="base")
    
    # 测试音频文件（需要实际的音频文件）
    test_audio = "test_audio.wav"
    
    print(f"识别音频: {test_audio}")
    result = await asr.transcribe(test_audio)
    print(f"识别结果: {result}\n")
    
    # 显示统计
    stats = asr.get_stats()
    print(f"统计信息: {stats}")


if __name__ == "__main__":
    asyncio.run(test_whisper())
