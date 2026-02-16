/**
 * 语音模块 - 精美优雅版
 * 控制逻辑
 */

class VoiceElegant {
  constructor() {
    this.init();
  }
  
  init() {
    this.elements = {
      textInput: document.getElementById('voiceTextInputElegant'),
      charCount: document.getElementById('voiceCharCountElegant'),
      generateBtn: document.getElementById('voiceGenerateBtnElegant'),
      presetBtns: document.querySelectorAll('.voice-preset-btn'),
      status: document.getElementById('voiceStatusElegant'),
      loading: document.getElementById('voiceLoadingElegant'),
      error: document.getElementById('voiceErrorElegant'),
      player: document.getElementById('voicePlayerElegant'),
      audio: document.getElementById('voiceAudioElegant'),
      playBtn: document.getElementById('voicePlayBtnElegant'),
      progressBar: document.getElementById('voiceProgressBarElegant'),
      progressFill: document.getElementById('voiceProgressFillElegant'),
      time: document.getElementById('voiceTimeElegant'),
      waveform: document.getElementById('voiceWaveformElegant')
    };
    
    this.setupEventListeners();
    console.log('%c🎵 Voice Elegant 已初始化', 
      'background: linear-gradient(135deg, #8B5CF6, #5B9FD8); color: white; padding: 8px 16px; border-radius: 4px; font-weight: bold;'
    );
  }
  
  setupEventListeners() {
    // 文本输入
    if (this.elements.textInput) {
      this.elements.textInput.addEventListener('input', () => {
        this.updateCharCount();
      });
    }
    
    // 预设按钮
    this.elements.presetBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const text = btn.getAttribute('data-text');
        if (this.elements.textInput) {
          this.elements.textInput.value = text;
          this.updateCharCount();
        }
      });
    });
    
    // 生成按钮
    if (this.elements.generateBtn) {
      this.elements.generateBtn.addEventListener('click', () => {
        this.generateVoice();
      });
    }
    
    // 播放按钮
    if (this.elements.playBtn) {
      this.elements.playBtn.addEventListener('click', () => {
        this.togglePlay();
      });
    }
    
    // 进度条点击
    if (this.elements.progressBar) {
      this.elements.progressBar.addEventListener('click', (e) => {
        this.seek(e);
      });
    }
    
    // 音频事件
    if (this.elements.audio) {
      this.elements.audio.addEventListener('timeupdate', () => {
        this.updateProgress();
      });
      
      this.elements.audio.addEventListener('ended', () => {
        this.onAudioEnded();
      });
      
      this.elements.audio.addEventListener('play', () => {
        this.animateWaveform(true);
      });
      
      this.elements.audio.addEventListener('pause', () => {
        this.animateWaveform(false);
      });
    }
  }
  
  updateCharCount() {
    const count = this.elements.textInput.value.length;
    if (this.elements.charCount) {
      this.elements.charCount.textContent = count;
    }
  }
  
  async generateVoice() {
    const text = this.elements.textInput.value.trim();
    
    if (!text) {
      this.showError('请输入文本');
      return;
    }
    
    // 显示加载状态
    this.setLoading(true);
    this.hideError();
    this.hidePlayer();
    
    try {
      const response = await fetch('http://localhost:5001/api/generate_voice', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text })
      });
      
      if (!response.ok) {
        throw new Error('语音生成失败');
      }
      
      const blob = await response.blob();
      const audioUrl = URL.createObjectURL(blob);
      
      // 设置音频
      this.elements.audio.src = audioUrl;
      
      // 显示播放器
      this.showPlayer();
      this.setLoading(false);
      this.updateStatus('生成成功', 'success');
      
    } catch (error) {
      console.error('语音生成错误:', error);
      this.showError('语音生成失败，请检查后端服务是否运行');
      this.setLoading(false);
      this.updateStatus('生成失败', 'error');
    }
  }
  
  togglePlay() {
    if (this.elements.audio.paused) {
      this.elements.audio.play();
      this.updatePlayButton(true);
    } else {
      this.elements.audio.pause();
      this.updatePlayButton(false);
    }
  }
  
  updatePlayButton(isPlaying) {
    const svg = this.elements.playBtn.querySelector('svg');
    if (isPlaying) {
      svg.innerHTML = '<rect x="6" y="4" width="4" height="16" fill="currentColor"/><rect x="14" y="4" width="4" height="16" fill="currentColor"/>';
    } else {
      svg.innerHTML = '<polygon points="6,4 20,12 6,20" fill="currentColor"/>';
    }
  }
  
  updateProgress() {
    if (!this.elements.audio.duration) return;
    
    const percent = (this.elements.audio.currentTime / this.elements.audio.duration) * 100;
    this.elements.progressFill.style.width = percent + '%';
    
    // 更新时间显示
    const currentMin = Math.floor(this.elements.audio.currentTime / 60);
    const currentSec = Math.floor(this.elements.audio.currentTime % 60);
    this.elements.time.textContent = `${currentMin}:${currentSec.toString().padStart(2, '0')}`;
  }
  
  seek(e) {
    if (!this.elements.audio.duration) return;
    
    const rect = this.elements.progressBar.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    this.elements.audio.currentTime = percent * this.elements.audio.duration;
  }
  
  onAudioEnded() {
    this.updatePlayButton(false);
    this.animateWaveform(false);
    this.elements.progressFill.style.width = '0%';
    this.elements.time.textContent = '0:00';
  }
  
  animateWaveform(isPlaying) {
    const bars = this.elements.waveform.querySelectorAll('.voice-wave-bar');
    
    if (isPlaying) {
      bars.forEach((bar, index) => {
        const animate = () => {
          const randomHeight = 20 + Math.random() * 30;
          bar.style.height = randomHeight + 'px';
          bar.style.transition = 'height 0.15s ease';
        };
        
        bar.animationInterval = setInterval(animate, 150 + index * 20);
      });
    } else {
      bars.forEach((bar, index) => {
        if (bar.animationInterval) {
          clearInterval(bar.animationInterval);
        }
        const baseHeights = [20, 35, 28, 42, 30, 38, 25, 45, 32, 40, 28, 36];
        bar.style.height = baseHeights[index] + 'px';
      });
    }
  }
  
  setLoading(isLoading) {
    if (isLoading) {
      this.elements.loading.style.display = 'flex';
      this.elements.generateBtn.disabled = true;
      this.elements.generateBtn.style.opacity = '0.5';
    } else {
      this.elements.loading.style.display = 'none';
      this.elements.generateBtn.disabled = false;
      this.elements.generateBtn.style.opacity = '1';
    }
  }
  
  showPlayer() {
    this.elements.player.style.display = 'block';
  }
  
  hidePlayer() {
    this.elements.player.style.display = 'none';
  }
  
  showError(message) {
    this.elements.error.textContent = message;
    this.elements.error.style.display = 'block';
  }
  
  hideError() {
    this.elements.error.style.display = 'none';
  }
  
  updateStatus(text, type = 'success') {
    const statusText = this.elements.status.querySelector('span:last-child');
    if (statusText) {
      statusText.textContent = text;
    }
    
    // 更新颜色
    if (type === 'success') {
      this.elements.status.style.background = 'rgba(34, 197, 94, 0.1)';
      this.elements.status.style.borderColor = 'rgba(34, 197, 94, 0.2)';
      this.elements.status.style.color = 'rgba(34, 197, 94, 1)';
    } else if (type === 'error') {
      this.elements.status.style.background = 'rgba(239, 68, 68, 0.1)';
      this.elements.status.style.borderColor = 'rgba(239, 68, 68, 0.2)';
      this.elements.status.style.color = 'rgba(239, 68, 68, 1)';
    }
  }
}

// 自动初始化
function initVoiceElegant() {
  if (document.getElementById('voiceTextInputElegant')) {
    window.voiceElegant = new VoiceElegant();
  }
}

// 尝试立即初始化，如果失败则等待DOMContentLoaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initVoiceElegant);
} else {
  // DOM已经ready，立即初始化
  initVoiceElegant();
}
