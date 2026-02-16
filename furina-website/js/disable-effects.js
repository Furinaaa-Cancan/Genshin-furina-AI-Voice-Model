// ==========================================
// 🚫 禁用所有特效和动画
// 覆盖其他JS文件中的鼠标跟随、动画效果
// ==========================================

(function() {
    'use strict';
    
    // 禁用所有鼠标跟随效果
    if (window.PageInteractions) {
        window.PageInteractions.prototype.setupMouseEffects = function() {
            // 空函数，不执行任何操作
        };
        window.PageInteractions.prototype.createCustomCursor = function() {};
        window.PageInteractions.prototype.setupMagneticButtons = function() {};
        window.PageInteractions.prototype.setupMouseParallax = function() {};
    }
    
    // 移除已存在的自定义鼠标元素
    document.addEventListener('DOMContentLoaded', function() {
        // 移除自定义鼠标
        const customCursors = document.querySelectorAll('.custom-cursor, .cursor-glow, #cursorGlow');
        customCursors.forEach(el => el.remove());
        
        // 移除粒子效果
        const particles = document.querySelectorAll('.chat-particles, .voice-particles, .particles');
        particles.forEach(el => el.style.display = 'none');
        
        // 移除光效
        const glows = document.querySelectorAll('.avatar-glow, .glow-effect, [class*="glow"]');
        glows.forEach(el => {
            if (!el.classList.contains('cursor-glow') && !el.classList.contains('custom-cursor')) {
                el.style.opacity = '0';
                el.style.display = 'none';
            }
        });
        
        // 重置body光标
        document.body.style.cursor = 'auto';
        
        // 移除所有transform样式（除了必要的）
        setTimeout(() => {
            const floatingElements = document.querySelectorAll('.floating:not(.btn-fab)');
            floatingElements.forEach(el => {
                el.style.transform = 'none';
                el.style.animation = 'none';
            });
            
            // 移除按钮的transform（除了悬停时的）
            const buttons = document.querySelectorAll('.btn, button, a');
            buttons.forEach(el => {
                if (!el.matches(':hover')) {
                    el.style.transform = 'none';
                }
            });
        }, 100);
    });
    
    // 覆盖AOS库的初始化
    if (typeof AOS !== 'undefined') {
        AOS.init = function() {
            // 不初始化AOS
        };
        AOS.refresh = function() {};
        AOS.refreshHard = function() {};
    }
    
    // 禁用所有鼠标移动监听器
    const originalAddEventListener = EventTarget.prototype.addEventListener;
    EventTarget.prototype.addEventListener = function(type, listener, options) {
        // 阻止添加鼠标移动监听器（除了必要的交互）
        if (type === 'mousemove') {
            // 只允许特定元素的鼠标移动事件
            if (this.classList && (
                this.classList.contains('voice-textarea') ||
                this.classList.contains('chat-input') ||
                this.tagName === 'INPUT' ||
                this.tagName === 'TEXTAREA'
            )) {
                return originalAddEventListener.call(this, type, listener, options);
            }
            // 其他mousemove事件不添加
            return;
        }
        return originalAddEventListener.call(this, type, listener, options);
    };
    
    // 清理已存在的事件监听器
    window.addEventListener('load', function() {
        // 移除document上的mousemove监听器
        const newDocument = document.cloneNode(true);
        // 注意：这种方法会清除所有事件，所以只移除cursor glow元素
        
        // 更安全的方法：直接移除创建的元素
        setTimeout(() => {
            const cursorGlow = document.querySelector('.cursor-glow');
            if (cursorGlow) {
                cursorGlow.remove();
            }
        }, 500);
    });
    
    console.log('✅ 所有动画特效已禁用');
})();
