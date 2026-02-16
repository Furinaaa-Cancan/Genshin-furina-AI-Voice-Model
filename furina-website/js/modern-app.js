// ==========================================
// 芙宁娜 AI - 现代化交互脚本
// ==========================================

const API_BASE = 'http://localhost:5001/api';

// DOM 元素
const elements = {
    textInput: document.getElementById('textInput'),
    charCount: document.getElementById('charCount'),
    clearBtn: document.getElementById('clearBtn'),
    generateBtn: document.getElementById('generateBtn'),
    loadingState: document.getElementById('loadingState'),
    resultSection: document.getElementById('resultSection'),
    errorAlert: document.getElementById('errorAlert'),
    errorMessage: document.getElementById('errorMessage'),
    audioPlayer: document.getElementById('audioPlayer'),
    downloadBtn: document.getElementById('downloadBtn'),
    shareBtn: document.getElementById('shareBtn'),
    statusText: document.getElementById('statusText'),
    statusDot: document.querySelector('.status-dot'),
    presetChips: document.querySelectorAll('.preset-chip'),
    navbar: document.getElementById('navbar')
};

// 状态管理
let state = {
    currentAudioBlob: null,
    isGenerating: false,
    serviceStatus: 'checking'
};

// ========== 初始化 ==========
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    attachEventListeners();
});

function initializeApp() {
    checkServiceHealth();
    // 定期检查服务状态
    setInterval(checkServiceHealth, 30000);
    // 初始化滚动监听
    initScrollHandler();
}

// ========== 滚动处理 ==========
function initScrollHandler() {
    let lastScrollY = 0;
    let hasScrolled = false;
    
    window.addEventListener('scroll', () => {
        const currentScrollY = window.scrollY;
        
        // 向下滚动超过100px时显示导航栏
        if (currentScrollY > 100 && !hasScrolled) {
            hasScrolled = true;
            elements.navbar.classList.add('visible');
        }
        // 回到顶部时隐藏导航栏
        else if (currentScrollY < 100 && hasScrolled) {
            hasScrolled = false;
            elements.navbar.classList.remove('visible');
        }
        
        lastScrollY = currentScrollY;
    });
}

// ========== 事件监听器 ==========
function attachEventListeners() {
    // 文本输入
    elements.textInput.addEventListener('input', handleTextInput);
    
    // 清空按钮
    elements.clearBtn.addEventListener('click', clearInput);
    
    // 生成按钮
    elements.generateBtn.addEventListener('click', generateVoice);
    
    // 下载按钮
    elements.downloadBtn.addEventListener('click', downloadAudio);
    
    // 分享按钮
    elements.shareBtn.addEventListener('click', shareAudio);
    
    // 预设台词
    elements.presetChips.forEach(chip => {
        chip.addEventListener('click', () => {
            const text = chip.getAttribute('data-text');
            elements.textInput.value = text;
            handleTextInput();
            // 添加选中效果
            elements.presetChips.forEach(c => c.style.background = 'rgba(255, 255, 255, 0.03)');
            chip.style.background = 'rgba(59, 130, 246, 0.15)';
        });
    });
    
    // 回车键生成
    elements.textInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            generateVoice();
        }
    });
}

// ========== 文本输入处理 ==========
function handleTextInput() {
    const length = elements.textInput.value.length;
    elements.charCount.textContent = length;
    
    // 字符数颜色变化
    if (length > 200) {
        elements.charCount.style.color = 'var(--error)';
    } else if (length > 150) {
        elements.charCount.style.color = 'var(--primary-gold)';
    } else {
        elements.charCount.style.color = 'var(--text-muted)';
    }
}

// ========== 清空输入 ==========
function clearInput() {
    elements.textInput.value = '';
    handleTextInput();
    elements.presetChips.forEach(c => c.style.background = 'rgba(255, 255, 255, 0.03)');
    hideResult();
    hideError();
}

// ========== 检查服务状态 ==========
async function checkServiceHealth() {
    try {
        const response = await fetch(`${API_BASE}/health`);
        const data = await response.json();
        
        if (data.status === 'ok' && data.model_loaded) {
            updateServiceStatus('online', '服务就绪');
            elements.generateBtn.disabled = false;
        } else {
            updateServiceStatus('offline', '模型加载中...');
            elements.generateBtn.disabled = true;
        }
    } catch (error) {
        updateServiceStatus('offline', '服务离线');
        elements.generateBtn.disabled = true;
    }
}

function updateServiceStatus(status, text) {
    state.serviceStatus = status;
    elements.statusText.textContent = text;
    elements.statusDot.className = `status-dot ${status}`;
}

// ========== 生成语音 ==========
async function generateVoice() {
    const text = elements.textInput.value.trim();
    
    // 验证输入
    if (!text) {
        showError('请输入要生成的文本');
        return;
    }
    
    if (text.length > 200) {
        showError('文本长度不能超过200字');
        return;
    }
    
    if (state.isGenerating) {
        return;
    }
    
    // 显示加载状态
    state.isGenerating = true;
    elements.generateBtn.disabled = true;
    showLoading();
    hideResult();
    hideError();
    
    try {
        const response = await fetch(`${API_BASE}/generate_voice`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ text })
        });
        
        const data = await response.json();
        
        if (response.ok && data.success) {
            // 转换音频数据
            const audioBlob = base64ToBlob(data.audio_base64, 'audio/wav');
            const audioUrl = URL.createObjectURL(audioBlob);
            
            // 保存状态
            state.currentAudioBlob = audioBlob;
            state.currentText = text;
            
            // 设置音频播放器
            elements.audioPlayer.src = audioUrl;
            
            // 显示结果
            hideLoading();
            showResult();
            
            // 自动播放（可选）
            // elements.audioPlayer.play();
            
        } else {
            throw new Error(data.error || '生成失败');
        }
        
    } catch (error) {
        console.error('生成语音失败:', error);
        hideLoading();
        showError(error.message || '生成失败，请稍后重试');
    } finally {
        state.isGenerating = false;
        elements.generateBtn.disabled = false;
    }
}

// ========== 下载音频 ==========
function downloadAudio() {
    if (!state.currentAudioBlob) {
        showError('没有可下载的音频');
        return;
    }
    
    const url = URL.createObjectURL(state.currentAudioBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `furina_voice_${Date.now()}.wav`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    // 显示下载成功提示
    showToast('音频下载成功！');
}

// ========== 分享音频 ==========
async function shareAudio() {
    if (!state.currentAudioBlob) {
        showError('没有可分享的音频');
        return;
    }
    
    try {
        if (navigator.share) {
            const file = new File([state.currentAudioBlob], 'furina_voice.wav', {
                type: 'audio/wav'
            });
            
            await navigator.share({
                title: '芙宁娜语音',
                text: state.currentText || '来自芙宁娜AI的语音',
                files: [file]
            });
            
            showToast('分享成功！');
        } else {
            // 如果不支持分享API，复制链接
            copyToClipboard(window.location.href);
            showToast('链接已复制到剪贴板！');
        }
    } catch (error) {
        if (error.name !== 'AbortError') {
            console.error('分享失败:', error);
            showError('分享失败');
        }
    }
}

// ========== UI 状态控制 ==========
function showLoading() {
    elements.loadingState.classList.remove('hidden');
}

function hideLoading() {
    elements.loadingState.classList.add('hidden');
}

function showResult() {
    elements.resultSection.classList.remove('hidden');
}

function hideResult() {
    elements.resultSection.classList.add('hidden');
}

function showError(message) {
    elements.errorMessage.textContent = message;
    elements.errorAlert.classList.remove('hidden');
    
    // 3秒后自动隐藏
    setTimeout(() => {
        hideError();
    }, 5000);
}

function hideError() {
    elements.errorAlert.classList.add('hidden');
}

// ========== 工具函数 ==========
function base64ToBlob(base64, type) {
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type });
}

function copyToClipboard(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
}

function showToast(message) {
    // 创建简单的toast提示
    const toast = document.createElement('div');
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        top: 2rem;
        right: 2rem;
        background: rgba(16, 185, 129, 0.9);
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 12px;
        font-size: 0.875rem;
        font-weight: 500;
        z-index: 9999;
        animation: slideInRight 0.3s ease;
        backdrop-filter: blur(10px);
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 3000);
}

// 添加CSS动画
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ========== 键盘快捷键 ==========
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + K 聚焦输入框
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        elements.textInput.focus();
    }
    
    // Esc 清空输入
    if (e.key === 'Escape') {
        clearInput();
    }
});

console.log('🎭 芙宁娜 AI 语音生成器已就绪');
console.log('快捷键提示:');
console.log('- Ctrl/Cmd + K: 聚焦输入框');
console.log('- Ctrl/Cmd + Enter: 生成语音');
console.log('- Esc: 清空输入');
