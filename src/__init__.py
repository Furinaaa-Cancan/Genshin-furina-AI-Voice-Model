"""
芙宁娜AI - 源代码包
"""

__version__ = "0.1.0"
__author__ = "Furina AI Team"

from .character import (
    FURINA_SYSTEM_PROMPT,
    FURINA_EXAMPLES,
    FURINA_TRAITS,
    GENERATION_CONFIG,
)

from .llm_service import FurinaLLM
from .tts_service import GPTSoVITSTTS, MockTTS, create_tts_service
from .asr_service import FasterWhisperASR, MockASR, create_asr_service

__all__ = [
    "FURINA_SYSTEM_PROMPT",
    "FURINA_EXAMPLES",
    "FURINA_TRAITS",
    "GENERATION_CONFIG",
    "FurinaLLM",
    "GPTSoVITSTTS",
    "MockTTS",
    "create_tts_service",
    "FasterWhisperASR",
    "MockASR",
    "create_asr_service",
]

