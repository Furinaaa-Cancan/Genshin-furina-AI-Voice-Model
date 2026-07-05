"""
直接使用芙宁娜模型进行TTS - 绕过API方式
使用GPT-SoVITS的命令行工具
"""

import subprocess
import os
import logging
from pathlib import Path
from datetime import datetime
import asyncio

logger = logging.getLogger(__name__)


class FurinaTTSDirect:
    """直接调用GPT-SoVITS命令行的TTS服务"""
    
    def __init__(
        self,
        gpt_model_path: str,
        sovits_model_path: str,
        reference_audio: str,
        reference_text: str = "枫丹的子民们，聆听正义的判决吧！",
        reference_language: str = "zh"
    ):
        """
        初始化直接TTS服务
        
        Args:
            gpt_model_path: GPT模型路径
            sovits_model_path: SoVITS模型路径
            reference_audio: 参考音频路径
            reference_text: 参考音频对应的文本
            reference_language: 参考音频语言
        """
        self.gpt_model_path = Path(gpt_model_path)
        self.sovits_model_path = Path(sovits_model_path)
        self.reference_audio = Path(reference_audio)
        self.reference_text = reference_text
        self.reference_language = reference_language
        self.model_loaded = False
        self.device = "cpu"  # 或者 "mps" for Mac
        
        # GPT-SoVITS根目录
        self.gpt_sovits_root = Path(__file__).parent.parent.parent / "GPT-SoVITS"
        
        # 验证文件
        if self._validate_files():
            self.model_loaded = True
            logger.info("✓ 芙宁娜TTS模型验证成功")
        else:
            logger.error("✗ 模型文件验证失败")
    
    def _validate_files(self) -> bool:
        """验证所有必需文件是否存在"""
        if not self.gpt_model_path.exists():
            logger.error(f"GPT模型不存在: {self.gpt_model_path}")
            return False
        if not self.sovits_model_path.exists():
            logger.error(f"SoVITS模型不存在: {self.sovits_model_path}")
            return False
        if not self.reference_audio.exists():
            logger.error(f"参考音频不存在: {self.reference_audio}")
            return False
        if not self.gpt_sovits_root.exists():
            logger.error(f"GPT-SoVITS目录不存在: {self.gpt_sovits_root}")
            return False
        
        # 检查inference_cli.py
        inference_cli = self.gpt_sovits_root / "GPT_SoVITS" / "inference_cli.py"
        if not inference_cli.exists():
            logger.error(f"inference_cli.py不存在: {inference_cli}")
            return False
        
        return True
    
    async def synthesize(self, text: str, output_dir: str = "audio_output") -> Path:
        """
        合成语音
        
        Args:
            text: 要合成的文本
            output_dir: 输出目录
            
        Returns:
            生成的音频文件路径
        """
        if not self.model_loaded:
            logger.error("模型未加载")
            return None
        
        try:
            # 创建输出目录
            output_path = Path(output_dir)
            output_path.mkdir(parents=True, exist_ok=True)
            
            # 生成输出文件名
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S_%f")
            output_file = output_path / f"furina_{timestamp}.wav"
            
            # 构建命令
            inference_cli = self.gpt_sovits_root / "GPT_SoVITS" / "inference_cli.py"
            
            cmd = [
                "python",
                str(inference_cli),
                "--gpt_model", str(self.gpt_model_path),
                "--sovits_model", str(self.sovits_model_path),
                "--ref_audio", str(self.reference_audio),
                "--ref_text", self.reference_text,  # 直接传文本
                "--ref_language", "中文",
                "--target_text", text,  # 直接传文本
                "--target_language", "中文",
                "--output_path", str(output_file.parent)
            ]
            
            logger.info(f"执行TTS合成: {text[:20]}...")
            
            # 设置环境变量，添加GPT-SoVITS路径
            env = os.environ.copy()
            pythonpath = str(self.gpt_sovits_root)
            if 'PYTHONPATH' in env:
                pythonpath = f"{pythonpath}:{env['PYTHONPATH']}"
            env['PYTHONPATH'] = pythonpath
            
            # 执行命令
            process = await asyncio.create_subprocess_exec(
                *cmd,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE,
                cwd=str(self.gpt_sovits_root),
                env=env
            )
            
            stdout, stderr = await process.communicate()
            
            # inference_cli生成的文件名是output.wav
            generated_file = output_file.parent / "output.wav"
            
            if process.returncode == 0 and generated_file.exists():
                # 重命名为我们想要的文件名
                generated_file.rename(output_file)
                logger.info(f"✓ TTS合成成功: {output_file}")
                return output_file
            else:
                error_msg = stderr.decode() if stderr else "未知错误"
                logger.error(f"✗ TTS合成失败: {error_msg}")
                return None
                
        except Exception as e:
            logger.error(f"TTS合成异常: {e}", exc_info=True)
            return None
    
    def get_stats(self):
        """获取服务状态"""
        return {
            "model_loaded": self.model_loaded,
            "device": self.device,
            "gpt_model": self.gpt_model_path.name if self.model_loaded else "N/A",
            "sovits_model": self.sovits_model_path.name if self.model_loaded else "N/A",
            "reference_audio": self.reference_audio.name if self.model_loaded else "N/A",
        }


async def test_furina_tts():
    """测试芙宁娜TTS"""
    print("=== 测试芙宁娜直接TTS ===\n")
    
    tts = FurinaTTSDirect(
        gpt_model_path=str(Path(__file__).parent.parent.parent / "GPT-SoVITS/GPT_SoVITS/pretrained_models/s1bert25hz-2kh-longer-epoch=68e-step=50232.ckpt"),
        sovits_model_path=str(Path(__file__).parent.parent.parent / "GPT-SoVITS/logs/furina-voice/logs_s2_v2Pro/G_950.pth"),
        reference_audio=str(Path(__file__).parent.parent.parent / "GPT-SoVITS/output/slicer_opt/fyningna.wav_0000078400_0000283840.wav"),
        reference_text="芙宁娜",
        reference_language="zh"
    )
    
    if not tts.model_loaded:
        print("✗ 模型加载失败")
        return
    
    print("✓ 模型加载成功\n")
    
    test_texts = [
        "你好，我是芙宁娜，枫丹的水神。",
        "正义与优雅，是我一直坚守的信念。"
    ]
    
    for text in test_texts:
        print(f"合成: {text}")
        result = await tts.synthesize(text)
        if result:
            print(f"✓ 成功: {result}\n")
        else:
            print("✗ 失败\n")


if __name__ == "__main__":
    asyncio.run(test_furina_tts())
