/**
 * 芙宁娜语音工作室交互脚本
 * 现代化美观界面的交互功能
 */

document.addEventListener('DOMContentLoaded', function() {
    console.log('🎵 芙宁娜语音工作室已启动');
    
    // === 🎯 DOM 元素 ===
    const textInput = document.getElementById('voiceTextInput');
    const charCount = document.getElementById('voiceCharCount');
    const generateBtn = document.getElementById('voiceGenerateBtn');
    const presetButtons = document.querySelectorAll('.preset-btn');
    const clearBtn = document.querySelector('.clear-btn');
    const pasteBtn = document.querySelector('.paste-btn');
    
    // === 📝 字符计数器 ===
    if (textInput && charCount) {
        textInput.addEventListener('input', function() {
            const count = this.value.length;
            charCount.textContent = count;
            
            // 更新生成按钮状态
            if (generateBtn) {
                generateBtn.disabled = count === 0 || count > 200;
                console.log('🎯 按钮状态更新 - 字符数:', count, '按钮禁用:', generateBtn.disabled);
            }
            
            // 字符数颜色提示
            if (count > 180) {
                charCount.style.color = '#EF4444';
            } else if (count > 150) {
                charCount.style.color = '#F59E0B';
            } else {
                charCount.style.color = 'var(--text-muted)';
            }
        });
    }
    
    // === 🎯 预设台词功能 ===
    console.log('🎯 找到预设按钮数量:', presetButtons.length);
    presetButtons.forEach((btn, index) => {
        btn.addEventListener('click', function() {
            const presetText = this.getAttribute('data-text');
            console.log(`🎯 预设按钮${index + 1}被点击, 文本:`, presetText);
            if (textInput && presetText) {
                textInput.value = presetText;
                textInput.dispatchEvent(new Event('input'));
                console.log('✅ 文本已填充到输入框');
                
                // 按钮动画反馈
                this.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    this.style.transform = '';
                }, 150);
            }
        });
    });
    
    // === 🧹 清空按钮 ===
    if (clearBtn && textInput) {
        clearBtn.addEventListener('click', function() {
            textInput.value = '';
            textInput.dispatchEvent(new Event('input'));
            textInput.focus();
        });
    }
    
    // === 📋 粘贴按钮 ===
    if (pasteBtn && textInput) {
        pasteBtn.addEventListener('click', async function() {
            try {
                const text = await navigator.clipboard.readText();
                textInput.value = text.slice(0, 200); // 限制200字
                textInput.dispatchEvent(new Event('input'));
                textInput.focus();
            } catch (err) {
                console.log('无法读取剪贴板内容');
            }
        });
    }
    
    // === 🎚️ 设置滑块功能 ===
    const settingSliders = document.querySelectorAll('.setting-slider');
    settingSliders.forEach(slider => {
        const valueSpan = slider.parentElement.querySelector('.setting-value');
        
        slider.addEventListener('input', function() {
            const value = this.value;
            const label = this.parentElement.querySelector('label').textContent;
            
            if (label === '语速') {
                valueSpan.textContent = value + 'x';
            } else if (label === '音调') {
                valueSpan.textContent = value > 0 ? '+' + value : value;
            }
        });
    });
    
    // === 🚀 语音生成功能 ===
    if (generateBtn) {
        console.log('🎯 生成按钮事件监听器已添加');
        generateBtn.addEventListener('click', async function() {
            console.log('🎯 生成按钮被点击了！');
            const text = textInput.value.trim();
            console.log('📝 当前文本内容:', text);
            if (!text) {
                console.log('❌ 文本为空，停止生成');
                return;
            }
            
            // 显示加载状态
            showLoadingState();
            
            try {
                console.log('🚀 开始调用语音生成API');
                console.log('📝 生成文本:', text);
                
                // 调用语音生成API
                const response = await fetch('http://localhost:5001/api/generate_voice', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        text: text,
                        reference_audio: null // 使用默认参考音频
                    })
                });
                
                console.log('📡 API响应状态:', response.status);
                
                if (response.ok) {
                    console.log('✅ API调用成功，开始处理音频数据');
                    console.log('📡 响应Content-Type:', response.headers.get('content-type'));
                    
                    const audioBlob = await response.blob();
                    console.log('🎵 音频Blob大小:', audioBlob.size, 'bytes');
                    console.log('🎵 音频Blob类型:', audioBlob.type);
                    
                    // 检查音频数据是否有效
                    if (audioBlob.size === 0) {
                        console.error('❌ 音频数据为空！');
                        showErrorState('生成的音频文件为空');
                        return;
                    }
                    
                    if (audioBlob.size < 1000) {
                        console.warn('⚠️ 音频文件很小，可能有问题');
                    }
                    
                    showSuccessState(audioBlob);
                } else {
                    console.error('❌ API调用失败:', response.status, response.statusText);
                    const error = await response.json().catch(() => ({ message: '服务器响应错误' }));
                    showErrorState(error.message || `生成失败 (${response.status})`);
                }
            } catch (error) {
                console.error('❌ 语音生成错误:', error);
                showErrorState('网络连接失败，请检查后端服务是否运行在 http://localhost:5001');
            }
        });
    }
    
    // === 📊 状态显示函数 ===
    function showLoadingState() {
        hideAllStates();
        const loading = document.getElementById('voiceLoading');
        if (loading) {
            loading.classList.remove('hidden');
        }
        
        if (generateBtn) {
            generateBtn.disabled = true;
        }
    }
    
    function showSuccessState(audioBlob) {
        hideAllStates();
        const result = document.getElementById('voiceResult');
        const audioPlayer = document.getElementById('voiceAudioPlayer');
        const downloadBtn = document.getElementById('voiceDownloadBtn');
        
        console.log('🎯 开始显示成功状态');
        console.log('结果区域:', result);
        console.log('音频播放器:', audioPlayer);
        console.log('下载按钮:', downloadBtn);
        
        if (result) {
            result.classList.remove('hidden');
            result.style.display = 'block';
            result.style.visibility = 'visible';
            console.log('✅ 结果区域已显示');
        }
        
        if (audioPlayer && audioBlob) {
            const audioUrl = URL.createObjectURL(audioBlob);
            audioPlayer.src = audioUrl;
            
            // 强制显示音频播放器
            audioPlayer.style.display = 'block';
            audioPlayer.style.visibility = 'visible';
            
            // 设置音频属性
            audioPlayer.volume = 1.0; // 确保音量是最大
            audioPlayer.preload = 'auto';
            
            // 验证音频数据
            console.log('🎵 音频Blob类型:', audioBlob.type);
            console.log('🎵 音频文件大小:', audioBlob.size, 'bytes');
            
            // 测试音频是否可以播放
            audioPlayer.addEventListener('loadeddata', function() {
                console.log('✅ 音频数据已加载完成');
                console.log('🎵 音频时长:', audioPlayer.duration, '秒');
            });
            
            audioPlayer.addEventListener('error', function(e) {
                console.error('❌ 音频播放错误:', e);
                console.error('❌ 错误代码:', audioPlayer.error);
            });
            
            audioPlayer.addEventListener('play', function() {
                console.log('▶️ 音频开始播放');
            });
            
            audioPlayer.addEventListener('ended', function() {
                console.log('⏹️ 音频播放结束');
            });
            
            // 隐藏占位符，显示播放器
            const placeholder = audioPlayer.parentElement.querySelector('.audio-placeholder');
            if (placeholder) {
                placeholder.style.display = 'none';
            }
            
            console.log('🎵 音频播放器已设置，URL:', audioUrl);
            
            // 下载功能
            if (downloadBtn) {
                // 强制显示下载按钮
                downloadBtn.style.display = 'flex';
                downloadBtn.style.visibility = 'visible';
                
                downloadBtn.onclick = function() {
                    console.log('📥 开始下载音频文件');
                    const a = document.createElement('a');
                    a.href = audioUrl;
                    a.download = `furina_voice_${Date.now()}.wav`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    console.log('✅ 下载链接已创建');
                };
                
                console.log('📥 下载按钮已设置');
            }
            
            // 强制显示结果操作区域
            const resultActions = document.querySelector('.result-actions');
            if (resultActions) {
                resultActions.style.display = 'flex';
                resultActions.style.visibility = 'visible';
                console.log('🎯 操作按钮区域已显示');
            }
            
            console.log('🎵 语音文件已加载到播放器');
        }
        
        if (generateBtn) {
            generateBtn.disabled = false;
        }
    }
    
    function showErrorState(message) {
        hideAllStates();
        const error = document.getElementById('voiceError');
        const errorMessage = document.getElementById('errorMessage');
        
        if (error) {
            error.classList.remove('hidden');
        }
        
        if (errorMessage) {
            errorMessage.textContent = message;
        }
        
        if (generateBtn) {
            generateBtn.disabled = false;
        }
    }
    
    function hideAllStates() {
        const states = ['voiceLoading', 'voiceResult', 'voiceError'];
        states.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.classList.add('hidden');
            }
        });
    }
    
    // === 🎭 界面增强功能 ===
    
    // 头像发光效果
    const avatar = document.querySelector('.voice-avatar');
    if (avatar) {
        setInterval(() => {
            const glow = avatar.querySelector('.avatar-glow');
            if (glow) {
                glow.style.opacity = Math.random() * 0.3 + 0.1;
            }
        }, 2000);
    }
    
    // 预设按钮悬停效果增强
    presetButtons.forEach(btn => {
        btn.addEventListener('mouseenter', function() {
            this.style.boxShadow = '0 4px 20px rgba(139, 92, 246, 0.2)';
        });
        
        btn.addEventListener('mouseleave', function() {
            this.style.boxShadow = '';
        });
    });
    
    // 初始化状态
    if (textInput) {
        textInput.dispatchEvent(new Event('input'));
    }
    
    // === 🎯 初始化状态检查 ===
    // 确保在页面加载时所有元素都正确初始化
    if (generateBtn) {
        console.log('✅ 语音生成按钮已找到');
    }
    if (textInput) {
        console.log('✅ 文本输入框已找到');  
    }
    if (document.getElementById('voiceResult')) {
        console.log('✅ 语音结果区域已找到');
    }
    if (document.getElementById('voiceAudioPlayer')) {
        console.log('✅ 音频播放器已找到');
    }
    
    console.log('✨ 语音工作室界面增强完成');
});

