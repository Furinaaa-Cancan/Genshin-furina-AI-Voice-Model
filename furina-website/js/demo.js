/**
 * ==========================================
 * 🎪 芙宁娜网站 - 顶级UI演示脚本
 * MASTER-LEVEL UI DEMO FEATURES
 * ==========================================
 */

document.addEventListener('DOMContentLoaded', function() {
    console.log('🎭 芙宁娜顶级UI演示系统启动');
    
    // === 🔘 FAB按钮功能演示 ===
    const fabButton = document.getElementById('fabButton');
    if (fabButton) {
        fabButton.addEventListener('click', function() {
            // 展示不同类型的通知
            const notifications = [
                { message: '🌊 水神的祝福已降临！', type: 'success' },
                { message: '⚡ 正在连接芙宁娜的神域...', type: 'info' },
                { message: '✨ 新的审判即将开始', type: 'warning' },
                { message: '🎭 欢迎来到枫丹歌剧院！', type: 'info' }
            ];
            
            const randomNotification = notifications[Math.floor(Math.random() * notifications.length)];
            
            if (window.showNotification) {
                window.showNotification(randomNotification.message, randomNotification.type, 4000);
            }
            
            // FAB按钮动画反馈
            fabButton.style.transform = 'scale(0.9)';
            setTimeout(() => {
                fabButton.style.transform = '';
            }, 150);
        });
    }

    // === 🎨 动态主题色彩演示 ===
    function createColorDemo() {
        let colorIndex = 0;
        const colors = [
            { primary: '#3B82F6', secondary: '#F59E0B' }, // 蓝金
            { primary: '#8B5CF6', secondary: '#F472B6' }, // 紫粉
            { primary: '#06B6D4', secondary: '#F97316' }, // 青橙
            { primary: '#3B82F6', secondary: '#F59E0B' }  // 回到默认
        ];

        setInterval(() => {
            const color = colors[colorIndex % colors.length];
            document.documentElement.style.setProperty('--primary-blue-500', color.primary);
            document.documentElement.style.setProperty('--gold-500', color.secondary);
            colorIndex++;
        }, 10000); // 每10秒切换一次
    }

    // === 🎭 英雄区域互动演示 ===
    function setupHeroInteractions() {
        const heroButtons = document.querySelectorAll('.hero-buttons .btn');
        
        heroButtons.forEach((button, index) => {
            button.addEventListener('click', function() {
                const messages = [
                    '🌊 正在探索水神的奇迹世界...',
                    '💬 AI对话系统正在启动...'
                ];
                
                if (window.showNotification && messages[index]) {
                    window.showNotification(messages[index], 'info', 3000);
                }

                // 按钮点击特效
                this.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    this.style.transform = '';
                }, 200);
            });
        });
    }

    // === ⭐ 鼠标轨迹特效 ===
    function createMouseTrail() {
        const trail = [];
        const maxTrailLength = 20;

        document.addEventListener('mousemove', function(e) {
            // 添加轨迹点
            trail.push({
                x: e.clientX,
                y: e.clientY,
                time: Date.now()
            });

            // 限制轨迹长度
            if (trail.length > maxTrailLength) {
                trail.shift();
            }

            // 创建轨迹元素
            const trailElement = document.createElement('div');
            trailElement.className = 'mouse-trail';
            trailElement.style.cssText = `
                position: fixed;
                width: 4px;
                height: 4px;
                background: radial-gradient(circle, rgba(59, 130, 246, 0.8) 0%, transparent 70%);
                border-radius: 50%;
                pointer-events: none;
                z-index: 10000;
                left: ${e.clientX - 2}px;
                top: ${e.clientY - 2}px;
                transition: opacity 0.5s ease-out;
            `;
            
            document.body.appendChild(trailElement);

            // 淡出并移除
            setTimeout(() => {
                trailElement.style.opacity = '0';
                setTimeout(() => {
                    if (trailElement.parentNode) {
                        trailElement.parentNode.removeChild(trailElement);
                    }
                }, 500);
            }, 100);
        });
    }

    // === 🎪 卡片悬停增强效果 ===
    function enhanceCardInteractions() {
        document.querySelectorAll('.card, .feature-card, .about-card').forEach(card => {
            card.addEventListener('mouseenter', function() {
                this.style.transform = 'translateY(-8px) scale(1.02)';
                this.style.boxShadow = '0 20px 40px rgba(0, 0, 0, 0.15)';
            });

            card.addEventListener('mouseleave', function() {
                this.style.transform = '';
                this.style.boxShadow = '';
            });
        });
    }

    // === 📱 移动端优化 ===
    function optimizeForMobile() {
        if (window.innerWidth <= 768) {
            // 移动端禁用某些特效以提升性能
            console.log('📱 移动端模式：性能优化已启用');
            return false; // 不启用一些桌面特效
        }
        return true;
    }

    // === 🌟 页面加载完成特效 ===
    function showLoadingComplete() {
        setTimeout(() => {
            // 禁用页面加载通知
            // if (window.showNotification) {
            //     window.showNotification('🎭 芙宁娜的世界已为您准备就绪！', 'success', 3000);
            // }
            
            // 页面标题动画
            const title = document.querySelector('.hero-title');
            if (title) {
                title.style.animation = 'pulse 2s ease-in-out';
                setTimeout(() => {
                    title.style.animation = '';
                }, 2000);
            }
        }, 1500);
    }

    // === 🚀 启动所有演示功能 ===
    const isDesktop = optimizeForMobile();
    
    setupHeroInteractions();
    enhanceCardInteractions();
    showLoadingComplete();
    
    if (isDesktop) {
        createColorDemo();
        createMouseTrail();
        
        // 桌面端额外特效
        console.log('🖥️  桌面端模式：所有高级特效已启用');
    }

    // === 📊 性能监控 ===
    if (typeof performance !== 'undefined') {
        const loadTime = performance.now();
        console.log(`⚡ 页面加载完成时间: ${loadTime.toFixed(2)}ms`);
    }

    // === 🎯 焦点管理 ===
    document.addEventListener('keydown', function(e) {
        // ESC键关闭模态框
        if (e.key === 'Escape') {
            const modals = document.querySelectorAll('.modal.show');
            modals.forEach(modal => modal.classList.remove('show'));
        }
        
        // 空格键触发FAB
        if (e.key === ' ' && e.target === document.body) {
            e.preventDefault();
            if (fabButton) fabButton.click();
        }
    });
});

// === 🎨 全局工具函数 ===
window.demoUtils = {
    // 创建随机粒子
    createParticle: function(x, y, color = '#3B82F6') {
        const particle = document.createElement('div');
        particle.style.cssText = `
            position: fixed;
            width: 6px;
            height: 6px;
            background: ${color};
            border-radius: 50%;
            pointer-events: none;
            z-index: 10001;
            left: ${x}px;
            top: ${y}px;
            animation: particleFloat 2s ease-out forwards;
        `;
        
        // 添加粒子动画
        const style = document.createElement('style');
        style.textContent = `
            @keyframes particleFloat {
                0% {
                    opacity: 1;
                    transform: translateY(0) scale(1);
                }
                100% {
                    opacity: 0;
                    transform: translateY(-100px) scale(0);
                }
            }
        `;
        document.head.appendChild(style);
        
        document.body.appendChild(particle);
        
        setTimeout(() => {
            if (particle.parentNode) {
                particle.parentNode.removeChild(particle);
            }
        }, 2000);
    },

    // 显示加载状态
    showLoading: function(element, duration = 2000) {
        const originalContent = element.innerHTML;
        element.innerHTML = '<div class="loading">加载中...</div>';
        element.classList.add('loading');
        
        setTimeout(() => {
            element.innerHTML = originalContent;
            element.classList.remove('loading');
        }, duration);
    }
};
