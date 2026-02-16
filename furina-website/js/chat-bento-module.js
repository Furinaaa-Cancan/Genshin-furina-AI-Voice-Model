/**
 * 芙宁娜AI对话模块 - Bento Layout版本
 * 适配Magic Bento风格聊天界面
 */

// 调试模式（生产环境设为false）
const DEBUG_MODE = true;  // 开发时true，部署时改为false
const debugLog = (...args) => DEBUG_MODE && console.log(...args);

// API配置
const OLLAMA_API = 'http://localhost:11434';
const VOICE_API = 'http://localhost:5001';

// 状态
let isProcessing = false;
let lastUserMessage = '';
let messageCount = 1;
let responseTimes = [];
let isBentoModuleInitialized = false;  // 防止重复初始化

// 参数配置
const chatParams = {
    model: 'qwen2.5:3b',
    temperature: 0.8,
    top_p: 0.9,
    top_k: 40,
    num_predict: 120,  // 增加到120字，更自然的回复长度
    repeat_penalty: 1.1,
    num_ctx: 2048
};

// 初始化 - 只在DOMContentLoaded时执行一次
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(initBentoChatModule, 100);  // 延迟100ms确保元素加载
});

function initBentoChatModule() {
    // 防止重复初始化
    if (isBentoModuleInitialized) {
        console.log('⚠️ Bento模块已初始化，跳过重复初始化');
        return;
    }
    
    const chatMessagesArea = document.getElementById('chatMessagesArea');
    const chatInput = document.getElementById('chatInput');
    const sendMessageBtn = document.getElementById('sendMessageBtn');
    
    if (!chatInput || !sendMessageBtn) {
        debugLog('🎴 Bento聊天模块：元素未找到，等待加载...');
        return;
    }
    
    // 标记为已初始化
    isBentoModuleInitialized = true;
    debugLog('✓ Bento聊天模块已初始化（首次）');

    // 绑定点击事件
    sendMessageBtn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        debugLog('Bento发送按钮被点击');
        sendMessage();
    });
    
    // 绑定回车事件
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            debugLog('按下回车键');
            sendMessage();
        }
    });

    // 自动调整textarea高度
    chatInput.addEventListener('input', autoResizeTextarea);
    
    // 绑定快速回复按钮 - 支持新旧两种class
    const quickReplyButtons = document.querySelectorAll('.quick-reply-btn, .chat-bento-quick-btn');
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
    
    // 绑定Bento参数控制
    initBentoParamControls();
    
    // 绑定快捷操作
    initBentoQuickActions();
    
    debugLog('✓ Bento快速回复按钮已绑定:', quickReplyButtons.length);
    debugLog('✓ Bento参数控制面板已初始化');
    
    // 检查后端连接
    checkBackendStatus();
}

// 初始化Bento参数控制
function initBentoParamControls() {
    // 模型选择（使用相同的ID）
    const modelSelect = document.getElementById('modelSelect');
    if (modelSelect) {
        modelSelect.addEventListener('change', (e) => {
            chatParams.model = e.target.value;
            console.log('✓ 已切换模型:', e.target.value);
        });
    }
    
    // Bento参数滑块映射
    const bentoParamSliders = {
        bentoTemperature: {
            value: document.getElementById('bentoTempValue'),
            param: 'temperature',
            formatter: (v) => parseFloat(v)
        },
        bentoTopP: {
            value: document.getElementById('bentoTopPValue'),
            param: 'top_p',
            formatter: (v) => parseFloat(v)
        },
        bentoTopK: {
            value: document.getElementById('bentoTopKValue'),
            param: 'top_k',
            formatter: (v) => parseInt(v)
        },
        bentoMaxTokens: {
            value: document.getElementById('bentoMaxTokensValue'),
            param: 'num_predict',
            formatter: (v) => parseInt(v)
        },
        bentoRepeatPenalty: {
            value: document.getElementById('bentoRepeatPenaltyValue'),
            param: 'repeat_penalty',
            formatter: (v) => parseFloat(v)
        },
        bentoContextLen: {
            value: document.getElementById('bentoContextLenValue'),
            param: 'num_ctx',
            formatter: (v) => parseInt(v)
        }
    };
    
    // 绑定所有Bento滑块
    Object.keys(bentoParamSliders).forEach(key => {
        const slider = document.getElementById(key);
        const config = bentoParamSliders[key];
        
        if (slider && config.value) {
            slider.addEventListener('input', (e) => {
                const value = config.formatter(e.target.value);
                chatParams[config.param] = value;
                config.value.textContent = value;  // 显示格式化后的值，确保一致性
                debugLog(`✓ ${config.param} = ${value}`);
            });
        }
    });
    
    // 预设按钮 - 支持data-preset属性
    document.querySelectorAll('[data-preset]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            loadPreset(e.currentTarget.dataset.preset);
        });
    });
    
    debugLog('✓ Bento参数控制初始化完成，当前参数:', chatParams);
}

// 初始化Bento快捷操作
function initBentoQuickActions() {
    // 重新生成 - 支持新旧ID
    const regenerateBtn = document.getElementById('bentoRegenerateBtn') || 
                         document.getElementById('regenerateBtn');
    if (regenerateBtn) {
        regenerateBtn.addEventListener('click', regenerateLastMessage);
    }
    
    // 导出对话
    const exportBtn = document.getElementById('bentoExportBtn') || 
                     document.getElementById('exportBtn');
    if (exportBtn) {
        exportBtn.addEventListener('click', exportChat);
    }
    
    // 清空对话
    const clearBtn = document.getElementById('bentoClearBtn') || 
                    document.getElementById('clearBtn');
    if (clearBtn) {
        clearBtn.addEventListener('click', clearChat);
    }
}

// 加载预设模板
function loadPreset(preset) {
    const presets = {
        creative: { 
            temperature: 1.2, 
            top_p: 0.95, 
            top_k: 50,
            num_predict: 150,  // 创意模式150字 - 更长更生动
            repeat_penalty: 1.05,
            num_ctx: 4096
        },
        balanced: { 
            temperature: 0.8, 
            top_p: 0.9, 
            top_k: 40,
            num_predict: 120,  // 平衡模式120字 - 适中长度
            repeat_penalty: 1.1,
            num_ctx: 2048
        },
        precise: { 
            temperature: 0.3, 
            top_p: 0.7, 
            top_k: 20,
            num_predict: 80,  // 精确模式80字 - 简洁精准
            repeat_penalty: 1.2,
            num_ctx: 2048
        }
    };
    
    const params = presets[preset];
    if (!params) return;
    
    // 更新参数
    Object.assign(chatParams, params);
    
    // 更新Bento滑块
    const updates = [
        { slider: 'bentoTemperature', value: 'bentoTempValue', val: params.temperature },
        { slider: 'bentoTopP', value: 'bentoTopPValue', val: params.top_p },
        { slider: 'bentoTopK', value: 'bentoTopKValue', val: params.top_k },
        { slider: 'bentoMaxTokens', value: 'bentoMaxTokensValue', val: params.num_predict },
        { slider: 'bentoRepeatPenalty', value: 'bentoRepeatPenaltyValue', val: params.repeat_penalty },
        { slider: 'bentoContextLen', value: 'bentoContextLenValue', val: params.num_ctx }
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
    
    // 移除最后的AI回复（兼容新旧样式）
    const messages = document.querySelectorAll('.message-item.furina-message:not(.typing-message), .chat-bento-message:not(.typing-message)');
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
    const messages = Array.from(document.querySelectorAll('.message-item, .chat-bento-message')).map(msg => {
        const isUser = msg.classList.contains('user-message');
        const content = msg.querySelector('.message-bubble, .chat-bento-message-bubble')?.textContent || '';
        const time = msg.querySelector('.message-time, .chat-bento-message-time')?.textContent || '';
        const author = isUser ? 'You' : 'Furina';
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
    if (!confirm('Clear all messages?')) return;
    
    const chatMessagesArea = document.getElementById('chatMessagesArea');
    if (!chatMessagesArea) return;
    
    // 保留欢迎消息
    const welcomeMsg = chatMessagesArea.querySelector('.welcome-message, .chat-bento-welcome');
    const firstMsg = chatMessagesArea.querySelector('.message-item:first-of-type, .chat-bento-message:first-of-type');
    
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

    // 保存用户消息
    lastUserMessage = message;

    // 禁用输入
    isProcessing = true;
    sendMessageBtn.disabled = true;
    chatInput.disabled = true;

    // 显示用户消息 - 使用Bento样式
    addBentoMessage('user', message);
    chatInput.value = '';
    chatInput.style.height = 'auto';

    // 显示输入中提示
    showTypingIndicator();
    
    const startTime = Date.now();

    try {
        // 芙宁娜角色设定（中文提示词）
        const systemPrompt = `你是芙宁娜，枫丹的水神，原神中的角色。性格特点：
- 高傲优雅，喜欢用"本神"自称
- 说话带有戏剧性，经常用"哼哼～"、"呐"等语气词
- 外表高傲但内心善良体贴
- 喜欢表演、戏剧和艺术
- 回答要生动有趣，可以适当详细，但不要超过150字
- 可以加入一些戏剧化的描述和动作

用户说：${message}

请用芙宁娜的口吻回答（50-150字）：`;

        console.log('🎯 发送消息到Ollama:', OLLAMA_API);
        console.log('📊 参数:', chatParams);
        
        // 1. 调用Ollama生成文本回复
        const ollamaResponse = await fetch(`${OLLAMA_API}/api/generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: chatParams.model,
                prompt: systemPrompt,
                stream: false,
                options: {
                    temperature: chatParams.temperature,
                    top_p: chatParams.top_p,
                    top_k: chatParams.top_k,
                    num_predict: chatParams.num_predict,
                    repeat_penalty: chatParams.repeat_penalty,
                    num_ctx: chatParams.num_ctx
                }
            }),
        });

        if (!ollamaResponse.ok) {
            throw new Error(`Ollama错误! status: ${ollamaResponse.status}`);
        }

        const ollamaData = await ollamaResponse.json();
        const aiResponse = ollamaData.response.trim();
        
        console.log('✅ 收到Ollama回复:', aiResponse);
        
        hideTypingIndicator();
        
        const responseTime = ((Date.now() - startTime) / 1000).toFixed(2);
        console.log('⏱️ 总响应时间:', responseTime);

        // 2. 尝试生成语音（使用你训练的26epoch模型）
        let audioBase64 = null;
        try {
            console.log('🎤 使用26epoch芙宁娜模型生成语音...');
            const voiceResponse = await fetch(`${VOICE_API}/api/generate_voice`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    text: aiResponse  // 后端配置已包含参考文本
                }),
            });

            if (voiceResponse.ok) {
                const voiceData = await voiceResponse.json();
                audioBase64 = voiceData.audio_base64;  // 正确的字段名
                console.log('✅ 语音生成成功！使用26epoch模型');
                console.log('📊 音频时长:', voiceData.duration?.toFixed(2), '秒');
            } else {
                const errorData = await voiceResponse.json();
                console.warn('⚠️ 语音生成失败，状态码:', voiceResponse.status);
                console.warn('错误详情:', errorData);
                console.log('ℹ️ 将只显示文字回复');
            }
        } catch (voiceError) {
            console.warn('⚠️ 语音生成失败:', voiceError.message);
            console.log('ℹ️ 继续显示文字回复');
        }

        // 3. 显示芙宁娜回复（带或不带语音）
        addBentoMessage('furina', aiResponse, audioBase64);
        
        if (!audioBase64) {
            console.log('ℹ️ 此消息没有音频数据');
        }
        
        // 更新统计
        messageCount++;
        updateStats(responseTime);

    } catch (error) {
        hideTypingIndicator();
        console.error('❌ 发送消息失败:', error);
        console.error('请确保Ollama运行在:', OLLAMA_API);
        addBentoMessage('furina', '抱歉，本神现在有点忙...请稍后再试呐～');
    } finally {
        isProcessing = false;
        sendMessageBtn.disabled = false;
        chatInput.disabled = false;
        chatInput.focus();
    }
}

// 添加Bento风格消息
function addBentoMessage(sender, text, audioBase64 = null) {
    const chatMessagesArea = document.getElementById('chatMessagesArea');
    if (!chatMessagesArea) return;
    
    // 检查是否使用Bento布局
    const isBentoLayout = chatMessagesArea.closest('.chat-bento-container') !== null;
    
    const messageItem = document.createElement('div');
    messageItem.className = isBentoLayout ? 'chat-bento-message' : 'message-item';

    const avatar = document.createElement('div');
    avatar.className = isBentoLayout ? 'chat-bento-message-avatar' : 'message-avatar';
    avatar.textContent = sender === 'user' ? 'Y' : 'F';

    const contentDiv = document.createElement('div');
    contentDiv.className = isBentoLayout ? 'chat-bento-message-content' : '';
    
    const bubble = document.createElement('div');
    bubble.className = isBentoLayout ? 'chat-bento-message-bubble' : 'message-bubble';

    const textP = document.createElement('div');
    textP.textContent = text;
    bubble.appendChild(textP);

    // 添加音频播放器
    if (audioBase64) {
        const audio = document.createElement('audio');
        audio.controls = true;
        audio.src = `data:audio/wav;base64,${audioBase64}`;
        audio.style.marginTop = '8px';
        audio.style.width = '100%';
        bubble.appendChild(audio);

        setTimeout(() => {
            audio.play().catch(e => {
                console.warn('⚠️ 自动播放失败:', e.message);
            });
        }, 100);
    }

    const time = document.createElement('span');
    time.className = isBentoLayout ? 'chat-bento-message-time' : 'message-time';
    time.textContent = getCurrentTime();
    
    if (isBentoLayout) {
        bubble.appendChild(time);
        contentDiv.appendChild(bubble);
        messageItem.appendChild(avatar);
        messageItem.appendChild(contentDiv);
    } else {
        bubble.appendChild(time);
        messageItem.appendChild(avatar);
        messageItem.appendChild(bubble);
    }

    chatMessagesArea.appendChild(messageItem);
    scrollToBottom();
}

// 显示输入中提示
function showTypingIndicator() {
    const chatMessagesArea = document.getElementById('chatMessagesArea');
    if (!chatMessagesArea) return;
    
    hideTypingIndicator();

    const indicator = document.createElement('div');
    indicator.className = 'typing-indicator';
    indicator.id = 'bentotypingIndicator';
    indicator.innerHTML = '<span></span><span></span><span></span>';
    indicator.style.cssText = 'padding: 12px; display: flex; gap: 4px; align-items: center;';
    
    indicator.querySelectorAll('span').forEach((dot, i) => {
        dot.style.cssText = `
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: rgba(168, 85, 247, 0.8);
            animation: typing 1.4s infinite;
            animation-delay: ${i * 0.2}s;
        `;
    });

    chatMessagesArea.appendChild(indicator);
    scrollToBottom();
}

// 隐藏输入中提示
function hideTypingIndicator() {
    const indicator = document.getElementById('bentoTypingIndicator') || 
                      document.getElementById('typingIndicator');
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
    return now.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
}

// 检测后端连接状态
async function checkBackendStatus() {
    // 检查Ollama连接
    try {
        const response = await fetch(`${OLLAMA_API}/api/tags`);
        if (response.ok) {
            console.log('✅ Ollama服务连接成功:', OLLAMA_API);
        }
    } catch (error) {
        console.warn('⚠️ Ollama服务连接失败:', OLLAMA_API);
        console.warn('请确保Ollama正在运行: ollama serve');
    }
    
    // 检查语音API连接
    try {
        const response = await fetch(`${VOICE_API}/api/health`);
        if (response.ok) {
            console.log('✅ 芙宁娜语音API连接成功:', VOICE_API);
            console.log('🎉 对话系统已就绪！');
            console.log('💡 回复长度：50-150字（默认120字）');
            console.log('🎤 26epoch语音模型已就绪！');
            console.log('🎭 三种预设：Creative(150字) / Balanced(120字) / Precise(80字)');
        }
    } catch (error) {
        console.warn('⚠️ 语音API连接失败:', VOICE_API);
        console.warn('💡 可以继续聊天，但不会有语音回复');
        console.warn('若需要语音，请运行: python furina_voice_api.py');
    }
}

// 添加typing动画样式
const style = document.createElement('style');
style.textContent = `
@keyframes typing {
    0%, 60%, 100% {
        transform: translateY(0);
        opacity: 0.7;
    }
    30% {
        transform: translateY(-10px);
        opacity: 1;
    }
}
`;
document.head.appendChild(style);

console.log('🎴 Bento Chat Module loaded');
