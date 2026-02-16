/**
 * REF Digital Style Animations
 * 极简但有冲击力的滚动动画
 */

class REFAnimations {
  constructor() {
    this.observers = [];
    this.init();
  }
  
  init() {
    this.setupScrollAnimations();
    this.setupHoverEffects();
    this.setupSmoothScroll();
    console.log('%c🎬 REF Animations 已初始化', 
      'background: #000; color: #fff; padding: 8px 16px; border-radius: 4px; font-weight: bold;'
    );
  }
  
  /**
   * 滚动淡入动画
   */
  setupScrollAnimations() {
    // 为所有需要动画的元素添加 data-animate 属性
    const animateElements = document.querySelectorAll('[data-animate]');
    
    if (animateElements.length === 0) {
      // 如果没有手动标记，自动标记常见元素
      this.autoMarkElements();
    }
    
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, index) => {
          if (entry.isIntersecting) {
            // 添加延迟，创建错开效果
            const delay = entry.target.dataset.delay || index * 100;
            
            setTimeout(() => {
              entry.target.classList.add('ref-animate-in');
            }, delay);
            
            // 动画完成后解除观察
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -10% 0px'
      }
    );
    
    // 观察所有标记的元素
    document.querySelectorAll('[data-animate]').forEach(el => {
      el.classList.add('ref-animate-ready');
      observer.observe(el);
    });
    
    this.observers.push(observer);
  }
  
  /**
   * 自动标记需要动画的元素
   */
  autoMarkElements() {
    // 标记介绍模块的卡片
    const introCards = document.querySelectorAll('.intro-feature-card');
    introCards.forEach((card, index) => {
      card.setAttribute('data-animate', 'fade-up');
      card.setAttribute('data-delay', index * 150);
    });
    
    // 标记标题
    const titles = document.querySelectorAll('h1, h2, .tech-label, .intro-title');
    titles.forEach(title => {
      title.setAttribute('data-animate', 'fade-up');
    });
    
    // 标记段落
    const paragraphs = document.querySelectorAll('.intro-subtitle, .intro-feature-desc');
    paragraphs.forEach(p => {
      p.setAttribute('data-animate', 'fade-up');
    });
  }
  
  /**
   * 悬停效果
   */
  setupHoverEffects() {
    // 为卡片添加悬停效果
    const cards = document.querySelectorAll('.intro-feature-card, .chat-card');
    
    cards.forEach(card => {
      card.addEventListener('mouseenter', (e) => {
        card.style.transform = 'translateY(-8px) scale(1.01)';
      });
      
      card.addEventListener('mouseleave', (e) => {
        card.style.transform = '';
      });
    });
  }
  
  /**
   * 平滑滚动
   */
  setupSmoothScroll() {
    // 为所有内部链接添加平滑滚动
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href === '#') return;
        
        e.preventDefault();
        const target = document.querySelector(href);
        
        if (target) {
          target.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
        }
      });
    });
  }
  
  /**
   * 清理
   */
  destroy() {
    this.observers.forEach(observer => observer.disconnect());
  }
}

// 自动初始化
document.addEventListener('DOMContentLoaded', () => {
  window.refAnimations = new REFAnimations();
});
