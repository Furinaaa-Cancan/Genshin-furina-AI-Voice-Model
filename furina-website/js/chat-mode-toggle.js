/**
 * Chat/Voice 模式切换功能
 */

(function() {
    'use strict';

    // DOM元素
    const modeButtons = document.querySelectorAll('.mode-toggle-btn');
    const modeContents = document.querySelectorAll('.mode-content');
    
    // Voice模式元素
    const voiceTextInputInline = document.getElementById('voiceTextInputInline');
    const voiceCharCountInline = document.getElementById('voiceCharCountInline');
    const voiceGenerateBtnInline = document.getElementById('voiceGenerateBtnInline');
    const voiceStatusInline = document.getElementById('voiceStatusInline');
    const voiceStatusTextInline = document.getElementById('voiceStatusTextInline');
    const voicePlayerInline = document.getElementById('voicePlayerInline');
    const voiceWaveformInline = document.getElementById('voiceWaveformInline');
    const voicePlayBtnInline = document.getElementById('voicePlayBtnInline');
    const voiceDownloadBtnInline = document.getElementById('voiceDownloadBtnInline');
    const presetButtonsInline = document.querySelectorAll('.voice-preset-btn-inline');

    // 状态
    let currentAudio = null;
    let isGenerating = false;

    // API配置
    const VOICE_API_URL = 'http://localhost:5001/api/generate_voice';

    // 初始化
    function init() {
        setupModeToggle();
        setupVoiceMode();
    }

    // 设置模式切换
    function setupModeToggle() {
        modeButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                const mode = this.dataset.mode;
                switchMode(mode);
            });
        });
    }

    // 切换模式
    function switchMode(mode) {
        // 更新按钮状态
        modeButtons.forEach(btn => {
            if (btn.dataset.mode === mode) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        // 更新内容显示
        modeContents.forEach(content => {
            if (content.dataset.modeContent === mode) {
                content.classList.add('active');
                content.style.display = 'flex';
            } else {
                content.classList.remove('active');
                content.style.display = 'none';
            }
        });
    }

    // 设置语音模式
    function setupVoiceMode() {
        // 字符计数
        if (voiceTextInputInline) {
            voiceTextInputInline.addEventListener('input', updateCharCountInline);
        }

        // 预设按钮
        presetButtonsInline.forEach(btn => {
            btn.addEventListener('click', function() {
                const text = this.dataset.text;
                if (voiceTextInputInline) {
                    voiceTextInputInline.value = text;
                    updateCharCountInline();
                }
            });
        });

        // 生成按钮
        if (voiceGenerateBtnInline) {
            voiceGenerateBtnInline.addEventListener('click', generateVoiceInline);
        }

        // 播放按钮
        if (voicePlayBtnInline) {
            voicePlayBtnInline.addEventListener('click', togglePlayInline);
        }

        // 下载按钮
        if (voiceDownloadBtnInline) {
            voiceDownloadBtnInline.addEventListener('click', downloadAudioInline);
        }
    }

    // 更新字符计数
    function updateCharCountInline() {
        if (voiceTextInputInline && voiceCharCountInline) {
            voiceCharCountInline.textContent = voiceTextInputInline.value.length;
        }
    }

    // 更新状态
    function updateStatusInline(status, message) {
        if (!voiceStatusInline || !voiceStatusTextInline) return;

        voiceStatusInline.className = 'voice-status-inline';
        if (status === 'loading') {
            voiceStatusInline.classList.add('loading');
        } else if (status === 'error') {
            voiceStatusInline.classList.add('error');
        }
        voiceStatusTextInline.textContent = message;
    }

    // 生成语音
    async function generateVoiceInline() {
        if (isGenerating) return;

        const text = voiceTextInputInline?.value.trim();
        if (!text) {
            updateStatusInline('error', '请输入文本');
            return;
        }

        isGenerating = true;
        voiceGenerateBtnInline.disabled = true;
        updateStatusInline('loading', '正在生成语音...');
        
        // 隐藏播放器
        if (voicePlayerInline) {
            voicePlayerInline.style.display = 'none';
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
            console.log('=== Audio Debug Info ===');
            console.log('Response Content-Type:', contentType);
            
            let audioBlob;
            
            // 判断是JSON还是直接的音频数据
            if (contentType && contentType.includes('application/json')) {
                // 如果是JSON，解析并解码base64
                const jsonData = await response.json();
                console.log('Received JSON response');
                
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
            console.log('Audio URL created:', audioUrl);
            
            // 清理旧音频
            if (currentAudio) {
                try {
                    currentAudio.pause();
                    if (currentAudio.src && currentAudio.src.startsWith('blob:')) {
                        URL.revokeObjectURL(currentAudio.src);
                    }
                } catch (e) {
                    console.warn('Error cleaning up old audio:', e);
                }
                currentAudio = null;
            }
            
            // 创建新音频对象
            currentAudio = new Audio();
            currentAudio.preload = 'auto';
            
            // 设置音频源
            currentAudio.src = audioUrl;
            console.log('Audio src set, starting load...');
            
            // 创建加载Promise
            const loadPromise = new Promise((resolve, reject) => {
                let resolved = false;
                
                const cleanup = () => {
                    currentAudio.removeEventListener('canplaythrough', onCanPlay);
                    currentAudio.removeEventListener('loadeddata', onLoadedData);
                    currentAudio.removeEventListener('error', onError);
                };
                
                const onCanPlay = () => {
                    if (!resolved) {
                        resolved = true;
                        cleanup();
                        console.log('Audio can play through');
                        resolve();
                    }
                };
                
                const onLoadedData = () => {
                    if (!resolved) {
                        resolved = true;
                        cleanup();
                        console.log('Audio data loaded');
                        resolve();
                    }
                };
                
                const onError = (e) => {
                    if (!resolved) {
                        resolved = true;
                        cleanup();
                        console.error('Audio load error event:', e);
                        reject(new Error('音频加载失败'));
                    }
                };
                
                currentAudio.addEventListener('canplaythrough', onCanPlay);
                currentAudio.addEventListener('loadeddata', onLoadedData);
                currentAudio.addEventListener('error', onError);
            });
            
            // 添加ended事件监听
            currentAudio.addEventListener('ended', () => {
                console.log('Audio playback ended');
                stopWaveformInline();
                updatePlayButtonInline(false);
            });
            
            // 开始加载
            try {
                currentAudio.load();
                
                // 等待加载完成，设置超时
                await Promise.race([
                    loadPromise,
                    new Promise((_, reject) => 
                        setTimeout(() => reject(new Error('音频加载超时(10秒)')), 10000)
                    )
                ]);
                
                console.log('Audio loaded successfully, duration:', currentAudio.duration);
            } catch (loadError) {
                console.error('Audio load error:', loadError);
                // 清理失败的音频
                if (currentAudio) {
                    try {
                        URL.revokeObjectURL(audioUrl);
                    } catch (e) {}
                    currentAudio = null;
                }
                throw new Error(`音频加载失败: ${loadError.message}`);
            }

            // 显示播放器
            if (voicePlayerInline) {
                voicePlayerInline.style.display = 'block';
            }
            
            updateStatusInline('success', '生成成功！点击播放按钮收听');
            
        } catch (error) {
            console.error('语音生成失败:', error);
            updateStatusInline('error', '生成失败，请检查后端服务');
        } finally {
            isGenerating = false;
            voiceGenerateBtnInline.disabled = false;
        }
    }

    // 切换播放/暂停
    async function togglePlayInline() {
        if (!currentAudio) {
            updateStatusInline('error', '请先生成语音');
            return;
        }

        try {
            if (currentAudio.paused) {
                await currentAudio.play();
                startWaveformInline();
                updatePlayButtonInline(true);
                updateStatusInline('success', '正在播放...');
            } else {
                currentAudio.pause();
                stopWaveformInline();
                updatePlayButtonInline(false);
                updateStatusInline('success', '已暂停');
            }
        } catch (error) {
            console.error('播放错误:', error);
            updateStatusInline('error', '播放失败: ' + error.message);
        }
    }

    // 更新播放按钮图标
    function updatePlayButtonInline(isPlaying) {
        if (!voicePlayBtnInline) return;

        const svg = voicePlayBtnInline.querySelector('svg');
        if (isPlaying) {
            svg.innerHTML = '<rect x="6" y="4" width="5" height="16" fill="currentColor"/><rect x="13" y="4" width="5" height="16" fill="currentColor"/>';
        } else {
            svg.innerHTML = '<polygon points="5,3 19,12 5,21" fill="currentColor"/>';
        }
    }

    // 开始波形动画
    function startWaveformInline() {
        if (voiceWaveformInline) {
            voiceWaveformInline.classList.add('playing');
            voiceWaveformInline.classList.remove('paused');
        }
    }

    // 停止波形动画
    function stopWaveformInline() {
        if (voiceWaveformInline) {
            voiceWaveformInline.classList.remove('playing');
            voiceWaveformInline.classList.add('paused');
        }
    }

    // 下载音频
    function downloadAudioInline() {
        if (!currentAudio || !currentAudio.src) return;

        const link = document.createElement('a');
        link.href = currentAudio.src;
        link.download = `furina_voice_${Date.now()}.wav`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        updateStatusInline('success', '下载完成');
    }

    // 页面加载完成后初始化
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
