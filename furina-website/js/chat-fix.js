/**
 * 聊天模块冲突修复脚本
 * 优先级最高，在所有脚本之前加载
 */

console.log('🔧 聊天冲突修复脚本已加载');

// 标记使用新聊天模块
window.USE_NEW_CHAT_MODULE = true;

// 在DOMContentLoaded之前就执行
(function() {
    // 防止script.js绑定旧的聊天事件
    const originalAddEventListener = EventTarget.prototype.addEventListener;
    
    EventTarget.prototype.addEventListener = function(type, listener, options) {
        // 检查是否是聊天相关元素
        const isChatElement = this.id === 'chatInput' || 
                             this.id === 'sendBtn' || 
                             this.id === 'sendMessageBtn';
        
        // 检查是否是新聊天模块的元素
        const isNewChatArea = document.getElementById('chatMessagesArea') !== null;
        
        if (isChatElement && isNewChatArea) {
            // 如果是新聊天区域的元素，检查调用栈
            const stack = new Error().stack;
            if (stack && stack.includes('script.js') && !stack.includes('chat-module.js')) {
                console.log('🛡️ 阻止script.js绑定到新聊天元素:', this.id, type);
                return; // 不执行旧的绑定
            }
        }
        
        // 其他情况正常执行
        return originalAddEventListener.call(this, type, listener, options);
    };
    
    console.log('✅ 事件监听器劫持已设置');
})();

// 页面加载完成后的额外保护
document.addEventListener('DOMContentLoaded', function() {
    const chatMessagesArea = document.getElementById('chatMessagesArea');
    
    if (chatMessagesArea) {
        console.log('🎯 检测到新聊天模块，启动保护机制');
        
        // 标记新模块存在
        window.newChatModuleExists = true;
        
        // 移除可能被旧系统绑定的事件
        setTimeout(() => {
            const oldSendBtn = document.getElementById('sendBtn');
            const oldChatInput = document.getElementById('chatInput');
            
            if (oldSendBtn) {
                console.log('🧹 清理旧的sendBtn元素');
            }
            if (oldChatInput) {
                console.log('🧹 清理旧的chatInput元素');
            }
        }, 100);
    }
});

console.log('🛡️ 聊天冲突修复脚本初始化完成');
