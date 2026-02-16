/**
 * Text Type Effect - React Bits Style
 * 打字机效果
 */

class TextType {
  constructor(selector, options = {}) {
    this.element = document.querySelector(selector);
    if (!this.element) return;
    
    this.config = {
      text: options.text || this.element.textContent,
      typingSpeed: options.typingSpeed || 75,
      initialDelay: options.initialDelay || 0,
      pauseDuration: options.pauseDuration || 1500,
      deletingSpeed: options.deletingSpeed || 50,
      loop: options.loop !== undefined ? options.loop : false,
      showCursor: options.showCursor !== undefined ? options.showCursor : true,
      cursorCharacter: options.cursorCharacter || '_',
      cursorBlinkDuration: options.cursorBlinkDuration || 0.5,
      variableSpeed: options.variableSpeed || { min: 60, max: 120 },
      startOnVisible: options.startOnVisible !== undefined ? options.startOnVisible : true,
      ...options
    };
    
    this.currentIndex = 0;
    this.isDeleting = false;
    this.isTyping = false;
    
    this.init();
  }
  
  init() {
    // 保存原始文本
    this.originalText = this.config.text;
    this.element.textContent = '';
    
    // 创建文本容器和光标
    this.setupElements();
    
    // 根据配置决定何时开始
    if (this.config.startOnVisible) {
      this.observeVisibility();
    } else {
      setTimeout(() => this.start(), this.config.initialDelay);
    }
  }
  
  setupElements() {
    // 创建文本容器
    this.textSpan = document.createElement('span');
    this.textSpan.className = 'typing-text';
    this.element.appendChild(this.textSpan);
    
    // 创建光标
    if (this.config.showCursor) {
      this.cursor = document.createElement('span');
      this.cursor.className = 'typing-cursor';
      this.cursor.textContent = this.config.cursorCharacter;
      this.cursor.style.cssText = `
        display: inline-block;
        animation: blink ${this.config.cursorBlinkDuration}s infinite;
        margin-left: 2px;
      `;
      this.element.appendChild(this.cursor);
      
      // 添加光标闪烁动画
      this.addCursorAnimation();
    }
  }
  
  addCursorAnimation() {
    // 检查是否已存在样式
    if (!document.getElementById('cursor-blink-animation')) {
      const style = document.createElement('style');
      style.id = 'cursor-blink-animation';
      style.textContent = `
        @keyframes blink {
          0%, 49% { opacity: 1; }
          50%, 100% { opacity: 0; }
        }
      `;
      document.head.appendChild(style);
    }
  }
  
  observeVisibility() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && !this.isTyping) {
            setTimeout(() => this.start(), this.config.initialDelay);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    
    observer.observe(this.element);
  }
  
  start() {
    this.isTyping = true;
    this.type();
  }
  
  type() {
    if (this.currentIndex < this.originalText.length) {
      // 添加下一个字符
      this.textSpan.textContent += this.originalText.charAt(this.currentIndex);
      this.currentIndex++;
      
      // 计算下一次延迟（可变速度）
      let delay = this.config.typingSpeed;
      if (this.config.variableSpeed) {
        delay = this.getRandomSpeed(
          this.config.variableSpeed.min,
          this.config.variableSpeed.max
        );
      }
      
      setTimeout(() => this.type(), delay);
    } else {
      // 打字完成
      if (this.config.loop) {
        setTimeout(() => this.delete(), this.config.pauseDuration);
      } else {
        this.isTyping = false;
      }
    }
  }
  
  delete() {
    if (this.currentIndex > 0) {
      // 删除最后一个字符
      this.textSpan.textContent = this.textSpan.textContent.slice(0, -1);
      this.currentIndex--;
      
      setTimeout(() => this.delete(), this.config.deletingSpeed);
    } else {
      // 删除完成，重新开始打字
      setTimeout(() => this.type(), this.config.pauseDuration);
    }
  }
  
  getRandomSpeed(min, max) {
    return Math.floor(Math.random() * (max - min + 1) + min);
  }
  
  // 公共方法
  reset() {
    this.currentIndex = 0;
    this.textSpan.textContent = '';
    this.isTyping = false;
  }
  
  updateText(newText) {
    this.reset();
    this.originalText = newText;
    this.start();
  }
}

// 自动初始化
document.addEventListener('DOMContentLoaded', () => {
  // 初始化技术栈标题
  const techTitle = document.querySelector('.tech-label');
  if (techTitle) {
    new TextType('.tech-label', {
      text: 'Built with modern AI technologies',
      typingSpeed: 75,
      pauseDuration: 3000,
      loop: false,
      showCursor: true,
      cursorCharacter: '_',
      variableSpeed: { min: 60, max: 120 },
      startOnVisible: true
    });
  }
  
  console.log('%c⌨️ Text Type 已初始化', 
    'background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 8px 16px; border-radius: 4px; font-weight: bold;'
  );
});
