/**
 * 芙宁娜语音生成小部件
 * 可以集成到任何网页中
 */

class FurinaVoiceWidget {
    constructor(options = {}) {
        this.apiBase = options.apiBase || 'http://localhost:5000/api';
        this.container = options.container || document.body;
        this.theme = options.theme || 'light';
        
        this.init();
    }

    init() {
        this.createWidget();
        this.bindEvents();
        this.checkHealth();
        this.loadPresets();
    }

    createWidget() {
        const widgetHTML = `
            <div class="furina-voice-widget" data-theme="${this.theme}">
                <div class="fvw-header">
                    <div class="fvw-avatar">🎭</div>
                    <h3>芙宁娜语音生成器</h3>
                    <button class="fvw-toggle" id="fvw-toggle">🔽</button>
                </div>
                <div class="fvw-content" id="fvw-content">
                    <div class="fvw-status" id="fvw-status">检查服务状态中...</div>
                    
                    <div class="fvw-input-group">
                        <textarea 
                            id="fvw-text-input" 
                            placeholder="输入要生成的文本..."
                            maxlength="200"
                            rows="3"
                        ></textarea>
                        <div class="fvw-char-count">
                            <span id="fvw-char-count">0</span>/200
                        </div>
                    </div>

                    <div class="fvw-presets" id="fvw-presets">
                        <!-- 预设按钮 -->
                    </div>

                    <button class="fvw-generate-btn" id="fvw-generate-btn" disabled>
                        🎵 生成语音
                    </button>

                    <div class="fvw-loading" id="fvw-loading">
                        <div class="fvw-spinner"></div>
                        <span>生成中...</span>
                    </div>

                    <div class="fvw-result" id="fvw-result">
                        <audio controls id="fvw-audio-player"></audio>
                        <button class="fvw-download-btn" id="fvw-download-btn">下载</button>
                    </div>

                    <div class="fvw-error" id="fvw-error"></div>
                </div>
            </div>
        `;

        this.container.insertAdjacentHTML('beforeend', widgetHTML);
        this.addStyles();
    }

    addStyles() {
        if (document.getElementById('furina-voice-widget-styles')) return;

        const styles = `
            <style id="furina-voice-widget-styles">
                .furina-voice-widget {
                    position: fixed;
                    bottom: 20px;
                    right: 20px;
                    width: 350px;
                    background: white;
                    border-radius: 12px;
                    box-shadow: 0 8px 32px rgba(0,0,0,0.1);
                    border: 1px solid #e2e8f0;
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                    z-index: 10000;
                    font-size: 14px;
                }

                .furina-voice-widget[data-theme="dark"] {
                    background: #2d3748;
                    border-color: #4a5568;
                    color: white;
                }

                .fvw-header {
                    display: flex;
                    align-items: center;
                    padding: 12px 16px;
                    background: linear-gradient(45deg, #667eea, #764ba2);
                    color: white;
                    border-radius: 12px 12px 0 0;
                    cursor: pointer;
                }

                .fvw-avatar {
                    width: 24px;
                    height: 24px;
                    margin-right: 8px;
                    font-size: 16px;
                }

                .fvw-header h3 {
                    flex: 1;
                    margin: 0;
                    font-size: 14px;
                    font-weight: 600;
                }

                .fvw-toggle {
                    background: none;
                    border: none;
                    color: white;
                    cursor: pointer;
                    font-size: 12px;
                    padding: 4px;
                    border-radius: 4px;
                    transition: background 0.2s;
                }

                .fvw-toggle:hover {
                    background: rgba(255,255,255,0.1);
                }

                .fvw-content {
                    padding: 16px;
                    max-height: 400px;
                    overflow-y: auto;
                }

                .fvw-content.collapsed {
                    display: none;
                }

                .fvw-status {
                    padding: 8px 12px;
                    border-radius: 6px;
                    margin-bottom: 12px;
                    font-size: 12px;
                    text-align: center;
                }

                .fvw-status.online {
                    background: #c6f6d5;
                    color: #22543d;
                }

                .fvw-status.offline {
                    background: #fed7d7;
                    color: #c53030;
                }

                .fvw-input-group {
                    margin-bottom: 12px;
                }

                .fvw-input-group textarea {
                    width: 100%;
                    padding: 8px;
                    border: 1px solid #e2e8f0;
                    border-radius: 6px;
                    resize: none;
                    font-family: inherit;
                    font-size: 13px;
                }

                .fvw-char-count {
                    text-align: right;
                    font-size: 11px;
                    color: #a0aec0;
                    margin-top: 4px;
                }

                .fvw-presets {
                    margin-bottom: 12px;
                }

                .fvw-preset-btn {
                    display: block;
                    width: 100%;
                    background: #f7fafc;
                    border: 1px solid #e2e8f0;
                    padding: 6px 8px;
                    margin: 4px 0;
                    border-radius: 4px;
                    cursor: pointer;
                    font-size: 11px;
                    text-align: left;
                    transition: all 0.2s;
                }

                .fvw-preset-btn:hover {
                    background: #667eea;
                    color: white;
                }

                .fvw-generate-btn {
                    width: 100%;
                    background: linear-gradient(45deg, #667eea, #764ba2);
                    color: white;
                    border: none;
                    padding: 10px;
                    border-radius: 6px;
                    cursor: pointer;
                    font-weight: 600;
                    margin-bottom: 12px;
                    transition: all 0.2s;
                }

                .fvw-generate-btn:disabled {
                    background: #a0aec0;
                    cursor: not-allowed;
                }

                .fvw-loading {
                    display: none;
                    text-align: center;
                    padding: 12px;
                }

                .fvw-loading.show {
                    display: block;
                }

                .fvw-spinner {
                    width: 20px;
                    height: 20px;
                    border: 2px solid #f3f3f3;
                    border-top: 2px solid #667eea;
                    border-radius: 50%;
                    animation: fvw-spin 1s linear infinite;
                    margin: 0 auto 8px;
                }

                @keyframes fvw-spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }

                .fvw-result {
                    display: none;
                }

                .fvw-result.show {
                    display: block;
                }

                .fvw-result audio {
                    width: 100%;
                    margin-bottom: 8px;
                }

                .fvw-download-btn {
                    background: #48bb78;
                    color: white;
                    border: none;
                    padding: 6px 12px;
                    border-radius: 4px;
                    cursor: pointer;
                    font-size: 12px;
                }

                .fvw-error {
                    display: none;
                    background: #fed7d7;
                    color: #c53030;
                    padding: 8px;
                    border-radius: 4px;
                    font-size: 12px;
                    margin-top: 8px;
                }

                .fvw-error.show {
                    display: block;
                }
            </style>
        `;

        document.head.insertAdjacentHTML('beforeend', styles);
    }

    bindEvents() {
        const toggle = document.getElementById('fvw-toggle');
        const content = document.getElementById('fvw-content');
        const textInput = document.getElementById('fvw-text-input');
        const charCount = document.getElementById('fvw-char-count');
        const generateBtn = document.getElementById('fvw-generate-btn');
        const downloadBtn = document.getElementById('fvw-download-btn');

        // 折叠/展开
        toggle.addEventListener('click', () => {
            content.classList.toggle('collapsed');
            toggle.textContent = content.classList.contains('collapsed') ? '🔽' : '🔼';
        });

        // 字符计数
        textInput.addEventListener('input', () => {
            charCount.textContent = textInput.value.length;
        });

        // 生成语音
        generateBtn.addEventListener('click', () => this.generateVoice());

        // 下载音频
        downloadBtn.addEventListener('click', () => this.downloadAudio());
    }

    async checkHealth() {
        const status = document.getElementById('fvw-status');
        const generateBtn = document.getElementById('fvw-generate-btn');

        try {
            const response = await fetch(`${this.apiBase}/health`);
            const data = await response.json();

            if (data.status === 'ok' && data.model_loaded) {
                status.textContent = '🟢 服务已就绪';
                status.className = 'fvw-status online';
                generateBtn.disabled = false;
            } else {
                status.textContent = '🟡 服务启动中...';
                status.className = 'fvw-status offline';
                generateBtn.disabled = true;
            }
        } catch (err) {
            status.textContent = '🔴 服务离线';
            status.className = 'fvw-status offline';
            generateBtn.disabled = true;
        }
    }

    async loadPresets() {
        try {
            const response = await fetch(`${this.apiBase}/presets`);
            const data = await response.json();
            
            const presetsContainer = document.getElementById('fvw-presets');
            presetsContainer.innerHTML = '';
            
            // 只显示前3个预设
            data.presets.slice(0, 3).forEach(preset => {
                const btn = document.createElement('button');
                btn.className = 'fvw-preset-btn';
                btn.textContent = preset;
                btn.addEventListener('click', () => {
                    document.getElementById('fvw-text-input').value = preset;
                    document.getElementById('fvw-char-count').textContent = preset.length;
                });
                presetsContainer.appendChild(btn);
            });
        } catch (err) {
            console.error('加载预设失败:', err);
        }
    }

    async generateVoice() {
        const textInput = document.getElementById('fvw-text-input');
        const loading = document.getElementById('fvw-loading');
        const result = document.getElementById('fvw-result');
        const error = document.getElementById('fvw-error');
        const generateBtn = document.getElementById('fvw-generate-btn');

        const text = textInput.value.trim();
        if (!text) {
            this.showError('请输入文本');
            return;
        }

        generateBtn.disabled = true;
        loading.classList.add('show');
        result.classList.remove('show');
        error.classList.remove('show');

        try {
            const response = await fetch(`${this.apiBase}/generate_voice`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ text })
            });

            const data = await response.json();

            if (response.ok && data.success) {
                const audioBlob = this.base64ToBlob(data.audio_base64, 'audio/wav');
                const audioUrl = URL.createObjectURL(audioBlob);
                
                const audioPlayer = document.getElementById('fvw-audio-player');
                audioPlayer.src = audioUrl;
                this.currentAudioBlob = audioBlob;
                
                result.classList.add('show');
            } else {
                this.showError(data.error || '生成失败');
            }
        } catch (err) {
            this.showError('网络错误');
        } finally {
            loading.classList.remove('show');
            generateBtn.disabled = false;
        }
    }

    downloadAudio() {
        if (this.currentAudioBlob) {
            const url = URL.createObjectURL(this.currentAudioBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `furina_voice_${Date.now()}.wav`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }
    }

    showError(message) {
        const error = document.getElementById('fvw-error');
        error.textContent = message;
        error.classList.add('show');
    }

    base64ToBlob(base64, type) {
        const byteCharacters = atob(base64);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        return new Blob([byteArray], {type});
    }
}

// 自动初始化（如果页面包含了配置）
if (typeof FURINA_VOICE_CONFIG !== 'undefined') {
    new FurinaVoiceWidget(FURINA_VOICE_CONFIG);
}
