"""
GPT-SoVITS TTS服务 - 简化版
直接调用GPT-SoVITS的API，避免复杂的导入问题
"""

import requests
import json
import os
import logging
from pathlib import Path
from datetime import datetime
import base64

logger = logging.getLogger(__name__)


class GPTSoVITSTTSAPI:
    """通过API调用GPT-SoVITS TTS服务"""
    
    def __init__(
        self,
        api_url: str = "http://127.0.0.1:9880",
        gpt_model_path: str = None,
        sovits_model_path: str = None,
        reference_audio: str = None,
        reference_text: str = "枫丹的子民们，聆听正义的判决吧！",
        reference_language: str = "zh"
    ):
        """
        初始化GPT-SoVITS TTS API服务
        
        Args:
            api_url: GPT-SoVITS API地址
            gpt_model_path: GPT模型路径
            sovits_model_path: SoVITS模型路径
            reference_audio: 参考音频路径
            reference_text: 参考音频对应的文本
            reference_language: 参考音频语言
        """
        self.api_url = api_url.rstrip('/')
        self.gpt_model_path = gpt_model_path
        self.sovits_model_path = sovits_model_path
        self.reference_audio = reference_audio
        self.reference_text = reference_text
        self.reference_language = reference_language
        self.model_loaded = False
        self.device = "api"
        
        logger.info(f"初始化GPT-SoVITS TTS API服务: {api_url}")
        
        # 检查API是否可用
        if self._check_api():
            self.model_loaded = True
            # 设置模型
            if gpt_model_path and sovits_model_path:
                self._set_models()
        else:
            logger.warning("GPT-SoVITS API不可用，请先启动GPT-SoVITS服务")
    
    def _check_api(self) -> bool:
        """检查API是否可用"""
        try:
            # 使用简单的GET请求测试API，不需要响应内容正确，只要能连接即可
            response = requests.get(f"{self.api_url}/docs", timeout=5)
            # 如果docs端点不可用，尝试直接用根路径
            if response.status_code == 404:
                response = requests.get(f"{self.api_url}/", timeout=5)
            
            # 只要能收到HTTP响应就认为API可用（即使是错误响应）
            return True
        except requests.exceptions.ConnectionError:
            logger.error(f"无法连接到GPT-SoVITS API: 连接被拒绝")
            return False
        except Exception as e:
            logger.error(f"无法连接到GPT-SoVITS API: {e}")
            return False
    
    def _set_models(self):
        """设置GPT和SoVITS模型"""
        try:
            # 设置GPT模型
            if self.gpt_model_path:
                response = requests.post(
                    f"{self.api_url}/set_gpt_weights",
                    json={"weights_path": self.gpt_model_path}
                )
                if response.status_code == 200:
                    logger.info(f"✓ GPT模型已设置: {self.gpt_model_path}")
                else:
                    logger.warning(f"设置GPT模型失败: {response.text}")
            
            # 设置SoVITS模型
            if self.sovits_model_path:
                response = requests.post(
                    f"{self.api_url}/set_sovits_weights",
                    json={"weights_path": self.sovits_model_path}
                )
                if response.status_code == 200:
                    logger.info(f"✓ SoVITS模型已设置: {self.sovits_model_path}")
                else:
                    logger.warning(f"设置SoVITS模型失败: {response.text}")
                    
        except Exception as e:
            logger.error(f"设置模型失败: {e}")
    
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
            logger.error("GPT-SoVITS API未就绪")
            return None
        
        try:
            # 创建输出目录
            output_path = Path(output_dir)
            output_path.mkdir(parents=True, exist_ok=True)
            
            # 使用POST请求调用GPT-SoVITS的/api/generate_voice端点
            payload = {
                "text": text,
                "text_language": "zh"
            }
            
            logger.info(f"调用GPT-SoVITS API: {self.api_url}/api/generate_voice")
            
            # 调用API（使用POST请求）
            response = requests.post(
                f"{self.api_url}/api/generate_voice",
                json=payload,
                headers={"Content-Type": "application/json"},
                timeout=30
            )
            
            if response.status_code == 200:
                data = response.json()
                
                # 检查返回数据 - GPT-SoVITS返回audio_base64字段
                if 'audio_base64' in data and data.get('success'):
                    audio_b64 = data['audio_base64']
                    if audio_b64:
                        # 生成文件名
                        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S_%f")
                        output_file = output_path / f"tts_{timestamp}.wav"
                        
                        # 解码base64音频并保存
                        audio_data = base64.b64decode(audio_b64)
                        with open(output_file, 'wb') as f:
                            f.write(audio_data)
                    
                        logger.info(f"TTS合成成功: {output_file}")
                        return output_file
                    else:
                        logger.error("GPT-SoVITS API返回空音频")
                        return None
                else:
                    error_msg = data.get('error', '未知错误')
                    logger.error(f"GPT-SoVITS API返回错误: {error_msg}")
                    logger.error(f"响应数据: {data}")
                    return None
            else:
                logger.error(f"GPT-SoVITS API返回HTTP错误: {response.status_code} - {response.text}")
                return None
                
        except Exception as e:
            logger.error(f"TTS合成失败: {e}")
            return None
    
    def get_stats(self):
        """获取服务状态"""
        return {
            "model_loaded": self.model_loaded,
            "device": self.device,
            "api_url": self.api_url
        }


def start_gpt_sovits_server():
    """启动GPT-SoVITS服务器（在后台）"""
    import subprocess
    import sys
    
    gpt_sovits_root = Path(__file__).parent.parent.parent / "GPT-SoVITS"
    
    if not gpt_sovits_root.exists():
        logger.error(f"GPT-SoVITS目录不存在: {gpt_sovits_root}")
        return False
    
    try:
        # 启动api_v2.py
        api_script = gpt_sovits_root / "api_v2.py"
        if not api_script.exists():
            api_script = gpt_sovits_root / "api.py"
        
        logger.info(f"正在启动GPT-SoVITS服务器: {api_script}")
        
        process = subprocess.Popen(
            [sys.executable, str(api_script)],
            cwd=str(gpt_sovits_root),
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE
        )
        
        logger.info(f"GPT-SoVITS服务器已在后台启动 (PID: {process.pid})")
        logger.info("等待5秒让服务器启动...")
        
        import time
        time.sleep(5)
        
        return True
        
    except Exception as e:
        logger.error(f"启动GPT-SoVITS服务器失败: {e}")
        return False


async def test_gpt_sovits_tts():
    """测试GPT-SoVITS TTS API"""
    
    # 配置路径
    gpt_sovits_root = Path(__file__).parent.parent.parent / "GPT-SoVITS"
    gpt_model = str(gpt_sovits_root / "GPT_SoVITS/pretrained_models/s1bert25hz-2kh-longer-epoch=68e-step=50232.ckpt")
    sovits_model = str(gpt_sovits_root / "logs/furina-voice/logs_s2_v2Pro/G_950.pth")
    reference_audio = str(gpt_sovits_root / "output/slicer_opt/fyningna.wav_0000078400_0000283840.wav")
    
    print("=== 测试GPT-SoVITS TTS API ===\n")
    
    # 创建TTS服务
    tts = GPTSoVITSTTSAPI(
        api_url="http://127.0.0.1:9880",
        gpt_model_path=gpt_model,
        sovits_model_path=sovits_model,
        reference_audio=reference_audio,
        reference_text="枫丹的子民们，聆听正义的判决吧！",
        reference_language="zh"
    )
    
    if not tts.model_loaded:
        print("⚠️ GPT-SoVITS API未就绪")
        print("请先手动启动GPT-SoVITS服务器:")
        print(f"  cd {gpt_sovits_root}")
        print("  python api_v2.py")
        return
    
    # 测试文本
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
    import asyncio
    asyncio.run(test_gpt_sovits_tts())
