"""
TTS服务模块
集成GPT-SoVITS进行芙宁娜语音合成
"""

import os
import logging
from typing import Optional
from pathlib import Path
import torch
import numpy as np
import scipy.io.wavfile as wavfile
import librosa
from datetime import datetime
import sys

# 导入GPT-SoVITS相关模块
# 请确保GPT-SoVITS项目根目录在PYTHONPATH中
# from GPT_SoVITS.inference_webui import get_tts_wav

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# 配置GPT-SoVITS的环境变量
os.environ["CUDA_VISIBLE_DEVICES"] = "0" # 如果有GPU，可以设置
os.environ["OMP_NUM_THREADS"] = "1" # 限制OpenMP线程数
os.environ["KMP_DUPLICATE_LIB_OK"] = "TRUE" # 解决OpenMP重复初始化问题

class GPTSoVITSTTS:
    """GPT-SoVITS TTS服务类"""
    
    def __init__(
        self,
        gpt_model_path: str, # GPT模型路径是必需的
        sovits_model_path: str, # SoVITS模型路径是必需的
        reference_audio: str, # 参考音频路径是必需的
        reference_text: str = "哼哼～你好呐！",
        reference_language: str = "zh", # 参考音频语言（zh=中英混合, all_zh=中文, en=英文, ja=日英混合, auto=多语种）
        device: str = "mps",  # Mac使用MPS加速
    ):
        """
        初始化GPT-SoVITS TTS服务
        
        Args:
            gpt_model_path: GPT模型路径
            sovits_model_path: SoVITS模型路径
            reference_audio: 参考音频路径
            reference_text: 参考音频对应的文本
            reference_language: 参考音频对应的语言 (zh, en, ja)
            device: 设备类型 (mps/cpu/cuda)
        """
        self.gpt_model_path = Path(gpt_model_path)
        self.sovits_model_path = Path(sovits_model_path)
        self.reference_audio = Path(reference_audio)
        self.reference_text = reference_text
        self.reference_language = reference_language
        self.device = self._get_device(device)
        
        self.model_loaded = False
        self.gpt_sovits_api = None # 用于存储GPT-SoVITS的推理API实例或函数
        
        logger.info(f"初始化GPT-SoVITS TTS服务 (设备: {self.device})")
        
        # 检查模型文件
        self._check_models()
        
        # 自动加载模型
        self.load_models()
    
    def _get_device(self, preferred_device: str) -> str:
        """根据系统和偏好获取最佳设备"""
        if preferred_device == "mps" and torch.backends.mps.is_available():
            return "mps"
        elif preferred_device == "cuda" and torch.cuda.is_available():
            return "cuda"
        else:
            return "cpu"
    
    def _check_models(self):
        """检查模型文件是否存在"""
        if not self.gpt_model_path.exists():
            raise FileNotFoundError(f"GPT模型文件不存在: {self.gpt_model_path}")
        
        if not self.sovits_model_path.exists():
            raise FileNotFoundError(f"SoVITS模型文件不存在: {self.sovits_model_path}")
        
        if not self.reference_audio.exists():
            raise FileNotFoundError(f"参考音频文件不存在: {self.reference_audio}")
        
        logger.info(f"所有模型和参考音频文件检查通过。")
    
    def load_models(self):
        """加载GPT-SoVITS模型"""
        if self.model_loaded:
            logger.info("GPT-SoVITS模型已加载。")
            return

        try:
            logger.info("正在加载GPT-SoVITS模型，这可能需要一些时间...")
            
            # 动态导入GPT-SoVITS的推理函数
            # 假设GPT-SoVITS的根目录已添加到sys.path或PYTHONPATH
            # from GPT_SoVITS.inference_webui import get_tts_wav, change_sovits_weights, change_gpt_weights
            
            # 为了确保GPT-SoVITS的目录被正确识别，这里可以手动添加
            # TODO: 更好的路径管理方式
            gpt_sovits_root = Path(__file__).parent.parent.parent / "GPT-SoVITS"
            if str(gpt_sovits_root) not in sys.path:
                sys.path.insert(0, str(gpt_sovits_root))
            
            from GPT_SoVITS.inference_webui import get_tts_wav, change_sovits_weights, change_gpt_weights

            # 切换模型
            change_sovits_weights(str(self.sovits_model_path))
            change_gpt_weights(str(self.gpt_model_path))

            self.gpt_sovits_api = get_tts_wav
            
            self.model_loaded = True
            logger.info("GPT-SoVITS模型加载成功！")
            
        except ImportError as ie:
            logger.error(f"无法导入GPT-SoVITS模块。请确保GPT-SoVITS项目根目录已添加到PYTHONPATH，或者修改`tts_service.py`中的`gpt_sovits_root`路径: {ie}")
            self.model_loaded = False
        except Exception as e:
            logger.error(f"模型加载失败: {e}")
            self.model_loaded = False
    
    async def synthesize(
        self,
        text: str,
        output_dir: str = "audio_output", # 输出目录
        speed: float = 1.0, # 语速 (GPT-SoVITS可能不支持直接控制语速，需要通过VITS配置)
    ) -> Optional[Path]:
        """
        合成语音
        
        Args:
            text: 要合成的文本
            output_dir: 输出音频的目录
            speed: 语速倍数 (目前GPT-SoVITS可能不支持)
            
        Returns:
            生成的音频文件路径 (Path对象)
        """
        if not self.model_loaded or not self.gpt_sovits_api:
            logger.error("GPT-SoVITS模型未加载或API不可用，无法合成语音")
            return None
        
        try:
            logger.info(f"开始语音合成: \"{text}\"")
            
            # 创建输出目录
            output_path_base = Path(output_dir)
            output_path_base.mkdir(parents=True, exist_ok=True)

            # 生成唯一文件名，确保每次合成都有新文件
            timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
            output_filename = f"furina_tts_{timestamp}_{hash(text) % 10000}.wav"
            output_file = output_path_base / output_filename

            # GPT-SoVITS合成调用
            # get_tts_wav是一个generator，会yield (采样率, 音频数据)
            # 需要遍历generator获取结果
            
            # 确保传递给GPT-SoVITS的路径是字符串
            result_generator = self.gpt_sovits_api(
                ref_wav_path=str(self.reference_audio),
                prompt_text=self.reference_text,
                prompt_language=self.reference_language,
                text=text,
                text_language=self.reference_language, # 假设合成语言与参考语言相同
                how_to_cut="不切",  # 不切分文本
                top_k=10,
                top_p=0.8,
                temperature=0.8,
            )

            # 从generator中获取音频数据
            audio_chunks = []
            sample_rate = None
            
            for sr, audio_data in result_generator:
                sample_rate = sr
                audio_chunks.append(audio_data)
            
            if audio_chunks and sample_rate:
                # 合并所有音频块
                if len(audio_chunks) == 1:
                    final_audio = audio_chunks[0]
                else:
                    final_audio = np.concatenate(audio_chunks)
                
                # 将numpy数组保存为wav文件
                wavfile.write(output_file, sample_rate, final_audio)
                logger.info(f"语音合成成功，文件保存至: {output_file}")
                return output_file
            else:
                logger.error("GPT-SoVITS合成未返回音频数据")
                return None
            
        except Exception as e:
            logger.error(f"语音合成失败: {e}", exc_info=True)
            return None
    
    def get_stats(self) -> dict:
        """获取TTS服务统计信息"""
        loaded_gpt, loaded_sovits = "N/A", "N/A"
        if self.model_loaded and self.gpt_sovits_api:
            try:
                # 尝试获取GPT-SoVITS当前加载的模型信息
                # gpt_model, sovits_model = get_loaded_models() # 假设有这个API
                # loaded_gpt = Path(gpt_model).name if gpt_model else "Loaded"
                # loaded_sovits = Path(sovits_model).name if sovits_model else "Loaded"
                # 由于 get_loaded_models 不一定存在，这里简化处理
                loaded_gpt = self.gpt_model_path.name
                loaded_sovits = self.sovits_model_path.name
            except Exception:
                pass

        return {
            "model_loaded": self.model_loaded,
            "device": self.device,
            "gpt_model": loaded_gpt,
            "sovits_model": loaded_sovits,
            "reference_audio": self.reference_audio.name if self.reference_audio else "N/A",
        }


class MockTTS:
    """模拟TTS服务（用于测试和开发）"""
    
    def __init__(self):
        logger.info("初始化模拟TTS服务（仅用于测试）")
        self.model_loaded = True
    
    def load_models(self):
        self.model_loaded = True

    async def synthesize(
        self,
        text: str,
        output_dir: str = "audio_output",
        speed: float = 1.0,
    ) -> Optional[Path]:
        """模拟语音合成"""
        logger.info(f"[模拟] 合成语音: {text}")
        # 模拟生成一个空的wav文件，以免前端报错
        output_path_base = Path(output_dir)
        output_path_base.mkdir(parents=True, exist_ok=True)
        timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
        output_filename = f"mock_tts_{timestamp}.wav"
        output_file = output_path_base / output_filename
        
        # 创建一个短的静音wav文件
        sample_rate = 22050 # 常用采样率
        duration = 0.5 # 0.5秒
        data = np.zeros(int(sample_rate * duration)).astype(np.int16)
        wavfile.write(output_file, sample_rate, data)

        logger.info(f"[模拟] 语音合成完成，文件保存至: {output_file}")
        return output_file
    
    def get_stats(self) -> dict:
        """获取统计信息"""
        return {
            "model_loaded": True,
            "device": "mock",
            "note": "这是模拟TTS，实际使用时需要集成GPT-SoVITS"
        }


# 工厂函数
def create_tts_service(
    use_mock: bool = False,
    use_api: bool = False,
    api_url: str = "http://127.0.0.1:9880",
    gpt_model_path: Optional[str] = None,
    sovits_model_path: Optional[str] = None,
    reference_audio: Optional[str] = None,
    reference_text: str = "哼哼～你好呐！",
    reference_language: str = "zh", # GPT-SoVITS语言代码
    device: str = "mps",
) -> GPTSoVITSTTS:
    """
    创建TTS服务实例
    
    Args:
        use_mock: 是否使用模拟服务
        use_api: 是否使用API模式（避免导入问题）
        api_url: GPT-SoVITS API地址
        gpt_model_path: GPT模型路径
        sovits_model_path: SoVITS模型路径
        reference_audio: 参考音频路径
        reference_text: 参考音频对应的文本
        reference_language: 参考音频对应的语言
        device: 设备类型
        
    Returns:
        TTS服务实例
    """
    if use_mock:
        return MockTTS()
    elif use_api:
        from gpt_sovits_tts import GPTSoVITSTTSAPI
        return GPTSoVITSTTSAPI(
            api_url=api_url,
            gpt_model_path=gpt_model_path,
            sovits_model_path=sovits_model_path,
            reference_audio=reference_audio,
            reference_text=reference_text,
            reference_language=reference_language,
        )
    else:
        if not gpt_model_path or not sovits_model_path or not reference_audio:
            raise ValueError("在非模拟模式下，必须提供gpt_model_path, sovits_model_path和reference_audio")
        return GPTSoVITSTTS(
            gpt_model_path=gpt_model_path,
            sovits_model_path=sovits_model_path,
            reference_audio=reference_audio,
            reference_text=reference_text,
            reference_language=reference_language,
            device=device,
        )

if __name__ == "__main__":
    # 测试TTS服务
    import asyncio
    
    async def test():
        print("=== 测试TTS服务 ===\n")
        
        gpt_sovits_root = Path(__file__).parent.parent.parent / "GPT-SoVITS"
        _gpt_model_path = str(gpt_sovits_root / "GPT_SoVITS/pretrained_models/s1bert25hz-2kh-longer-epoch=68e-step=50232.ckpt")
        _sovits_model_path = str(gpt_sovits_root / "logs/furina-voice/logs_s2_v2Pro/G_950.pth")
        _reference_audio = str(gpt_sovits_root / "output/slicer_opt/fyningna.wav_0000078400_0000283840.wav")

        # 检查测试文件是否存在
        if not Path(_gpt_model_path).exists():
            print(f"错误: GPT模型文件不存在 - {_gpt_model_path}")
            return
        if not Path(_sovits_model_path).exists():
            print(f"错误: SoVITS模型文件不存在 - {_sovits_model_path}")
            return
        if not Path(_reference_audio).exists():
            print(f"错误: 参考音频文件不存在 - {_reference_audio}")
            return

        # 使用真实服务进行测试
        try:
            tts = create_tts_service(
                use_mock=False,
                gpt_model_path=_gpt_model_path,
                sovits_model_path=_sovits_model_path,
                reference_audio=_reference_audio,
                reference_text="芙宁娜",
                reference_language="zh",
                device="mps" # 或者 "cpu", "cuda"
            )
            
            test_texts = [
                "芙宁娜向你问好，愿正义与你同在！",
                "嗯哼，你今天过得怎么样？",
                "枫丹的歌剧院总是充满奇迹。",
            ]
            
            for text in test_texts:
                print(f"合成文本: {text}")
                result_file = await tts.synthesize(text)
                if result_file:
                    print(f"结果: {result_file}\n")
                else:
                    print("合成失败\n")
            
            # 显示统计
            stats = tts.get_stats()
            print(f"统计信息: {stats}")
        
        except ValueError as ve:
            print(f"初始化TTS服务失败: {ve}")
        except Exception as e:
            print(f"测试TTS服务时发生错误: {e}")

    asyncio.run(test())
