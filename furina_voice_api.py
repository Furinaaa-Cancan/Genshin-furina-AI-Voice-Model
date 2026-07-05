#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import os
import sys
import json
import tempfile
import base64
from datetime import datetime
from flask import Flask, request, jsonify, send_file, send_from_directory
from flask_cors import CORS
import soundfile as sf
from pathlib import Path

# 添加GPT-SoVITS路径
PROJECT_ROOT = Path(__file__).resolve().parent
WORKSPACE_ROOT = PROJECT_ROOT.parent
GPT_SOVITS_ROOT = WORKSPACE_ROOT / "GPT-SoVITS"
gpt_sovits_path = str(GPT_SOVITS_ROOT)
sys.path.append(gpt_sovits_path)

# 导入GPT-SoVITS模块
try:
    from GPT_SoVITS.inference_webui import change_gpt_weights, change_sovits_weights, get_tts_wav
    from tools.i18n.i18n import I18nAuto
    print("✅ GPT-SoVITS模块加载成功")
except ImportError as e:
    print(f"❌ GPT-SoVITS模块加载失败: {e}")
    sys.exit(1)

app = Flask(__name__)
CORS(app)  # 允许跨域请求

# 初始化i18n
i18n = I18nAuto()

# 模型配置
CONFIG = {
    "gpt_model_path": str(GPT_SOVITS_ROOT / "GPT_SoVITS/pretrained_models/s1bert25hz-2kh-longer-epoch=68e-step=50232.ckpt"),
    "sovits_model_path": str(GPT_SOVITS_ROOT / "logs/furina-voice/logs_s2_v2Pro/G_950.pth"),
    "ref_audio_path": str(GPT_SOVITS_ROOT / "output/slicer_opt/fyningna.wav_0000078400_0000283840.wav"),
    "ref_text": "你好，这是一个测试。",
    "output_dir": "/tmp/furina_voice_output"
}

# 确保输出目录存在
os.makedirs(CONFIG["output_dir"], exist_ok=True)

# 模型加载标记
model_loaded = False

def load_models():
    """加载模型"""
    global model_loaded
    try:
        print("🔄 加载GPT模型...")
        change_gpt_weights(gpt_path=CONFIG["gpt_model_path"])
        
        print("🔄 加载SoVITS模型...")  
        change_sovits_weights(sovits_path=CONFIG["sovits_model_path"])
        
        model_loaded = True
        print("✅ 模型加载成功")
        return True
    except Exception as e:
        print(f"❌ 模型加载失败: {e}")
        return False

@app.route('/api/health', methods=['GET'])
def health_check():
    """健康检查"""
    return jsonify({
        "status": "ok",
        "model_loaded": model_loaded,
        "timestamp": datetime.now().isoformat()
    })

@app.route('/api/generate_voice', methods=['POST'])
def generate_voice():
    """生成芙宁娜语音"""
    if not model_loaded:
        return jsonify({
            "error": "模型未加载",
            "code": 500
        }), 500
    
    try:
        data = request.json
        text = data.get('text', '')
        
        if not text:
            return jsonify({
                "error": "文本不能为空",
                "code": 400
            }), 400
        
        if len(text) > 200:
            return jsonify({
                "error": "文本太长，请限制在200字以内",
                "code": 400
            }), 400
            
        # 生成语音
        print(f"🎵 生成语音: {text}")
        
        synthesis_result = get_tts_wav(
            ref_wav_path=CONFIG["ref_audio_path"],
            prompt_text=CONFIG["ref_text"],
            prompt_language=i18n("中文"),
            text=text,
            text_language=i18n("中文"),
            top_p=0.8,
            temperature=0.3,
        )
        
        result_list = list(synthesis_result)
        
        if result_list:
            last_sampling_rate, last_audio_data = result_list[-1]
            
            # 生成唯一的文件名
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S_%f")
            output_filename = f"furina_voice_{timestamp}.wav"
            output_path = os.path.join(CONFIG["output_dir"], output_filename)
            
            # 保存音频文件
            sf.write(output_path, last_audio_data, last_sampling_rate)
            
            # 读取音频文件并转换为base64
            with open(output_path, 'rb') as f:
                audio_base64 = base64.b64encode(f.read()).decode('utf-8')
            
            # 获取音频信息
            duration = len(last_audio_data) / last_sampling_rate
            
            # 清理临时文件
            try:
                os.remove(output_path)
            except:
                pass
            
            return jsonify({
                "success": True,
                "audio_base64": audio_base64,
                "duration": duration,
                "sample_rate": last_sampling_rate,
                "text": text,
                "timestamp": datetime.now().isoformat()
            })
        else:
            return jsonify({
                "error": "语音生成失败",
                "code": 500
            }), 500
            
    except Exception as e:
        print(f"❌ 生成语音时出错: {e}")
        return jsonify({
            "error": f"生成语音时出错: {str(e)}",
            "code": 500
        }), 500

@app.route('/api/generate_voice_file', methods=['POST'])
def generate_voice_file():
    """生成芙宁娜语音文件"""
    if not model_loaded:
        return jsonify({
            "error": "模型未加载",
            "code": 500
        }), 500
    
    try:
        data = request.json
        text = data.get('text', '')
        
        if not text:
            return jsonify({
                "error": "文本不能为空",
                "code": 400
            }), 400
            
        # 生成语音
        synthesis_result = get_tts_wav(
            ref_wav_path=CONFIG["ref_audio_path"],
            prompt_text=CONFIG["ref_text"],
            prompt_language=i18n("中文"),
            text=text,
            text_language=i18n("中文"),
            top_p=0.8,
            temperature=0.3,
        )
        
        result_list = list(synthesis_result)
        
        if result_list:
            last_sampling_rate, last_audio_data = result_list[-1]
            
            # 创建临时文件
            temp_file = tempfile.NamedTemporaryFile(delete=False, suffix='.wav')
            sf.write(temp_file.name, last_audio_data, last_sampling_rate)
            
            return send_file(
                temp_file.name,
                as_attachment=True,
                download_name=f"furina_voice_{datetime.now().strftime('%Y%m%d_%H%M%S')}.wav",
                mimetype='audio/wav'
            )
        else:
            return jsonify({
                "error": "语音生成失败",
                "code": 500
            }), 500
            
    except Exception as e:
        return jsonify({
            "error": f"生成语音时出错: {str(e)}",
            "code": 500
        }), 500

@app.route('/api/presets', methods=['GET'])
def get_presets():
    """获取预设台词"""
    presets = [
        "你好，我是芙宁娜，很高兴见到你！",
        "芙宁娜在此！作为枫丹的正义之神，我宣判你们有罪！",
        "今天天气真不错，我们一起去散步吧！",
        "作为水神，我要为枫丹人民带来正义与和平。",
        "哼，这种程度的审判对我来说轻而易举！",
        "欢迎来到枫丹，这里是正义与法律的国度。",
        "不用担心，有我在，一切都会很好的。",
        "真是的，你们这些人总是让我操心。"
    ]
    
    return jsonify({
        "presets": presets
    })

@app.route('/')
def index():
    """主页重定向到语音生成页面"""
    return send_from_directory('furina-website', 'voice.html')

@app.route('/voice')
def voice_page():
    """语音生成页面"""
    return send_from_directory('furina-website', 'voice.html')

@app.route('/static/<path:filename>')
def static_files(filename):
    """静态文件服务"""
    return send_from_directory('furina-website', filename)

if __name__ == '__main__':
    print("🚀 启动芙宁娜语音API服务器...")
    print("📍 服务地址: http://localhost:5000")
    
    # 预加载模型
    if load_models():
        print("✅ 服务器准备就绪")
        app.run(host='0.0.0.0', port=5000, debug=True)
    else:
        print("❌ 模型加载失败，服务器启动中止")
        sys.exit(1)
