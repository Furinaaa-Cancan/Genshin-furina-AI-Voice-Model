"""
芙宁娜语音对话服务模块
整合 ASR + LLM + TTS 实现完整的语音对话流程
"""

import logging
import asyncio
from pathlib import Path
from typing import Optional, Dict
from datetime import datetime
import requests
import base64
import json

logger = logging.getLogger(__name__)


class VoiceChatService:
    """芙宁娜语音对话服务类"""
    
    def __init__(
        self,
        llm_service,
        asr_service,
        tts_api_url: str = "http://localhost:5001",
        use_whisper_asr: bool = True,
    ):
        """
        初始化语音对话服务
        
        Args:
            llm_service: LLM服务实例（FurinaLLM）
            asr_service: ASR服务实例（可以是WhisperASR或MockASR）
            tts_api_url: GPT-SoVITS API地址
            use_whisper_asr: 是否使用Whisper ASR
        """
        self.llm = llm_service
        self.asr = asr_service
        self.tts_api_url = tts_api_url
        self.use_whisper_asr = use_whisper_asr
        
        # 检查TTS API是否可用
        self.tts_available = self._check_tts_api()
        
        logger.info(f"初始化芙宁娜语音对话服务")
        logger.info(f"  TTS API: {tts_api_url} ({'可用' if self.tts_available else '不可用'})")
        logger.info(f"  ASR模式: {'Whisper' if use_whisper_asr else '模拟'}")
    
    def _check_tts_api(self) -> bool:
        """检查TTS API是否可用"""
        try:
            response = requests.get(f"{self.tts_api_url}/api/health", timeout=3)
            if response.status_code == 200:
                data = response.json()
                logger.info(f"✓ TTS API可用: {data.get('model_info', {}).get('name', 'Unknown')}")
                return True
            else:
                logger.warning(f"⚠ TTS API响应异常: {response.status_code}")
                return False
        except Exception as e:
            logger.warning(f"⚠ TTS API不可用: {e}")
            return False
    
    async def process_audio_input(
        self,
        audio_file_path: str,
    ) -> Dict[str, any]:
        """
        处理音频输入，完成完整的语音对话流程
        
        流程：
        1. ASR识别音频 -> 文本
        2. LLM生成回复文本
        3. TTS合成语音
        
        Args:
            audio_file_path: 输入音频文件路径
            
        Returns:
            包含识别文本、回复文本和回复音频的字典
        """
        result = {
            "recognized_text": "",
            "response_text": "",
            "response_audio_base64": None,
            "error": None
        }
        
        try:
            # 步骤1: ASR识别
            logger.info(f"[1/3] 识别语音: {audio_file_path}")
            recognized_text = await self.asr.transcribe(audio_file_path)
            
            if not recognized_text or recognized_text == "[模拟识别结果]":
                # 如果ASR返回模拟结果，给用户一个提示
                if not self.use_whisper_asr:
                    recognized_text = "[当前使用模拟ASR，请在下方输入你想说的话]"
                result["recognized_text"] = recognized_text
                result["error"] = "ASR识别失败或使用模拟模式"
                return result
            
            result["recognized_text"] = recognized_text
            logger.info(f"  识别结果: {recognized_text}")
            
            # 步骤2: LLM生成回复
            logger.info(f"[2/3] 生成回复...")
            response_text = await self.llm.chat(recognized_text)
            result["response_text"] = response_text
            logger.info(f"  芙宁娜回复: {response_text}")
            
            # 步骤3: TTS合成语音
            if self.tts_available:
                logger.info(f"[3/3] 合成语音...")
                audio_base64 = await self._synthesize_voice(response_text)
                result["response_audio_base64"] = audio_base64
                
                if audio_base64:
                    logger.info(f"  ✓ 语音合成成功")
                else:
                    logger.warning(f"  ⚠ 语音合成失败")
            else:
                logger.warning("⚠ TTS API不可用，跳过语音合成")
                result["error"] = "TTS服务不可用"
            
            return result
            
        except Exception as e:
            logger.error(f"语音对话处理失败: {e}", exc_info=True)
            result["error"] = str(e)
            return result
    
    async def _synthesize_voice(self, text: str) -> Optional[str]:
        """
        调用TTS API合成语音
        
        Args:
            text: 要合成的文本
            
        Returns:
            base64编码的音频数据，失败返回None
        """
        try:
            response = requests.post(
                f"{self.tts_api_url}/api/generate_voice",
                json={"text": text},
                timeout=30
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get("success"):
                    return data.get("audio_base64")
                else:
                    logger.error(f"TTS API返回错误: {data.get('error')}")
                    return None
            else:
                logger.error(f"TTS API请求失败: {response.status_code}")
                return None
                
        except Exception as e:
            logger.error(f"TTS合成失败: {e}")
            return None
    
    async def text_to_speech(self, text: str) -> Optional[str]:
        """
        将文本转换为语音（仅TTS）
        
        Args:
            text: 要合成的文本
            
        Returns:
            base64编码的音频数据
        """
        if not self.tts_available:
            logger.warning("TTS API不可用")
            return None
        
        return await self._synthesize_voice(text)
    
    def get_stats(self) -> Dict:
        """获取服务状态"""
        return {
            "tts_available": self.tts_available,
            "tts_api_url": self.tts_api_url,
            "asr_mode": "Whisper" if self.use_whisper_asr else "Mock",
            "llm_model": self.llm.model if self.llm else "N/A",
        }


# 测试函数
async def test_voice_chat():
    """测试语音对话服务"""
    print("=== 测试芙宁娜语音对话服务 ===\n")
    
    # 这里需要实际的服务实例
    # 仅作为示例
    print("请在实际应用中使用此服务")


if __name__ == "__main__":
    asyncio.run(test_voice_chat())
