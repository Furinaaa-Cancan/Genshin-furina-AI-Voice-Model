/**
 * 芙宁娜AI对话模块
 */

// API配置
const CHAT_API_BASE = 'http://127.0.0.1:8000';

// 状态
let isProcessing = false;
let lastUserMessage = '';
let messageCount = 1;
let responseTimes = [];

// 参数配置
const chatParams = {
    model: 'qwen2.5:3b',
    temperature: 0.8,
    top_p: 0.9,
    top_k: 40,
    num_predict: 100,  // 平衡长度和速度（80太短会截断，150太长）
    repeat_penalty: 1.1,
    num_ctx: 2048
};

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    initChatModule();
});

// 延迟初始化，确保所有元素加载完成
window.addEventListener('load', function() {
    initChatModule();
});

function initChatModule() {
    const chatMessagesArea = document.getElementById('chatMessagesArea');
    const chatInput = document.getElementById('chatInput');
    const sendMessageBtn = document.getElementById('sendMessageBtn');
    
    if (!chatInput || !sendMessageBtn) {
        console.log('聊天模块：元素未找到，等待加载...');
        return;
    }
    
    console.log('✓ 聊天模块已初始化');

    // 移除旧的事件监听器（如果有）
    const newSendBtn = sendMessageBtn.cloneNode(true);
    sendMessageBtn.parentNode.replaceChild(newSendBtn, sendMessageBtn);
    
    // 绑定点击事件
    newSendBtn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        console.log('发送按钮被点击');
        sendMessage();
    });
    
    // 绑定回车事件
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            console.log('按下回车键');
            sendMessage();
        }
    });

    // 自动调整textarea高度
    chatInput.addEventListener('input', autoResizeTextarea);
    
    // 绑定快速回复按钮
    const quickReplyButtons = document.querySelectorAll('.quick-reply-btn');
    quickReplyButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const text = this.getAttribute('data-text');
            if (text) {
                chatInput.value = text;
                sendMessage();
            }
        });
    });
    
    // 绑定参数控制
    initParamControls();
    
    // 绑定快捷操作
    initQuickActions();
    
    // 测试按钮是否可点击
    console.log('发送按钮状态:', {
        disabled: newSendBtn.disabled,
        display: window.getComputedStyle(newSendBtn).display,
        pointerEvents: window.getComputedStyle(newSendBtn).pointerEvents
    });
    console.log('✓ 快速回复按钮已绑定:', quickReplyButtons.length);
    console.log('✓ 参数控制面板已初始化');
}

// 初始化参数控制
function initParamControls() {
    // 切换面板按钮
    const toggleBtn = document.getElementById('toggleParams');
    const panel = document.getElementById('chatControlPanel');
    
    if (toggleBtn && panel) {
        toggleBtn.addEventListener('click', () => {
            panel.classList.toggle('active');
        });
    }
    
    // 模型选择
    const modelSelect = document.getElementById('modelSelect');
    if (modelSelect) {
        modelSelect.addEventListener('change', (e) => {
            chatParams.model = e.target.value;
            console.log('✓ 已切换模型:', e.target.value);
        });
    }
    
    // 参数滑块映射
    const paramSliders = {
        temperature: {
            slider: document.getElementById('temperature'),
            value: document.getElementById('tempValue'),
            param: 'temperature',
            formatter: (v) => parseFloat(v)
        },
        topP: {
            slider: document.getElementById('topP'),
            value: document.getElementById('topPValue'),
            param: 'top_p',
            formatter: (v) => parseFloat(v)
        },
        topK: {
            slider: document.getElementById('topK'),
            value: document.getElementById('topKValue'),
            param: 'top_k',
            formatter: (v) => parseInt(v)
        },
        maxTokens: {
            slider: document.getElementById('maxTokens'),
            value: document.getElementById('maxTokensValue'),
            param: 'num_predict',
            formatter: (v) => parseInt(v)
        },
        repeatPenalty: {
            slider: document.getElementById('repeatPenalty'),
            value: document.getElementById('repeatPenaltyValue'),
            param: 'repeat_penalty',
            formatter: (v) => parseFloat(v)
        },
        contextLen: {
            slider: document.getElementById('contextLen'),
            value: document.getElementById('contextLenValue'),
            param: 'num_ctx',
            formatter: (v) => parseInt(v)
        }
    };
    
    // 绑定所有滑块
    Object.keys(paramSliders).forEach(key => {
        const config = paramSliders[key];
        if (config.slider && config.value) {
            config.slider.addEventListener('input', (e) => {
                const value = config.formatter(e.target.value);
                chatParams[config.param] = value;
                config.value.textContent = e.target.value;
            });
        }
    });
    
    // 预设模板
    document.querySelectorAll('[data-preset]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            loadPreset(e.target.dataset.preset);
        });
    });
    
    console.log('✓ 参数控制初始化完成，当前参数:', chatParams);
}

// 初始化快捷操作
function initQuickActions() {
    // 重新生成
    const regenerateBtn = document.getElementById('regenerateBtn');
    if (regenerateBtn) {
        regenerateBtn.addEventListener('click', regenerateLastMessage);
    }
    
    // 导出对话
    const exportBtn = document.getElementById('exportBtn');
    if (exportBtn) {
        exportBtn.addEventListener('click', exportChat);
    }
    
    // 清空对话
    const clearBtn = document.getElementById('clearBtn');
    if (clearBtn) {
        clearBtn.addEventListener('click', clearChat);
    }
}

// 加载预设模板 - 紧凑版3个预设
function loadPreset(preset) {
    const presets = {
        creative: { 
            temperature: 1.3, 
            top_p: 0.95, 
            top_k: 60,
            num_predict: 250,
            repeat_penalty: 1.05,
            num_ctx: 4096
        },
        balanced: { 
            temperature: 0.8, 
            top_p: 0.9, 
            top_k: 40,
            num_predict: 150,
            repeat_penalty: 1.1,
            num_ctx: 2048
        },
        precise: { 
            temperature: 0.3, 
            top_p: 0.7, 
            top_k: 20,
            num_predict: 100,
            repeat_penalty: 1.2,
            num_ctx: 2048
        }
    };
    
    const params = presets[preset];
    if (!params) return;
    
    // 更新参数
    Object.assign(chatParams, params);
    
    // 更新所有滑块
    const updates = [
        { slider: 'temperature', value: 'tempValue', val: params.temperature },
        { slider: 'topP', value: 'topPValue', val: params.top_p },
        { slider: 'topK', value: 'topKValue', val: params.top_k },
        { slider: 'maxTokens', value: 'maxTokensValue', val: params.num_predict },
        { slider: 'repeatPenalty', value: 'repeatPenaltyValue', val: params.repeat_penalty },
        { slider: 'contextLen', value: 'contextLenValue', val: params.num_ctx }
    ];
    
    updates.forEach(({ slider, value, val }) => {
        const sliderEl = document.getElementById(slider);
        const valueEl = document.getElementById(value);
        if (sliderEl && valueEl) {
            sliderEl.value = val;
            valueEl.textContent = val;
        }
    });
    
    console.log(`✓ 已加载预设: ${preset}`, chatParams);
}

// 重新生成最后一条消息
async function regenerateLastMessage() {
    if (!lastUserMessage || isProcessing) return;
    
    // 移除最后的AI回复
    const messages = document.querySelectorAll('.message-item.furina-message:not(.typing-message)');
    if (messages.length > 1) {
        messages[messages.length - 1].remove();
    }
    
    // 重新发送
    const chatInput = document.getElementById('chatInput');
    chatInput.value = lastUserMessage;
    await sendMessage();
}

// 导出对话
function exportChat() {
    const messages = Array.from(document.querySelectorAll('.message-item')).map(msg => {
        const isUser = msg.classList.contains('user-message');
        const content = msg.querySelector('.message-bubble p')?.textContent || '';
        const time = msg.querySelector('.message-time')?.textContent || '';
        const author = isUser ? '你' : '芙宁娜';
        return `[${time}] ${author}: ${content}`;
    }).join('\n\n');
    
    const blob = new Blob([messages], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `furina-chat-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    
    console.log('✓ 对话已导出');
}

// 清空对话
function clearChat() {
    if (!confirm('确定要清空所有对话吗？')) return;
    
    const chatMessagesArea = document.getElementById('chatMessagesArea');
    if (!chatMessagesArea) return;
    
    // 保留欢迎消息
    const welcomeMsg = chatMessagesArea.querySelector('.welcome-message');
    const firstMsg = chatMessagesArea.querySelector('.message-item:first-of-type');
    
    chatMessagesArea.innerHTML = '';
    if (welcomeMsg) chatMessagesArea.appendChild(welcomeMsg);
    if (firstMsg) chatMessagesArea.appendChild(firstMsg);
    
    // 重置统计
    messageCount = 1;
    responseTimes = [];
    updateStats();
    
    console.log('✓ 对话已清空');
}

// 更新统计信息
function updateStats(responseTime = null) {
    if (responseTime) {
        responseTimes.push(parseFloat(responseTime));
    }
    
    const statMessages = document.getElementById('statMessages');
    const statResponseTime = document.getElementById('statResponseTime');
    
    if (statMessages) {
        statMessages.textContent = messageCount;
    }
    
    if (statResponseTime && responseTimes.length > 0) {
        const avg = (responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length).toFixed(2);
        statResponseTime.textContent = `${avg}s`;
    }
}

// 自动调整输入框高度
function autoResizeTextarea() {
    const chatInput = document.getElementById('chatInput');
    if (!chatInput) return;
    chatInput.style.height = 'auto';
    chatInput.style.height = Math.min(chatInput.scrollHeight, 120) + 'px';
}

// 发送消息
async function sendMessage() {
    // 动态获取元素
    const chatInput = document.getElementById('chatInput');
    const sendMessageBtn = document.getElementById('sendMessageBtn');
    const chatMessagesArea = document.getElementById('chatMessagesArea');
    
    if (!chatInput || !sendMessageBtn || !chatMessagesArea) {
        console.error('聊天元素未找到');
        return;
    }
    
    const message = chatInput.value.trim();
    
    console.log('发送消息:', message);
    
    if (!message || isProcessing) {
        console.log('消息为空或正在处理中');
        return;
    }

    // 保存用户消息（用于重新生成）
    lastUserMessage = message;

    // 禁用输入
    isProcessing = true;
    sendMessageBtn.disabled = true;
    chatInput.disabled = true;

    // 显示用户消息
    addMessage('user', message);
    chatInput.value = '';
    chatInput.style.height = 'auto';

    // 显示输入中提示
    showTypingIndicator();
    
    const startTime = Date.now();

    try {
        console.log('发送API请求（参数）:', chatParams);
        const response = await fetch(`${CHAT_API_BASE}/api/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ 
                message,
                options: chatParams  // 发送参数
            }),
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('收到回复:', data);
        
        // 隐藏输入中提示
        hideTypingIndicator();
        
        // 计算响应时间
        const responseTime = ((Date.now() - startTime) / 1000).toFixed(2);
        console.log('响应时间:', responseTime);

        // 显示芙宁娜回复
        addMessage('furina', data.response, data.audio_base64);
        
        // 更新统计
        messageCount++;
        updateStats(responseTime);

    } catch (error) {
        hideTypingIndicator();
        console.error('发送消息失败:', error);
        addMessage('furina', '抱歉，本神现在有点忙...请稍后再试呐～');
    } finally {
        // 恢复输入
        isProcessing = false;
        sendMessageBtn.disabled = false;
        chatInput.disabled = false;
        chatInput.focus();
    }
}

// 添加消息到聊天区域
function addMessage(sender, text, audioBase64 = null) {
    const chatMessagesArea = document.getElementById('chatMessagesArea');
    if (!chatMessagesArea) {
        console.error('消息区域未找到');
        return;
    }
    
    const messageItem = document.createElement('div');
    messageItem.className = `message-item ${sender === 'user' ? 'user-message' : 'furina-message'}`;

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = sender === 'user' ? '👤' : '🌊';

    const bubble = document.createElement('div');
    bubble.className = 'message-bubble';

    const textP = document.createElement('p');
    textP.textContent = text;
    bubble.appendChild(textP);

    // 添加音频播放器
    if (audioBase64) {
        const audioDiv = document.createElement('div');
        audioDiv.className = 'message-audio';
        const audio = document.createElement('audio');
        audio.controls = true;
        
        // 尝试多种音频格式
        audio.src = `data:audio/wav;base64,${audioBase64}`;
        
        // 添加错误处理
        audio.onerror = function() {
            console.error('音频加载失败，尝试其他格式');
            audio.src = `data:audio/mp3;base64,${audioBase64}`;
        };
        
        audioDiv.appendChild(audio);
        bubble.appendChild(audioDiv);

        // 自动播放，带更好的错误处理
        setTimeout(() => {
            audio.play().then(() => {
                console.log('✓ 音频自动播放成功');
            }).catch(e => {
                console.warn('⚠️ 自动播放失败:', e.message);
                console.log('💡 请点击播放按钮手动播放');
                
                // 添加视觉提示
                audioDiv.style.border = '2px solid #667eea';
                audioDiv.style.borderRadius = '8px';
                audioDiv.style.padding = '8px';
                audioDiv.style.animation = 'pulse 1s ease-in-out 3';
            });
        }, 100);
    }

    const time = document.createElement('span');
    time.className = 'message-time';
    time.textContent = getCurrentTime();
    bubble.appendChild(time);

    messageItem.appendChild(avatar);
    messageItem.appendChild(bubble);

    chatMessagesArea.appendChild(messageItem);
    scrollToBottom();
}

// 显示输入中提示
function showTypingIndicator() {
    const chatMessagesArea = document.getElementById('chatMessagesArea');
    if (!chatMessagesArea) return;
    
    // 移除旧的提示
    hideTypingIndicator();

    const messageItem = document.createElement('div');
    messageItem.className = 'message-item furina-message typing-message';
    messageItem.id = 'typingIndicator';

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = '🌊';

    const indicator = document.createElement('div');
    indicator.className = 'typing-indicator';
    indicator.innerHTML = '<span></span><span></span><span></span>';

    messageItem.appendChild(avatar);
    messageItem.appendChild(indicator);
    chatMessagesArea.appendChild(messageItem);
    scrollToBottom();
}

// 隐藏输入中提示
function hideTypingIndicator() {
    const indicator = document.getElementById('typingIndicator');
    if (indicator) {
        indicator.remove();
    }
}

// 滚动到底部
function scrollToBottom() {
    const chatMessagesArea = document.getElementById('chatMessagesArea');
    if (!chatMessagesArea) return;
    chatMessagesArea.scrollTop = chatMessagesArea.scrollHeight;
}

// 获取当前时间
function getCurrentTime() {
    const now = new Date();
    return now.toLocaleTimeString('zh-CN', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
}

// 检测后端连接状态
async function checkBackendStatus() {
    try {
        const response = await fetch(`${CHAT_API_BASE}/`);
        if (response.ok) {
            console.log('✓ 后端服务连接成功');
            return true;
        }
    } catch (error) {
        console.warn('⚠️ 后端服务连接失败:', error.message);
        return false;
    }
}

// 页面加载时检查连接
if (chatInput && sendMessageBtn) {
    checkBackendStatus();
}
