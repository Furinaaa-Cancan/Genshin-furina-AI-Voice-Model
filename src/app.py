"""
芙宁娜AI语音对话系统 - Gradio应用主程序
"""

import os

# ============ 重要：禁用代理，避免 Ollama 连接问题 ============
os.environ['NO_PROXY'] = '*'
os.environ['no_proxy'] = '*'
# 删除可能存在的代理环境变量
for proxy_var in ['HTTP_PROXY', 'HTTPS_PROXY', 'http_proxy', 'https_proxy']:
    if proxy_var in os.environ:
        del os.environ[proxy_var]
# 禁用 Gradio 分析
os.environ['GRADIO_ANALYTICS_ENABLED'] = 'False'
# ============================================================

import gradio as gr
import asyncio
import logging
from typing import List, Tuple, Optional
from datetime import datetime
import base64 # 用于将音频文件编码为base64
from pathlib import Path
import uvicorn # 用于启动FastAPI
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import yaml # 用于读取配置文件
import torch # 用于设备检测
import sys # 用于路径管理

from llm_service import FurinaLLM
from tts_service import create_tts_service
from asr_service import create_asr_service
from voice_chat_service import VoiceChatService
from whisper_asr import create_whisper_service

# 配置日志
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# 全局服务实例
llm: Optional[FurinaLLM] = None
tts: Optional[object] = None # 类型改为object，因为可能是GPTSoVITSTTS或MockTTS
asr: Optional[object] = None
voice_chat: Optional[VoiceChatService] = None

# 全局配置
config = None

def load_config():
    """从配置文件加载配置"""
    global config
    config_dir = Path(__file__).parent.parent / "configs"
    
    try:
        # 加载 TTS 配置
        with open(config_dir / "tts_config.yaml", "r", encoding="utf-8") as f:
            tts_config = yaml.safe_load(f)
        
        # 加载应用配置
        with open(config_dir / "app_config.yaml", "r", encoding="utf-8") as f:
            app_config = yaml.safe_load(f)
        
        config = {
            "tts": tts_config,
            "app": app_config
        }
        
        logger.info("✓ 配置文件加载成功")
        return config
    
    except Exception as e:
        logger.error(f"✗ 配置文件加载失败: {e}")
        # 返回默认配置
        return {
            "tts": {
                "tts": {
                    "models": {
                        "gpt_model": "/Volumes/Seagate/GitHub项目/Furinaaa/GPT-SoVITS/GPT_SoVITS/pretrained_models/s1bert25hz-2kh-longer-epoch=68e-step=50232.ckpt",
                        "sovits_model": "/Volumes/Seagate/GitHub项目/Furinaaa/GPT-SoVITS/logs/furina-voice/logs_s2_v2Pro/G_950.pth"
                    },
                    "reference": {
                        "audio_path": "/Volumes/Seagate/GitHub项目/Furinaaa/GPT-SoVITS/output/slicer_opt/fyningna.wav_0000078400_0000283840.wav",
                        "text": "芙宁娜",
                        "language": "zh"
                    }
                }
            }
        }

# 音频输出目录
AUDIO_OUTPUT_DIR = "audio_output"

# 创建FastAPI应用
app = FastAPI(title="芙宁娜AI后端服务")

# 配置CORS - 允许前端跨域访问
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:8000",
        "http://localhost:8080",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:8000",
        "http://127.0.0.1:8080",
        "*",  # 允许所有源（用于开发环境）
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 请求体模型
class HistoryItem(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    message: str
    history: List[HistoryItem] = []

class TTSRequest(BaseModel):
    text: str

class VoiceUploadRequest(BaseModel):
    audio_base64: str  # base64编码的音频数据


def initialize_services():
    """初始化所有服务"""
    global llm, tts, asr, voice_chat, config
    
    logger.info("=== 初始化芙宁娜AI服务 ===")
    
    # 加载配置文件
    config = load_config()
    
    # 从配置文件获取模型路径
    tts_config = config.get("tts", {}).get("tts", {})
    models_config = tts_config.get("models", {})
    reference_config = tts_config.get("reference", {})
    
    gpt_model_path = models_config.get("gpt_model")
    sovits_model_path = models_config.get("sovits_model")
    reference_audio_path = reference_config.get("audio_path")
    reference_text = reference_config.get("text", "枫丹的子民们，聆听正义的判决吧！")
    reference_language = reference_config.get("language", "zh")
    
    # 处理相对路径
    base_dir = Path(__file__).parent.parent
    if reference_audio_path and not Path(reference_audio_path).is_absolute():
        reference_audio_path = str(base_dir / reference_audio_path)
    
    logger.info(f"使用配置:")
    logger.info(f"  GPT模型: {gpt_model_path}")
    logger.info(f"  SoVITS模型: {sovits_model_path}")
    logger.info(f"  参考音频: {reference_audio_path}")
    
    # 初始化LLM
    try:
        llm = FurinaLLM(model="qwen2.5:3b")  # 使用3B快速模型
        logger.info("✓ LLM服务初始化成功")
    except Exception as e:
        logger.error(f"✗ LLM服务初始化失败: {e}")
        llm = None
    
    # 初始化TTS（优先使用GPT-SoVITS，如果不可用则回退到Edge-TTS）
    use_simple_tts = False  # 改为False，优先使用GPT-SoVITS
    
    if not use_simple_tts:
        try:
            # 尝试使用GPT-SoVITS API模式（避免导入问题）
            logger.info("尝试使用GPT-SoVITS API模式...")
            
            # 确保模型路径存在
            if not Path(gpt_model_path).exists():
                logger.warning(f"GPT模型文件不存在: {gpt_model_path}")
                raise FileNotFoundError(f"GPT模型文件不存在: {gpt_model_path}")
            if not Path(sovits_model_path).exists():
                logger.warning(f"SoVITS模型文件不存在: {sovits_model_path}")
                raise FileNotFoundError(f"SoVITS模型文件不存在: {sovits_model_path}")
            if not Path(reference_audio_path).exists():
                logger.warning(f"参考音频文件不存在: {reference_audio_path}")
                raise FileNotFoundError(f"参考音频文件不存在: {reference_audio_path}")

            tts = create_tts_service(
                use_api=True,
                api_url="http://127.0.0.1:5001",  # 修改为正确的端口5001
                gpt_model_path=gpt_model_path,
                sovits_model_path=sovits_model_path,
                reference_audio=reference_audio_path,
                reference_text=reference_text,
                reference_language=reference_language,
            )
            
            if tts.model_loaded:
                logger.info(f"✓ TTS服务初始化成功（GPT-SoVITS API）")
            else:
                logger.warning("⚠ GPT-SoVITS API未就绪")
                logger.info("提示：请先启动GPT-SoVITS服务器：")
                logger.info(f"  cd {Path(__file__).resolve().parents[2] / 'GPT-SoVITS'}")
                logger.info("  python api_v2.py")
                raise Exception("GPT-SoVITS API未就绪")
                
        except Exception as e:
            logger.warning(f"⚠ GPT-SoVITS API模式失败: {e}")
            logger.info("回退到Edge-TTS...")
            use_simple_tts = True
    
    if use_simple_tts:
        try:
            from simple_tts import SimpleTTS
            # 使用更适合芙宁娜的优雅女声
            tts = SimpleTTS(voice="zh-CN-XiaoyiNeural")
            logger.info("✓ TTS服务初始化成功（Edge-TTS 优雅女声）")
        except Exception as e:
            logger.error(f"✗ 简单TTS服务初始化失败: {e}")
            logger.info("提示: pip install edge-tts")
            tts = None
    
    # 初始化ASR（尝试使用Whisper，失败则使用模拟）
    use_real_whisper = True  # 设置为True使用真实Whisper
    
    if use_real_whisper:
        try:
            logger.info("尝试初始化Whisper ASR...")
            asr = create_whisper_service(
                use_faster_whisper=True,  # 使用更快的实现
                model_size="base",  # base模型平衡速度和准确度
                device="cpu",
                language="zh"
            )
            logger.info("✓ ASR服务初始化成功（Whisper）")
        except Exception as e:
            logger.warning(f"⚠ Whisper初始化失败: {e}")
            logger.info("回退到模拟ASR...")
            try:
                asr = create_asr_service(use_mock=True)
                logger.info("✓ ASR服务初始化成功（模拟模式）")
            except Exception as e2:
                logger.error(f"✗ ASR服务初始化失败: {e2}")
                asr = None
    else:
        try:
            asr = create_asr_service(use_mock=True)
            logger.info("✓ ASR服务初始化成功（模拟模式）")
        except Exception as e:
            logger.error(f"✗ ASR服务初始化失败: {e}")
            asr = None
    
    # 初始化语音对话服务
    try:
        if llm and asr:
            voice_chat = VoiceChatService(
                llm_service=llm,
                asr_service=asr,
                tts_api_url="http://localhost:5001",
                use_whisper_asr=use_real_whisper
            )
            logger.info("✓ 语音对话服务初始化成功")
        else:
            logger.warning("⚠ 无法初始化语音对话服务：LLM或ASR未就绪")
            voice_chat = None
    except Exception as e:
        logger.error(f"✗ 语音对话服务初始化失败: {e}")
        voice_chat = None
    
    logger.info("=== 服务初始化完成 ===\n")


# FastAPI 路由
@app.get("/")
async def read_root():
    """首页"""
    return {
        "message": "🌊 芙宁娜AI语音对话系统",
        "version": "0.2.0",
        "endpoints": {
            "api_docs": "/docs",
            "chat_api": "/api/chat",
            "tts_api": "/api/tts",
            "voice_chat_api": "/api/voice_chat"
        },
        "description": "与枫丹水神芙宁娜进行互动对话",
        "features": ["文本对话", "语音识别", "语音合成", "语音对话", "角色扮演"],
        "services": {
            "llm": "Qwen2.5 (Ollama)",
            "asr": "Whisper",
            "tts": "GPT-SoVITS (芙宁娜声音)"
        }
    }

@app.post("/api/chat")
async def web_chat(request: ChatRequest):
    """处理前端的文本对话请求"""
    if not llm:
        return {"response": "抱歉，LLM服务未初始化...", "audio_base64": None}

    user_message = request.message.strip()
    if not user_message:
        return {"response": "", "audio_base64": None}

    try:
        import time
        chat_start = time.time()
        
        # 调用LLM生成文本回复
        llm_response_text = await llm.chat(user_message)
        llm_time = time.time() - chat_start
        logger.info(f"⏱️ LLM耗时: {llm_time:.2f}秒")
        
        audio_base64 = None
        if tts:
            tts_start = time.time()
            logger.info(f"🎵 开始TTS合成...")
            
            # 调用TTS合成语音
            audio_file_path = await tts.synthesize(llm_response_text, output_dir=AUDIO_OUTPUT_DIR)
            
            tts_time = time.time() - tts_start
            logger.info(f"⏱️ TTS耗时: {tts_time:.2f}秒")
            
            if audio_file_path and audio_file_path.exists():
                logger.info(f"✅ TTS文件存在: {audio_file_path}")
                with open(audio_file_path, "rb") as audio_file:
                    audio_base64 = base64.b64encode(audio_file.read()).decode("utf-8")
                logger.info(f"✅ 音频Base64长度: {len(audio_base64)}")
                # 删除临时音频文件
                os.remove(audio_file_path)
            else:
                logger.warning(f"❌ TTS语音合成失败或文件不存在: {audio_file_path}")
        else:
            logger.warning("❌ TTS服务未初始化，无法生成语音")

        total_time = time.time() - chat_start
        logger.info(f"⏱️ 总耗时: {total_time:.2f}秒 (LLM: {llm_time:.2f}s, TTS: {tts_time if tts else 0:.2f}s)")
        return {"response": llm_response_text, "audio_base64": audio_base64}
    
    except Exception as e:
        logger.error(f"Web对话处理失败: {e}", exc_info=True)
        return {"response": f"抱歉，出现了一些问题...（错误: {str(e)}）", "audio_base64": None}


@app.post("/api/tts")
async def web_tts(request: TTSRequest):
    """处理前端的TTS请求"""
    if not tts:
        return {"audio_base64": None, "error": "TTS服务未初始化"}

    text_to_synthesize = request.text.strip()
    if not text_to_synthesize:
        return {"audio_base64": None, "error": "文本不能为空"}
    
    try:
        audio_base64 = None
        audio_file_path = await tts.synthesize(text_to_synthesize, output_dir=AUDIO_OUTPUT_DIR)
        if audio_file_path and audio_file_path.exists():
            with open(audio_file_path, "rb") as audio_file:
                audio_base64 = base64.b64encode(audio_file.read()).decode("utf-8")
            os.remove(audio_file_path) # 删除临时文件

        return {"audio_base64": audio_base64, "error": None}
    except Exception as e:
        logger.error(f"Web TTS处理失败: {e}", exc_info=True)
        return {"audio_base64": None, "error": str(e)}


@app.post("/api/voice_chat")
async def voice_chat_endpoint(request: Request):
    """处理语音对话请求"""
    if not voice_chat:
        return {
            "error": "语音对话服务未初始化",
            "recognized_text": "",
            "response_text": "",
            "response_audio_base64": None
        }
    
    try:
        # 接收音频文件
        form = await request.form()
        audio_file = form.get("audio")
        
        if not audio_file:
            return {
                "error": "未提供音频文件",
                "recognized_text": "",
                "response_text": "",
                "response_audio_base64": None
            }
        
        # 保存临时音频文件
        temp_audio_path = Path(AUDIO_OUTPUT_DIR) / f"temp_input_{datetime.now().strftime('%Y%m%d%H%M%S')}.wav"
        temp_audio_path.parent.mkdir(parents=True, exist_ok=True)
        
        # 读取并保存音频
        audio_content = await audio_file.read()
        with open(temp_audio_path, "wb") as f:
            f.write(audio_content)
        
        # 处理语音对话
        result = await voice_chat.process_audio_input(str(temp_audio_path))
        
        # 清理临时文件
        try:
            os.remove(temp_audio_path)
        except:
            pass
        
        return result
        
    except Exception as e:
        logger.error(f"语音对话处理失败: {e}", exc_info=True)
        return {
            "error": str(e),
            "recognized_text": "",
            "response_text": "",
            "response_audio_base64": None
        }


# Gradio UI 函数
def text_chat(message: str, history: List[Tuple[str, str]]) -> Tuple[str, List[Tuple[str, str]]]:
    """
    文本对话处理函数 (Gradio)
    此函数仅用于Gradio界面，Web前端将使用FastAPI /api/chat
    """
    # 这里的Gradio聊天逻辑与FastAPI Web聊天逻辑分离，避免重复实现
    # 如果希望Gradio也支持语音，则需要复制FastAPI的TTS逻辑
    if not llm:
        response = "抱歉，LLM服务未初始化..."
        history.append((message, response))
        return "", history
    
    if not message.strip():
        return "", history
    
    try:
        response = llm.chat_sync(message)
        history.append((message, response))
        return "", history
        
    except Exception as e:
        logger.error(f"Gradio对话处理失败: {e}")
        response = f"抱歉，出现了一些问题...（错误: {str(e)}）"
        history.append((message, response))
        return "", history


def clear_chat():
    """清除对话历史"""
    if llm:
        llm.clear_history()
    return []


def get_system_stats() -> str:
    """获取系统统计信息"""
    stats = []
    
    stats.append("=== 芙宁娜AI系统状态 ===\n")
    
    if llm:
        llm_stats = llm.get_stats()
        stats.append(f"📝 LLM: {llm_stats['model']}")
        stats.append(f"   对话轮数: {llm_stats['history_length'] // 2}")
        stats.append(f"   最大历史: {llm_stats['max_history']}")
    else:
        stats.append("📝 LLM: 未初始化")
    
    stats.append("")
    
    if tts:
        tts_stats = tts.get_stats()
        stats.append(f"🎵 TTS: {'已加载' if tts_stats.get('model_loaded') else '未加载'}")
        stats.append(f"   设备: {tts_stats.get('device', 'unknown')}")
    else:
        stats.append("🎵 TTS: 未初始化")
    
    stats.append("")
    
    if asr:
        asr_stats = asr.get_stats()
        stats.append(f"🎤 ASR: {'已加载' if asr_stats.get('model_loaded') else '未加载'}")
        stats.append(f"   设备: {asr_stats.get('device', 'unknown')}")
    else:
        stats.append("🎤 ASR: 未初始化")
    
    stats.append(f"\n⏰ 当前时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    
    return "\n".join(stats)


# CSS样式
custom_css = """
.gradio-container {
    font-family: "PingFang SC", "Microsoft YaHei", sans-serif;
}

.chatbot {
    height: 500px !important;
}

.footer {
    text-align: center;
    margin-top: 20px;
    color: #666;
}

.header-emoji {
    font-size: 2em;
}
"""


def create_ui():
    """创建Gradio界面"""
    
    with gr.Blocks(
        title="芙宁娜AI",
        theme=gr.themes.Soft(primary_hue="blue", secondary_hue="cyan"),
        css=custom_css
    ) as demo:
        
        # 标题
        gr.Markdown(
            """
            # 🌊 芙宁娜 AI 语音对话系统
            
            *与枫丹水神芙宁娜进行互动对话*
            
            ---
            """
        )
        
        with gr.Tabs() as tabs:
            
            # 文本对话Tab
            with gr.Tab("💬 文本对话"):
                gr.Markdown("### 和芙宁娜聊天吧！")
                
                chatbot = gr.Chatbot(
                    label="对话记录",
                    height=500,
                    show_label=True,
                    bubble_full_width=False,
                )
                
                with gr.Row():
                    msg = gr.Textbox(
                        label="输入消息",
                        placeholder="在这里输入你想对芙宁娜说的话...",
                        scale=4,
                        lines=2,
                    )
                
                with gr.Row():
                    submit_btn = gr.Button("发送", variant="primary", scale=1)
                    clear_btn = gr.Button("清除历史", scale=1)
                
                # 示例提示
                gr.Examples(
                    examples=[
                        "你好，芙宁娜！",
                        "你今天心情怎么样？",
                        "你喜欢吃什么？",
                        "能给我讲讲枫丹吗？",
                        "你最喜欢的事情是什么？",
                    ],
                    inputs=msg,
                    label="示例问题"
                )
                
                # 绑定事件
                msg.submit(text_chat, [msg, chatbot], [msg, chatbot])
                submit_btn.click(text_chat, [msg, chatbot], [msg, chatbot])
                clear_btn.click(clear_chat, None, chatbot)
            
            # 语音对话Tab
            with gr.Tab("🎤 语音对话"):
                gr.Markdown("### 语音互动")
                
                gr.Markdown(
                    """
                    **功能说明：**
                    - 语音输入：录制或上传音频，芙宁娜会识别并回复
                    - 语音输出：芙宁娜的回复将以她的声音播放
                    
                    **当前状态：** 
                    - ⚙️ ASR（语音识别）：模拟模式
                    - ✅ TTS（语音合成）：已加载真实GPT-SoVITS模型
                    """
                )
                
                with gr.Row():
                    with gr.Column():
                        audio_input = gr.Audio(
                            label="语音输入",
                            type="filepath",
                            sources=["microphone", "upload"]
                        )
                        transcription = gr.Textbox(
                            label="识别的文本",
                            interactive=False
                        )
                    
                    with gr.Column():
                        response_text = gr.Textbox(
                            label="芙宁娜的回复",
                            interactive=False
                        )
                        audio_output = gr.Audio(
                            label="语音输出",
                            type="filepath"
                        )
                
                process_audio_btn = gr.Button("处理语音", variant="primary")
                
                # TODO: 绑定语音处理函数
                # process_audio_btn.click(
                #     语音处理函数,
                #     [audio_input],
                #     [transcription, response_text, audio_output]
                # )
                
                gr.Markdown(
                    """
                    **使用步骤：**
                    1. 点击麦克风图标录音，或上传音频文件
                    2. 点击「处理语音」按钮
                    3. 系统会识别你的语音并生成芙宁娜的回复
                    4. 回复会以文本和语音两种形式呈现
                    """
                )
            
            # 系统状态Tab
            with gr.Tab("⚙️ 系统状态"):
                gr.Markdown("### 系统信息")
                
                stats_display = gr.Textbox(
                    label="系统统计",
                    value=get_system_stats(),
                    lines=15,
                    interactive=False
                )
                
                refresh_stats_btn = gr.Button("刷新状态", variant="secondary")
                refresh_stats_btn.click(
                    get_system_stats,
                    None,
                    stats_display
                )
                
                gr.Markdown(
                    """
                    ### 关于芙宁娜AI
                    
                    **技术栈：**
                    - 🧠 LLM: Qwen2.5-3B (via Ollama)
                    - 🎵 TTS: GPT-SoVITS（语音克隆）
                    - 🎤 ASR: Faster-Whisper
                    - 🖼️ UI: Gradio
                    
                    **特性：**
                    - ✨ 角色扮演：完整还原芙宁娜的性格和语言风格
                    - 🔊 语音克隆：使用GPT-SoVITS训练芙宁娜的声音
                    - 💾 上下文记忆：保持对话连贯性
                    - ⚡ 本地运行：完全本地化，保护隐私
                    
                    **下一步计划：**
                    - [ ] 收集并处理芙宁娜语音数据
                    - [ ] 训练GPT-SoVITS语音模型
                    - [ ] 集成真实的语音识别和合成
                    - [ ] LoRA微调LLM以提升角色一致性
                    - [ ] 添加情感分析和表情系统
                    """
                )
        
        # 页脚
        gr.Markdown(
            """
            ---
            <div class="footer">
                <p>🌊 芙宁娜AI v0.1.0 | 仅供学习研究使用 | 原神角色版权归米哈游所有</p>
            </div>
            """,
            elem_classes=["footer"]
        )
    
    return demo


def main():
    """主函数"""
    print("\n" + "="*60)
    print("🌊 芙宁娜AI语音对话系统")
    print("="*60 + "\n")
    
    # 禁用Gradio分析功能，避免网络连接问题
    os.environ['GRADIO_ANALYTICS_ENABLED'] = 'False'
    
    # 初始化服务
    initialize_services()
    
    # Gradio UI 仅在需要时创建和启动
    # demo = create_ui()
    # demo.queue() # 启用队列模式
    
    # 启动FastAPI服务器
    print("\n启动FastAPI服务器 (http://127.0.0.1:8000)...")
    print("="*60)
    print("\n按 Ctrl+C 停止服务\n")
    
    # 启动uvicorn服务器（这会阻塞直到服务器停止）
    try:
        uvicorn.run(app, host="127.0.0.1", port=8000, log_level="info")
    except KeyboardInterrupt:
        print("\n\n正在关闭服务器...")
        print("再见！")


if __name__ == "__main__":
    # 确保GPT-SoVITS根目录在PYTHONPATH中，以便正确导入
    gpt_sovits_root = Path(__file__).parent.parent.parent / "GPT-SoVITS"
    if str(gpt_sovits_root) not in sys.path:
        sys.path.insert(0, str(gpt_sovits_root))

    main()
