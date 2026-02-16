// ==========================================
// 芙宁娜网站 - 增强版交互脚本
// ==========================================

(function() {
    'use strict';

    // ==========================================
    // AOS动画初始化（简化版）
    // ==========================================
    function initAOS() {
        const elements = document.querySelectorAll('[data-aos]');
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('aos-animate');
                    // 可选：动画后取消观察
                    // observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        elements.forEach(el => {
            observer.observe(el);
        });
    }

    // ==========================================
    // 导航栏功能
    // ==========================================
    const navbar = document.getElementById('navbar');
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    // 滚动时导航栏效果
    let lastScroll = 0;
    const scrollThreshold = 100;

    window.addEventListener('scroll', throttle(() => {
        const currentScroll = window.pageYOffset;

        // 添加滚动样式
        if (currentScroll > scrollThreshold) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // 隐藏/显示导航栏
        if (currentScroll > lastScroll && currentScroll > 500) {
            navbar.style.transform = 'translateY(-100%)';
        } else {
            navbar.style.transform = 'translateY(0)';
        }

        lastScroll = currentScroll;
        updateActiveLink();
    }, 100));

    // 移动端菜单切换
    navToggle?.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        
        const spans = navToggle.querySelectorAll('span');
        if (navMenu.classList.contains('active')) {
            spans[0].style.transform = 'rotate(45deg) translateY(10px)';
            spans[1].style.opacity = '0';
            spans[2].style.transform = 'rotate(-45deg) translateY(-10px)';
        } else {
            spans.forEach(span => {
                span.style.transform = '';
                span.style.opacity = '';
            });
        }
    });

    // 点击导航链接
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                const offsetTop = targetElement.offsetTop - 80;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }

            // 关闭移动菜单
            if (window.innerWidth <= 768) {
                navMenu.classList.remove('active');
                const spans = navToggle.querySelectorAll('span');
                spans.forEach(span => {
                    span.style.transform = '';
                    span.style.opacity = '';
                });
            }
        });
    });

    // 更新活动链接
    function updateActiveLink() {
        const sections = document.querySelectorAll('section[id]');
        const scrollPosition = window.pageYOffset + 150;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');

            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }

    // ==========================================
    // 画廊功能
    // ==========================================
    const modal = document.getElementById('imageModal');
    const modalImage = modal?.querySelector('.modal-image');
    const modalClose = modal?.querySelector('.modal-close');
    const modalBackdrop = modal?.querySelector('.modal-backdrop');
    const galleryItems = document.querySelectorAll('.gallery-item');

    // 打开模态框
    galleryItems.forEach((item, index) => {
        item.addEventListener('click', function() {
            const imgSrc = this.querySelector('img')?.src || '';
            
            if (modal && modalImage && imgSrc) {
                modalImage.src = imgSrc;
                modal.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        });
    });

    // 关闭模态框
    function closeModal() {
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    modalClose?.addEventListener('click', closeModal);
    modalBackdrop?.addEventListener('click', closeModal);

    // ESC键关闭
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal?.classList.contains('active')) {
            closeModal();
        }
    });

    // ==========================================
    // 按钮动画效果
    // ==========================================
    const buttons = document.querySelectorAll('.btn, .gallery-btn');
    
    buttons.forEach(button => {
        button.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-3px) scale(1.02)';
        });
        
        button.addEventListener('mouseleave', function() {
            this.style.transform = '';
        });
    });

    // 按钮涟漪效果
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const ripple = document.createElement('span');
            ripple.className = 'ripple-effect';
            ripple.style.cssText = `
                position: absolute;
                width: 100px;
                height: 100px;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.6);
                left: ${x}px;
                top: ${y}px;
                transform: translate(-50%, -50%) scale(0);
                animation: ripple 0.6s ease-out;
                pointer-events: none;
            `;

            this.style.position = 'relative';
            this.style.overflow = 'hidden';
            this.appendChild(ripple);

            setTimeout(() => ripple.remove(), 600);
        });
    });

    // ==========================================
    // 鼠标跟随光效（可选）
    // ==========================================
    let mouseX = 0;
    let mouseY = 0;
    let cursorGlow = null;

    function createCursorGlow() {
        cursorGlow = document.createElement('div');
        cursorGlow.className = 'cursor-glow';
        cursorGlow.style.cssText = `
            position: fixed;
            width: 300px;
            height: 300px;
            border-radius: 50%;
            background: radial-gradient(circle, rgba(91, 159, 216, 0.15) 0%, transparent 70%);
            pointer-events: none;
            z-index: 9999;
            transform: translate(-50%, -50%);
            transition: opacity 0.3s ease;
            opacity: 0;
        `;
        document.body.appendChild(cursorGlow);
    }

    if (window.innerWidth > 1024) {
        createCursorGlow();

        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;

            if (cursorGlow) {
                cursorGlow.style.left = mouseX + 'px';
                cursorGlow.style.top = mouseY + 'px';
                cursorGlow.style.opacity = '1';
            }
        });

        document.addEventListener('mouseleave', () => {
            if (cursorGlow) {
                cursorGlow.style.opacity = '0';
            }
        });
    }

    // ==========================================
    // 数字动画（统计数字）
    // ==========================================
    function animateNumber(element, target, duration = 2000) {
        const start = 0;
        const startTime = performance.now();

        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            const easeOutQuart = 1 - Math.pow(1 - progress, 4);
            const current = Math.floor(start + (target - start) * easeOutQuart);
            
            element.textContent = current === Infinity ? '∞' : current + (target === 100 ? '%' : '+');

            if (progress < 1) {
                requestAnimationFrame(update);
            }
        }

        requestAnimationFrame(update);
    }

    const statObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const numberEl = entry.target.querySelector('.stat-number');
                const text = numberEl.textContent;
                
                if (text === '∞') {
                    return;
                }
                
                const number = parseInt(text);
                if (!isNaN(number)) {
                    animateNumber(numberEl, number, 2000);
                }
                
                statObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    document.querySelectorAll('.stat-item').forEach(item => {
        statObserver.observe(item);
    });

    // ==========================================
    // 平滑滚动到锚点
    // ==========================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#' || href === '') return;

            e.preventDefault();
            const targetElement = document.querySelector(href);
            
            if (targetElement) {
                const offsetTop = targetElement.offsetTop - 80;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });

    // ==========================================
    // 工具函数
    // ==========================================
    
    // 节流函数
    function throttle(func, wait) {
        let timeout;
        let previous = 0;
        
        return function executedFunction(...args) {
            const now = Date.now();
            const remaining = wait - (now - previous);
            
            if (remaining <= 0 || remaining > wait) {
                if (timeout) {
                    clearTimeout(timeout);
                    timeout = null;
                }
                previous = now;
                func.apply(this, args);
            } else if (!timeout) {
                timeout = setTimeout(() => {
                    previous = Date.now();
                    timeout = null;
                    func.apply(this, args);
                }, remaining);
            }
        };
    }

    // 防抖函数
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // ==========================================
    // 视差滚动效果
    // ==========================================
    const heroBackground = document.querySelector('.hero-bg-image');
    
    if (heroBackground) {
        window.addEventListener('scroll', throttle(() => {
            const scrolled = window.pageYOffset;
            const rate = scrolled * 0.5;
            heroBackground.style.transform = `translateY(${rate}px)`;
        }, 16));
    }

    // ==========================================
    // 响应式处理
    // ==========================================
    let windowWidth = window.innerWidth;

    window.addEventListener('resize', debounce(() => {
        const newWidth = window.innerWidth;
        
        if (windowWidth <= 768 && newWidth > 768) {
            navMenu.classList.remove('active');
            const spans = navToggle?.querySelectorAll('span');
            spans?.forEach(span => {
                span.style.transform = '';
                span.style.opacity = '';
            });
        }
        
        windowWidth = newWidth;
    }, 250));

    // ==========================================
    // 页面加载完成
    // ==========================================
    window.addEventListener('load', () => {
        // 初始化AOS动画
        initAOS();

        // 初始化活动链接
        updateActiveLink();

        // 添加涟漪动画样式
        const style = document.createElement('style');
        style.textContent = `
            @keyframes ripple {
                to {
                    transform: translate(-50%, -50%) scale(4);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);

        // 控制台彩蛋
        console.log('%c芙宁娜', 'color: #C9A961; font-size: 32px; font-weight: bold; text-shadow: 2px 2px 4px rgba(0,0,0,0.3);');
        console.log('%c枫丹的水神 | 正义与优雅的化身', 'color: #5B9FD8; font-size: 14px; font-style: italic;');
        console.log('%c✨ 网站已成功加载', 'color: #D4B583; font-size: 12px;');
    });

    // ==========================================
    // AI对话功能 - 已弃用（使用chat-bento-module.js）
    // ==========================================
    // 注意：此功能已废弃，现在使用chat-bento-module.js
    // 以下代码保留但不会执行，因为元素ID不存在
    const chatInput = null; // document.getElementById('chatInput'); - 废弃
    const sendBtn = null; // document.getElementById('sendBtn'); - 废弃  
    const chatMessages = null; // document.getElementById('chatMessages'); - 废弃
    const voiceBtn = null; // document.getElementById('voiceBtn'); - 废弃
    const chatMinimize = null; // document.getElementById('chatMinimize'); - 废弃

    // API配置
    const API_CONFIG = {
        // 本地后端API（需要启动furina-ai的后端服务）
        baseURL: 'http://localhost:5001',
        endpoints: {
            chat: '/api/chat',
            tts: '/api/tts'
        }
    };

    // 对话历史
    let conversationHistory = [];

    // 添加消息到聊天框（旧版本，已被chat-module.js替代）
    function addMessage(text, isUser = false) {
        // 检查chatMessages是否存在
        if (!chatMessages) {
            console.warn('chatMessages元素不存在，跳过添加消息');
            return null;
        }
        
        const messageDiv = document.createElement('div');
        messageDiv.className = `message message-${isUser ? 'user' : 'ai'}`;

        if (!isUser) {
            const avatar = document.createElement('div');
            avatar.className = 'message-avatar';
            avatar.innerHTML = `
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                    <circle cx="16" cy="16" r="14" fill="url(#msgGradient${Date.now()})"/>
                    <defs>
                        <linearGradient id="msgGradient${Date.now()}">
                            <stop offset="0%" stop-color="#5B9FD8"/>
                            <stop offset="100%" stop-color="#C9A961"/>
                        </linearGradient>
                    </defs>
                </svg>
            `;
            messageDiv.appendChild(avatar);
        }

        const content = document.createElement('div');
        content.className = 'message-content';
        
        const p = document.createElement('p');
        p.textContent = text;
        content.appendChild(p);

        const time = document.createElement('span');
        time.className = 'message-time';
        time.textContent = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
        content.appendChild(time);

        messageDiv.appendChild(content);
        chatMessages.appendChild(messageDiv);
        
        // 滚动到底部
        chatMessages.scrollTop = chatMessages.scrollHeight;

        return messageDiv;
    }

    // 添加加载动画
    function addLoadingMessage() {
        const loadingDiv = document.createElement('div');
        loadingDiv.className = 'message-loading';
        loadingDiv.id = 'loadingMessage';

        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.innerHTML = `
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                <circle cx="16" cy="16" r="14" fill="url(#loadingGradient)"/>
                <defs>
                    <linearGradient id="loadingGradient">
                        <stop offset="0%" stop-color="#5B9FD8"/>
                        <stop offset="100%" stop-color="#C9A961"/>
                    </linearGradient>
                </defs>
            </svg>
        `;

        const dotsDiv = document.createElement('div');
        dotsDiv.className = 'loading-dots';
        for (let i = 0; i < 3; i++) {
            const dot = document.createElement('div');
            dot.className = 'loading-dot';
            dotsDiv.appendChild(dot);
        }

        loadingDiv.appendChild(avatar);
        loadingDiv.appendChild(dotsDiv);
        chatMessages.appendChild(loadingDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;

        return loadingDiv;
    }

    // 移除加载动画
    function removeLoadingMessage() {
        const loadingMsg = document.getElementById('loadingMessage');
        if (loadingMsg) {
            loadingMsg.remove();
        }
    }

    // 发送消息到后端API
    async function sendMessageToAI(message) {
        try {
            const response = await fetch(`${API_CONFIG.baseURL}${API_CONFIG.endpoints.chat}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message: message,
                    history: conversationHistory
                })
            });

            if (!response.ok) {
                throw new Error('API请求失败');
            }

            const data = await response.json();
            // 返回整个数据对象，包括文本和音频
            return data;
        } catch (error) {
            console.error('AI API错误:', error);
            
            // 如果API不可用，返回模拟响应
            return getMockResponse(message);
        }
    }

    // 模拟响应（用于演示）
    function getMockResponse(message) {
        const responses = [
            '作为枫丹的水神，我很高兴能与你交谈。你想了解什么呢？',
            '正义与优雅，是我一直坚守的信念。',
            '在枫丹的舞台上，每一场审判都是对真理的追求。',
            '水元素的力量，不仅是自然的恩赐，更是责任的象征。',
            '你的问题很有趣，让我想起了在歌剧院的那些日子...',
            '芙宁娜永远会守护枫丹的人民，这是我的使命。'
        ];

        let responseText = '';
        
        // 简单的关键词响应
        const lowerMessage = message.toLowerCase();
        if (lowerMessage.includes('你好') || lowerMessage.includes('hello')) {
            responseText = '你好！欢迎来到枫丹。我是芙宁娜，有什么我可以帮助你的吗？';
        } else if (lowerMessage.includes('水神') || lowerMessage.includes('枫丹')) {
            responseText = '是的，我是枫丹的水神。在这片土地上，正义与法律至高无上。';
        } else if (lowerMessage.includes('审判') || lowerMessage.includes('正义')) {
            responseText = '审判是追求真理的过程。在我的庭上，每个人都将得到公正的对待。';
        } else {
            responseText = responses[Math.floor(Math.random() * responses.length)];
        }

        // 返回与API相同的格式
        return {
            response: responseText,
            audio_base64: null
        };
    }

    // 播放Base64编码的音频
    function playAudioBase64(base64String) {
        const audio = new Audio();
        audio.src = `data:audio/wav;base64,${base64String}`;
        audio.play().catch(e => console.error("音频播放失败:", e));
    }

    // 处理发送消息
    async function handleSendMessage() {
        const message = chatInput.value.trim();
        if (!message) return;

        // 清空输入框
        chatInput.value = '';
        chatInput.style.height = 'auto';

        // 添加用户消息
        addMessage(message, true);
        
        // 保存到对话历史
        conversationHistory.push({ role: 'user', content: message });

        // 显示加载动画
        const loadingMsg = addLoadingMessage();

        // 禁用发送按钮
        sendBtn.disabled = true;

        try {
            // 发送到AI
            const responseData = await sendMessageToAI(message);

            // 移除加载动画
            removeLoadingMessage();

            // 添加AI响应文本
            addMessage(responseData.response, false);

            // 播放AI响应语音
            if (responseData.audio_base64) {
                playAudioBase64(responseData.audio_base64);
            }

            // 保存AI响应到历史
            conversationHistory.push({ role: 'assistant', content: responseData.response });

            // 限制历史记录长度
            if (conversationHistory.length > 20) {
                conversationHistory = conversationHistory.slice(-20);
            }
        } catch (error) {
            removeLoadingMessage();
            addMessage('抱歉，我现在无法回应。请稍后再试。', false);
        } finally {
            sendBtn.disabled = false;
            chatInput.focus();
        }
    }

    // ⚠️ 注意：新的聊天功能在 chat-module.js 中实现
    // 只有在新模块不存在时才使用旧的实现
    const isNewChatModule = document.getElementById('chatMessagesArea') !== null;
    
    if (!isNewChatModule && sendBtn && chatInput && chatMessages) {
        console.log('使用旧的聊天模块');
        
        // 发送按钮点击
        sendBtn.addEventListener('click', handleSendMessage);

        // 输入框回车发送
        chatInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
            }
        });

        // 自动调整输入框高度
        chatInput.addEventListener('input', function() {
            this.style.height = 'auto';
            this.style.height = Math.min(this.scrollHeight, 120) + 'px';
        });
    } else {
        console.log('检测到新的聊天模块，跳过旧的事件绑定');
    }

    // 语音输入功能（基础支持）
    let isRecording = false;
    let recognition = null;

    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();
        recognition.lang = 'zh-CN';
        recognition.continuous = false;
        recognition.interimResults = false;

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            chatInput.value = transcript;
            chatInput.dispatchEvent(new Event('input'));
        };

        recognition.onerror = (event) => {
            console.error('语音识别错误:', event.error);
            voiceBtn?.classList.remove('recording');
            isRecording = false;
        };

        recognition.onend = () => {
            voiceBtn?.classList.remove('recording');
            isRecording = false;
        };
    }

    voiceBtn?.addEventListener('click', () => {
        if (!recognition) {
            alert('您的浏览器不支持语音识别功能');
            return;
        }

        if (isRecording) {
            recognition.stop();
            voiceBtn.classList.remove('recording');
            isRecording = false;
        } else {
            try {
                recognition.start();
                voiceBtn.classList.add('recording');
                isRecording = true;
            } catch (error) {
                console.error('语音识别启动失败:', error);
            }
        }
    });

    // 最小化聊天框功能
    let isChatMinimized = false;
    chatMinimize?.addEventListener('click', () => {
        const chatBox = document.querySelector('.chat-box');
        if (chatBox) {
            isChatMinimized = !isChatMinimized;
            if (isChatMinimized) {
                chatBox.style.height = '80px';
                chatBox.querySelector('.chat-messages').style.display = 'none';
                chatBox.querySelector('.chat-input-area').style.display = 'none';
                chatMinimize.innerHTML = `
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="18 15 12 9 6 15"/>
                    </svg>
                `;
            } else {
                chatBox.style.height = 'auto';
                chatBox.querySelector('.chat-messages').style.display = 'flex';
                chatBox.querySelector('.chat-input-area').style.display = 'block';
                chatMinimize.innerHTML = `
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="5" y1="12" x2="19" y2="12"/>
                    </svg>
                `;
            }
        }
    });

    // ==========================================
    // 语音生成功能
    // ==========================================
    const VOICE_API_BASE = 'http://localhost:5001/api';
    console.log('语音API地址:', VOICE_API_BASE);
    
    // 语音功能DOM元素
    const voiceTextInput = document.getElementById('voiceTextInput');
    const voiceCharCount = document.getElementById('voiceCharCount');
    const voiceGenerateBtn = document.getElementById('voiceGenerateBtn');
    const voiceLoading = document.getElementById('voiceLoading');
    const voiceResult = document.getElementById('voiceResult');
    const voiceError = document.getElementById('voiceError');
    const voiceStatus = document.getElementById('voiceStatus');
    const voiceAudioPlayer = document.getElementById('voiceAudioPlayer');
    const voiceResultInfo = document.getElementById('voiceResultInfo');
    const voiceDownloadBtn = document.getElementById('voiceDownloadBtn');
    const voicePresetButtons = document.getElementById('voicePresetButtons');

    let currentVoiceAudioBlob = null;

    // 初始化语音功能
    function initVoiceFeature() {
        if (!voiceTextInput) return;

        // 字符计数
        voiceTextInput.addEventListener('input', function() {
            const count = this.value.length;
            voiceCharCount.textContent = count;
            
            if (count > 200) {
                voiceCharCount.style.color = '#e53e3e';
            } else {
                voiceCharCount.style.color = '#a0aec0';
            }
        });

        // 生成语音按钮
        voiceGenerateBtn?.addEventListener('click', generateVoice);

        // 下载按钮
        voiceDownloadBtn?.addEventListener('click', downloadVoiceAudio);

        // 回车键生成
        voiceTextInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                generateVoice();
            }
        });

        // 检查服务状态
        checkVoiceHealth();
        
        // 加载预设台词
        loadVoicePresets();
        
        // 定期检查服务状态
        setInterval(checkVoiceHealth, 30000);
    }

    // 检查语音服务状态
    async function checkVoiceHealth() {
        if (!voiceStatus) return;

        console.log('检查语音服务状态...', `${VOICE_API_BASE}/health`);

        try {
            const response = await fetch(`${VOICE_API_BASE}/health`);
            console.log('健康检查响应:', response);
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const data = await response.json();
            console.log('健康检查数据:', data);
            
            if (data.status === 'ok' && data.model_loaded) {
                voiceStatus.innerHTML = `
                    <span class="status-dot" style="background: #48bb78;"></span>
                    芙宁娜语音服务已就绪
                `;
                voiceStatus.className = 'voice-status online';
                voiceGenerateBtn.disabled = false;
            } else {
                voiceStatus.innerHTML = `
                    <span class="status-dot" style="background: #ed8936;"></span>
                    服务正在启动中...
                `;
                voiceStatus.className = 'voice-status offline';
                voiceGenerateBtn.disabled = true;
            }
        } catch (err) {
            console.error('语音服务健康检查失败:', err);
            voiceStatus.innerHTML = `
                <span class="status-dot" style="background: #e53e3e;"></span>
                语音服务离线 (${err.message})
            `;
            voiceStatus.className = 'voice-status offline';
            voiceGenerateBtn.disabled = true;
        }
    }

    // 加载预设台词
    async function loadVoicePresets() {
        if (!voicePresetButtons) return;

        // 使用本地预设台词，无需请求API
        const defaultPresets = [
            "哼哼，吾正是水神芙卡洛斯呢！",
            "汝等的罪行，在这水镜前无所遁形！",
            "正义与优雅，是吾一直坚守的信念。",
            "在枫丹的舞台上，每一场审判都是对真理的追求。",
            "吾就是这舞台上的唯一明星！",
            "枫丹的子民们，聆听正义的判决吧！"
        ];
        
        try {
            voicePresetButtons.innerHTML = '';
            defaultPresets.forEach(preset => {
                const btn = document.createElement('button');
                btn.className = 'preset-btn';
                btn.textContent = preset;
                btn.addEventListener('click', () => {
                    if (voiceTextInput) {
                        voiceTextInput.value = preset;
                        voiceTextInput.dispatchEvent(new Event('input'));
                    }
                });
                voicePresetButtons.appendChild(btn);
            });
        } catch (err) {
            console.error('加载预设失败:', err);
        }
    }

    // 生成语音
    async function generateVoice() {
        const text = voiceTextInput.value.trim();
        
        if (!text) {
            showVoiceError('请输入要生成的文本');
            return;
        }

        if (text.length > 200) {
            // 智能文本分段
            const segments = splitTextForVoice(text);
            if (segments.length > 1) {
                showVoiceError(`文本较长(${text.length}字)，已自动分为${segments.length}段处理。请分段输入或继续训练提升模型能力。`);
                return;
            } else {
                showVoiceError('文本长度超过200字，请缩短后重试');
                return;
            }
        }

        // 显示加载状态
        voiceGenerateBtn.disabled = true;
        voiceLoading.style.display = 'block';
        voiceResult.style.display = 'none';
        voiceError.style.display = 'none';

        try {
            const response = await fetch(`${VOICE_API_BASE}/generate_voice`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ text })
            });

            const data = await response.json();

            if (response.ok && data.success && data.audio_base64) {
                // 显示结果
                const audioBlob = base64ToBlob(data.audio_base64, 'audio/wav');
                const audioUrl = URL.createObjectURL(audioBlob);
                
                voiceAudioPlayer.src = audioUrl;
                currentVoiceAudioBlob = audioBlob;
                
                voiceResultInfo.innerHTML = `
                    <strong>生成内容:</strong> ${data.text}<br>
                    <strong>音频时长:</strong> ${data.duration.toFixed(2)} 秒<br>
                    <strong>采样率:</strong> ${data.sample_rate} Hz<br>
                    <strong>生成时间:</strong> ${new Date(data.timestamp).toLocaleString()}
                `;
                
                voiceResult.style.display = 'block';
            } else {
                showVoiceError(data.error || '生成失败');
            }
        } catch (err) {
            showVoiceError('网络错误: ' + err.message);
        } finally {
            voiceLoading.style.display = 'none';
            voiceGenerateBtn.disabled = false;
        }
    }

    // 下载音频
    function downloadVoiceAudio() {
        if (currentVoiceAudioBlob) {
            const url = URL.createObjectURL(currentVoiceAudioBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `furina_voice_${Date.now()}.wav`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }
    }

    // 显示错误
    function showVoiceError(message) {
        if (voiceError) {
            voiceError.textContent = message;
            voiceError.style.display = 'block';
        }
    }

    // Base64转Blob
    function splitTextForVoice(text) {
        // 智能文本分段函数
        const maxLength = 150; // 每段最大150字
        const sentences = text.split(/[。！？.!?]/);
        const segments = [];
        let currentSegment = '';
        
        for (let sentence of sentences) {
            sentence = sentence.trim();
            if (!sentence) continue;
            
            // 如果当前段落加上这个句子不超过限制
            if ((currentSegment + sentence).length <= maxLength) {
                currentSegment += (currentSegment ? '。' : '') + sentence;
            } else {
                // 如果当前段落不为空，先保存
                if (currentSegment) {
                    segments.push(currentSegment + '。');
                }
                // 如果单个句子太长，强制分割
                if (sentence.length > maxLength) {
                    const words = sentence.split('');
                    let wordSegment = '';
                    for (let word of words) {
                        if ((wordSegment + word).length <= maxLength) {
                            wordSegment += word;
                        } else {
                            if (wordSegment) {
                                segments.push(wordSegment);
                                wordSegment = word;
                            }
                        }
                    }
                    if (wordSegment) {
                        currentSegment = wordSegment;
                    } else {
                        currentSegment = '';
                    }
                } else {
                    currentSegment = sentence;
                }
            }
        }
        
        if (currentSegment) {
            segments.push(currentSegment + '。');
        }
        
        return segments;
    }

    function base64ToBlob(base64, type) {
        const byteCharacters = atob(base64);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        return new Blob([byteArray], {type});
    }

    // ==========================================
    // 页面可见性变化
    // ==========================================
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            document.title = '💧 快回来看看芙宁娜~';
        } else {
            document.title = '芙宁娜 | Furina - 水神的优雅诗篇';
        }
    });

    // ==========================================
    // 初始化所有功能
    // ==========================================
    // 页面加载完成后初始化语音功能
    document.addEventListener('DOMContentLoaded', initVoiceFeature);

})();
