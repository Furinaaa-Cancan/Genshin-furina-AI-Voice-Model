/**
 * 语音Bento卡片模块
 * 集成在聊天区域的语音生成功能
 */

(function() {
    'use strict';

    // DOM元素
    const voiceTextInput = document.getElementById('voiceTextInput');
    const voiceCharCount = document.getElementById('voiceCharCount');
    const voiceGenerateBtn = document.getElementById('voiceGenerateBtn');
    const voiceStatus = document.getElementById('voiceStatus');
    const voiceStatusText = document.getElementById('voiceStatusText');
    const voicePlayer = document.getElementById('voicePlayer');
    const voiceWaveform = document.getElementById('voiceWaveform');
    const voicePlayBtn = document.getElementById('voicePlayBtn');
    const voiceDownloadBtn = document.getElementById('voiceDownloadBtn');
    const presetButtons = document.querySelectorAll('.voice-preset-btn-small');

    // 状态
    let currentAudio = null;
    let isGenerating = false;

    // API配置
    const VOICE_API_URL = 'http://localhost:5001/api/generate_voice';

    // 初始化
    function init() {
        setupEventListeners();
    }

    // 设置事件监听
    function setupEventListeners() {
        // 字符计数
        if (voiceTextInput) {
            voiceTextInput.addEventListener('input', updateCharCount);
        }

        // 预设按钮
        presetButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                const text = this.dataset.text;
                if (voiceTextInput) {
                    voiceTextInput.value = text;
                    updateCharCount();
                }
            });
        });

        // 生成按钮
        if (voiceGenerateBtn) {
            voiceGenerateBtn.addEventListener('click', generateVoice);
        }

        // 播放按钮
        if (voicePlayBtn) {
            voicePlayBtn.addEventListener('click', togglePlay);
        }

        // 下载按钮
        if (voiceDownloadBtn) {
            voiceDownloadBtn.addEventListener('click', downloadAudio);
        }
    }

    // 更新字符计数
    function updateCharCount() {
        if (voiceTextInput && voiceCharCount) {
            voiceCharCount.textContent = voiceTextInput.value.length;
        }
    }

    // 更新状态
    function updateStatus(status, message) {
        if (!voiceStatus || !voiceStatusText) return;

        voiceStatus.className = 'voice-status-small';
        if (status === 'loading') {
            voiceStatus.classList.add('loading');
        } else if (status === 'error') {
            voiceStatus.classList.add('error');
        }
        voiceStatusText.textContent = message;
    }

    // 生成语音
    async function generateVoice() {
        if (isGenerating) return;

        const text = voiceTextInput?.value.trim();
        if (!text) {
            updateStatus('error', '请输入文本');
            return;
        }

        isGenerating = true;
        voiceGenerateBtn.disabled = true;
        updateStatus('loading', '正在生成语音...');
        
        // 隐藏播放器
        if (voicePlayer) {
            voicePlayer.style.display = 'none';
        }

        try {
            const response = await fetch(VOICE_API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ 
                    text: text,
                    reference_text: "富有的,贫穷的,带着酒杯一无所有的子民们"
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            // 检查响应的Content-Type
            const contentType = response.headers.get('content-type');
            console.log('Response Content-Type:', contentType);
            
            let audioBlob;
            
            // 判断是JSON还是直接的音频数据
            if (contentType && contentType.includes('application/json')) {
                // 如果是JSON，解析并解码base64
                const jsonData = await response.json();
                
                if (!jsonData.audio_base64) {
                    throw new Error('JSON响应中没有audio_base64字段');
                }
                
                // 解码base64
                const binaryString = atob(jsonData.audio_base64);
                const bytes = new Uint8Array(binaryString.length);
                for (let i = 0; i < binaryString.length; i++) {
                    bytes[i] = binaryString.charCodeAt(i);
                }
                
                audioBlob = new Blob([bytes], { type: 'audio/wav' });
                console.log('Decoded audio from base64, size:', audioBlob.size);
            } else {
                // 直接的音频数据
                audioBlob = await response.blob();
                console.log('Received direct audio blob, size:', audioBlob.size);
            }
            
            // 检查Blob是否为空
            if (audioBlob.size === 0) {
                throw new Error('接收到空的音频数据');
            }
            
            const audioUrl = URL.createObjectURL(audioBlob);
            
            // 清理旧音频
            if (currentAudio) {
                currentAudio.pause();
                currentAudio.src = '';
                URL.revokeObjectURL(currentAudio.src);
            }
            
            // 创建新音频对象
            currentAudio = new Audio();
            currentAudio.src = audioUrl;
            
            // 添加事件监听
            currentAudio.addEventListener('ended', () => {
                stopWaveform();
                updatePlayButton(false);
            });
            
            currentAudio.addEventListener('error', (e) => {
                console.error('Audio error:', e);
                updateStatus('error', '音频加载失败');
            });

            // 等待音频加载
            await new Promise((resolve, reject) => {
                currentAudio.addEventListener('canplay', resolve, { once: true });
                currentAudio.addEventListener('error', reject, { once: true });
                currentAudio.load();
            });

            // 显示播放器
            if (voicePlayer) {
                voicePlayer.style.display = 'block';
            }
            
            updateStatus('success', '生成成功');
            
        } catch (error) {
            console.error('语音生成失败:', error);
            updateStatus('error', '生成失败，请检查后端服务');
        } finally {
            isGenerating = false;
            voiceGenerateBtn.disabled = false;
        }
    }

    // 切换播放/暂停
    async function togglePlay() {
        if (!currentAudio) {
            updateStatus('error', '请先生成语音');
            return;
        }

        try {
            if (currentAudio.paused) {
                await currentAudio.play();
                startWaveform();
                updatePlayButton(true);
                updateStatus('success', '正在播放...');
            } else {
                currentAudio.pause();
                stopWaveform();
                updatePlayButton(false);
                updateStatus('success', '已暂停');
            }
        } catch (error) {
            console.error('播放错误:', error);
            updateStatus('error', '播放失败: ' + error.message);
        }
    }

    // 更新播放按钮图标
    function updatePlayButton(isPlaying) {
        if (!voicePlayBtn) return;

        const svg = voicePlayBtn.querySelector('svg');
        if (isPlaying) {
            svg.innerHTML = '<rect x="6" y="4" width="4" height="16" fill="currentColor"/><rect x="14" y="4" width="4" height="16" fill="currentColor"/>';
        } else {
            svg.innerHTML = '<polygon points="5,3 19,12 5,21" fill="currentColor"/>';
        }
    }

    // 开始波形动画
    function startWaveform() {
        if (voiceWaveform) {
            voiceWaveform.classList.add('playing');
            voiceWaveform.classList.remove('paused');
        }
    }

    // 停止波形动画
    function stopWaveform() {
        if (voiceWaveform) {
            voiceWaveform.classList.remove('playing');
            voiceWaveform.classList.add('paused');
        }
    }

    // 下载音频
    function downloadAudio() {
        if (!currentAudio || !currentAudio.src) return;

        const link = document.createElement('a');
        link.href = currentAudio.src;
        link.download = `furina_voice_${Date.now()}.wav`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        updateStatus('success', '下载完成');
    }

    // 页面加载完成后初始化
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
