"""
芙宁娜TTS - 最终方案
直接使用训练好的模型，绕过所有导入问题
"""

import os
import sys
import asyncio
import logging
from pathlib import Path
from datetime import datetime
import subprocess

logger = logging.getLogger(__name__)


class FurinaTTSFinal:
    """使用训练好的芙宁娜模型进行TTS"""
    
    def __init__(
        self,
        gpt_model_path: str,
        sovits_model_path: str,
        reference_audio: str,
        reference_text: str = "枫丹的子民们，聆听正义的判决吧！",
    ):
        """
        初始化芙宁娜TTS
        
        Args:
            gpt_model_path: GPT模型路径（你训练的furina-e15.ckpt）
            sovits_model_path: SoVITS模型路径（你训练的furina_e10_s3750.pth）
            reference_audio: 参考音频路径
            reference_text: 参考音频对应的文本
        """
        self.gpt_model_path = Path(gpt_model_path)
        self.sovits_model_path = Path(sovits_model_path)
        self.reference_audio = Path(reference_audio)
        self.reference_text = reference_text
        self.model_loaded = False
        self.device = "mps"
        
        # 验证文件
        if self._validate_files():
            self.model_loaded = True
            logger.info("✓ 芙宁娜模型验证成功！")
            logger.info(f"  GPT: {self.gpt_model_path.name}")
            logger.info(f"  SoVITS: {self.sovits_model_path.name}")
        else:
            logger.error("✗ 模型文件缺失")
    
    def _validate_files(self) -> bool:
        """验证所有必需文件"""
        if not self.gpt_model_path.exists():
            logger.error(f"GPT模型不存在: {self.gpt_model_path}")
            return False
        if not self.sovits_model_path.exists():
            logger.error(f"SoVITS模型不存在: {self.sovits_model_path}")
            return False
        if not self.reference_audio.exists():
            logger.error(f"参考音频不存在: {self.reference_audio}")
            return False
        return True
    
    async def synthesize(self, text: str, output_dir: str = "audio_output") -> Path:
        """
        合成语音 - 使用GPT-SoVITS的Python API
        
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
            
            logger.info(f"正在合成芙宁娜的声音: {text[:30]}...")
            
            # 使用GPT-SoVITS的API
            gpt_sovits_root = Path(__file__).parent.parent.parent / "GPT-SoVITS"
            
            # 添加路径
            if str(gpt_sovits_root) not in sys.path:
                sys.path.insert(0, str(gpt_sovits_root))
            
            # 导入必要的模块
            try:
                from GPT_SoVITS.TTS_infer_pack.TTS import TTS, TTS_Config
                
                # 创建配置
                tts_config = TTS_Config(
                    device=self.device,
                    is_half=False,
                    t2s_weights_path=str(self.gpt_model_path),
                    vits_weights_path=str(self.sovits_model_path),
                    cnhuhbert_base_path=str(gpt_sovits_root / "GPT_SoVITS/pretrained_models/chinese-hubert-base"),
                    bert_base_path=str(gpt_sovits_root / "GPT_SoVITS/pretrained_models/chinese-roberta-wwm-ext-large"),
                )
                
                # 创建TTS实例
                tts_pipeline = TTS(tts_config)
                
                # 合成
                result_generator = tts_pipeline.run(
                    ref_wav_path=str(self.reference_audio),
                    prompt_text=self.reference_text,
                    prompt_language="zh",
                    text=text,
                    text_language="zh",
                    top_k=10,
                    top_p=0.8,
                    temperature=0.8,
                    speed=1.0
                )
                
                # 获取结果
                result_list = list(result_generator)
                if result_list:
                    import soundfile as sf
                    sr, audio_data = result_list[-1]
                    sf.write(str(output_file), audio_data, sr)
                    logger.info(f"✓ 芙宁娜语音合成成功: {output_file}")
                    return output_file
                else:
                    logger.error("✗ 没有生成音频数据")
                    return None
                    
            except Exception as e:
                logger.error(f"✗ TTS合成失败: {e}", exc_info=True)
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
        }


# 用于app.py的工厂函数
def create_furina_tts(
    gpt_model_path: str,
    sovits_model_path: str,
    reference_audio: str,
    reference_text: str = "枫丹的子民们，聆听正义的判决吧！",
):
    """创建芙宁娜TTS实例"""
    return FurinaTTSFinal(
        gpt_model_path=gpt_model_path,
        sovits_model_path=sovits_model_path,
        reference_audio=reference_audio,
        reference_text=reference_text,
    )


async def test_furina_tts():
    """测试芙宁娜TTS"""
    print("\n" + "="*60)
    print("🌊 测试芙宁娜专属语音")
    print("="*60 + "\n")
    
    tts = FurinaTTSFinal(
        gpt_model_path=str(Path(__file__).parent.parent.parent / "GPT-SoVITS/GPT_SoVITS/pretrained_models/s1bert25hz-2kh-longer-epoch=68e-step=50232.ckpt"),
        sovits_model_path=str(Path(__file__).parent.parent.parent / "GPT-SoVITS/logs/furina-voice/logs_s2_v2Pro/G_950.pth"),
        reference_audio=str(Path(__file__).parent.parent.parent / "GPT-SoVITS/output/slicer_opt/fyningna.wav_0000078400_0000283840.wav"),
        reference_text="芙宁娜",
    )
    
    if not tts.model_loaded:
        print("✗ 模型加载失败\n")
        return
    
    print("✓ 模型加载成功！\n")
    
    test_texts = [
        "你好，我是芙宁娜，枫丹的水神。",
        "正义与优雅，是我一直坚守的信念。",
    ]
    
    for i, text in enumerate(test_texts, 1):
        print(f"[{i}/{len(test_texts)}] 合成: {text}")
        result = await tts.synthesize(text)
        if result:
            print(f"  ✓ 成功: {result}")
            print(f"  📊 文件大小: {result.stat().st_size / 1024:.1f} KB\n")
        else:
            print(f"  ✗ 失败\n")
    
    print("="*60)
    print("🎉 测试完成！")
    print("="*60 + "\n")


if __name__ == "__main__":
    asyncio.run(test_furina_tts())
