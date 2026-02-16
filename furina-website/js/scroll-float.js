/**
 * Scroll Float Effect - React Bits Style
 * 滚动时字符逐个浮现动画
 */

class ScrollFloat {
  constructor(selector, options = {}) {
    this.elements = document.querySelectorAll(selector);
    if (this.elements.length === 0) return;
    
    this.config = {
      animationDuration: options.animationDuration || 1,
      stagger: options.stagger || 0.03,
      scrollStart: options.scrollStart || 'top bottom-=20%',
      scrollEnd: options.scrollEnd || 'bottom top+=20%',
      ease: options.ease || 'back.inOut(2)',
      ...options
    };
    
    this.init();
  }
  
  init() {
    this.elements.forEach(element => {
      this.setupScrollFloat(element);
    });
  }
  
  setupScrollFloat(element) {
    const text = element.textContent;
    const chars = text.split('');
    
    // 清空原内容
    element.innerHTML = '';
    
    // 创建字符容器
    const wrapper = document.createElement('span');
    wrapper.style.display = 'inline-block';
    
    // 为每个字符创建 span
    chars.forEach((char, index) => {
      const span = document.createElement('span');
      span.textContent = char === ' ' ? '\u00A0' : char;
      span.style.cssText = `
        display: inline-block;
        opacity: 0;
        transform: translateY(30px);
        will-change: transform, opacity;
      `;
      span.dataset.charIndex = index;
      wrapper.appendChild(span);
    });
    
    element.appendChild(wrapper);
    
    // 设置 Intersection Observer
    this.observeElement(element, wrapper);
  }
  
  observeElement(element, wrapper) {
    const chars = wrapper.querySelectorAll('span');
    
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            this.animateChars(chars);
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.2,
        rootMargin: '0px 0px -20% 0px'
      }
    );
    
    observer.observe(element);
  }
  
  animateChars(chars) {
    chars.forEach((char, index) => {
      // 自定义缓动函数（模拟 back.inOut）
      const customEase = this.createBackEase(2);
      
      setTimeout(() => {
        char.animate(
          [
            { 
              opacity: 0, 
              transform: 'translateY(30px) scale(0.8)',
              filter: 'blur(4px)'
            },
            { 
              opacity: 1, 
              transform: 'translateY(0) scale(1)',
              filter: 'blur(0px)'
            }
          ],
          {
            duration: this.config.animationDuration * 1000,
            easing: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)', // back.inOut 近似
            fill: 'forwards'
          }
        );
      }, index * this.config.stagger * 1000);
    });
  }
  
  createBackEase(overshoot) {
    // 创建 back.inOut 缓动的近似实现
    return `cubic-bezier(0.68, -${overshoot * 0.55}, 0.265, ${1 + overshoot * 0.55})`;
  }
}

// 自动初始化
document.addEventListener('DOMContentLoaded', () => {
  // 初始化技术栈标题
  new ScrollFloat('.scroll-float', {
    animationDuration: 1,
    stagger: 0.03
  });
  
  console.log('%c🌊 Scroll Float 已初始化', 
    'background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 8px 16px; border-radius: 4px; font-weight: bold;'
  );
});
