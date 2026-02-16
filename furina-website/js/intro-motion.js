/**
 * 介绍模块动画增强
 * 使用 React 设计理念：组件化、状态管理、生命周期
 */

class IntroMotion {
  constructor(sectionSelector) {
    this.section = document.querySelector(sectionSelector);
    if (!this.section) return;
    
    this.cards = this.section.querySelectorAll('.intro-feature-card');
    this.header = this.section.querySelector('.intro-header');
    
    // 状态管理（类似 React State）
    this.state = {
      isVisible: false,
      activeCard: null,
      hasAnimated: false
    };
    
    // 配置（类似 React Props）
    this.config = {
      threshold: 0.15,
      staggerDelay: 200,
      parallaxIntensity: 0.5,
      bounceIntensity: 1.8
    };
    
    this.init();
  }
  
  init() {
    // 类似 React componentDidMount
    this.setupIntersectionObserver();
    this.setupCardInteractions();
    this.setupParallaxEffect();
    this.setupScrollAnimations();
  }
  
  // ==================== 交叉观察器 ====================
  setupIntersectionObserver() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && !this.state.hasAnimated) {
            this.setState({ isVisible: true, hasAnimated: true });
            this.triggerEntranceAnimation();
          }
        });
      },
      { threshold: this.config.threshold }
    );
    
    observer.observe(this.section);
  }
  
  // ==================== 状态更新（类似 React setState）====================
  setState(newState) {
    this.state = { ...this.state, ...newState };
    this.render();
  }
  
  // ==================== 渲染（类似 React render）====================
  render() {
    // 根据状态更新 UI
    if (this.state.activeCard !== null) {
      this.cards.forEach((card, index) => {
        if (index === this.state.activeCard) {
          card.classList.add('active');
        } else {
          card.classList.remove('active');
        }
      });
    }
  }
  
  // ==================== 入场动画 ====================
  triggerEntranceAnimation() {
    // Header 动画 - 超强弹性
    if (this.header) {
      this.header.animate(
        [
          { 
            opacity: 0, 
            transform: 'translateY(50px) scale(0.9)', 
            filter: 'blur(20px)' 
          },
          { 
            opacity: 1, 
            transform: 'translateY(0) scale(1)', 
            filter: 'blur(0px)' 
          }
        ],
        {
          duration: 1200,
          easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', // Spring bounce
          fill: 'forwards'
        }
      );
    }
    
    // Cards 超强交错动画
    this.cards.forEach((card, index) => {
      setTimeout(() => {
        // 主动画
        card.animate(
          [
            { 
              opacity: 0, 
              transform: 'translateY(80px) scale(0.8) rotateX(20deg)',
              filter: 'blur(15px)'
            },
            { 
              opacity: 1, 
              transform: 'translateY(0) scale(1) rotateX(0deg)',
              filter: 'blur(0px)'
            }
          ],
          {
            duration: 1000,
            easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', // Spring
            fill: 'forwards'
          }
        );
        
        // 图标额外动画
        const icon = card.querySelector('.intro-feature-icon');
        if (icon) {
          icon.animate(
            [
              { 
                transform: 'scale(0) rotate(-180deg)',
                opacity: 0 
              },
              { 
                transform: 'scale(1) rotate(0deg)',
                opacity: 1 
              }
            ],
            {
              duration: 800,
              delay: 200,
              easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
              fill: 'forwards'
            }
          );
        }
      }, index * this.config.staggerDelay);
    });
  }
  
  // ==================== 卡片交互 ====================
  setupCardInteractions() {
    this.cards.forEach((card, index) => {
      const icon = card.querySelector('.intro-feature-icon');
      const title = card.querySelector('.intro-feature-title');
      const desc = card.querySelector('.intro-feature-desc');
      
      // 鼠标进入
      card.addEventListener('mouseenter', () => {
        this.setState({ activeCard: index });
        
        // Icon 动画 - 超强旋转缩放
        if (icon) {
          icon.animate(
            [
              { transform: 'scale(1) rotate(0deg)' },
              { transform: 'scale(1.15) rotate(-8deg)' }
            ],
            {
              duration: 500,
              easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
              fill: 'forwards'
            }
          );
          
          // Icon SVG 额外动画
          const svg = icon.querySelector('svg');
          if (svg) {
            svg.animate(
              [
                { filter: 'drop-shadow(0 2px 8px rgba(139, 92, 246, 0.3))' },
                { filter: 'drop-shadow(0 8px 24px rgba(139, 92, 246, 0.6))' }
              ],
              {
                duration: 500,
                easing: 'ease-out',
                fill: 'forwards'
              }
            );
          }
        }
        
        // Title 动画 - 弹性上移
        if (title) {
          title.animate(
            [
              { transform: 'translateY(0) scale(1)' },
              { transform: 'translateY(-4px) scale(1.02)' }
            ],
            {
              duration: 400,
              easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
              fill: 'forwards'
            }
          );
        }
        
        // Description 动画
        if (desc) {
          desc.animate(
            [
              { opacity: 0.6, transform: 'translateY(0)' },
              { opacity: 0.8, transform: 'translateY(-2px)' }
            ],
            {
              duration: 400,
              easing: 'ease-out',
              fill: 'forwards'
            }
          );
        }
        
        // 添加强烈的脉冲效果
        this.createPulseEffect(card);
        
        // 添加粒子效果
        this.createParticleEffect(card);
      });
      
      // 鼠标离开
      card.addEventListener('mouseleave', () => {
        this.setState({ activeCard: null });
        
        if (icon) {
          icon.animate(
            [
              { transform: 'scale(1.1) rotate(5deg)' },
              { transform: 'scale(1) rotate(0deg)' }
            ],
            {
              duration: 400,
              easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
              fill: 'forwards'
            }
          );
        }
        
        if (title) {
          title.animate(
            [
              { transform: 'translateY(-2px)' },
              { transform: 'translateY(0)' }
            ],
            {
              duration: 300,
              easing: 'ease-out',
              fill: 'forwards'
            }
          );
        }
      });
      
      // 点击效果（类似 React onClick）
      card.addEventListener('click', () => {
        this.handleCardClick(card, index);
      });
    });
  }
  
  // ==================== 脉冲效果 ====================
  createPulseEffect(card) {
    const pulse = document.createElement('div');
    pulse.style.cssText = `
      position: absolute;
      top: 50%;
      left: 50%;
      width: 100%;
      height: 100%;
      background: radial-gradient(
        circle, 
        rgba(139, 92, 246, 0.2) 0%, 
        rgba(59, 130, 246, 0.1) 50%,
        transparent 70%
      );
      border-radius: 24px;
      pointer-events: none;
      transform: translate(-50%, -50%) scale(0);
    `;
    
    card.appendChild(pulse);
    
    pulse.animate(
      [
        { transform: 'translate(-50%, -50%) scale(0)', opacity: 1 },
        { transform: 'translate(-50%, -50%) scale(1.5)', opacity: 0 }
      ],
      {
        duration: 800,
        easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
      }
    ).onfinish = () => pulse.remove();
  }
  
  // ==================== 粒子效果 ====================
  createParticleEffect(card) {
    const particleCount = 6;
    
    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement('div');
      const angle = (Math.PI * 2 * i) / particleCount;
      const distance = 80;
      const x = Math.cos(angle) * distance;
      const y = Math.sin(angle) * distance;
      
      particle.style.cssText = `
        position: absolute;
        top: 50%;
        left: 50%;
        width: 4px;
        height: 4px;
        background: linear-gradient(
          135deg,
          rgba(139, 92, 246, 0.8),
          rgba(59, 130, 246, 0.8)
        );
        border-radius: 50%;
        pointer-events: none;
        box-shadow: 0 0 8px rgba(139, 92, 246, 0.6);
      `;
      
      card.appendChild(particle);
      
      particle.animate(
        [
          { 
            transform: 'translate(-50%, -50%) translate(0, 0) scale(1)',
            opacity: 1
          },
          { 
            transform: `translate(-50%, -50%) translate(${x}px, ${y}px) scale(0)`,
            opacity: 0
          }
        ],
        {
          duration: 600,
          delay: i * 50,
          easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
        }
      ).onfinish = () => particle.remove();
    }
  }
  
  // ==================== 卡片点击处理 ====================
  handleCardClick(card, index) {
    // 微妙的按压动画
    card.animate(
      [
        { transform: 'scale(1) translateY(-4px)' },
        { transform: 'scale(0.98) translateY(-2px)' },
        { transform: 'scale(1) translateY(-4px)' }
      ],
      {
        duration: 200,
        easing: 'ease-out'
      }
    );
    
    console.log(`Feature card ${index + 1} clicked`);
  }
  
  // ==================== 视差效果 ====================
  setupParallaxEffect() {
    let ticking = false;
    
    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          this.updateParallax();
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }
  
  updateParallax() {
    if (!this.state.isVisible) return;
    
    const rect = this.section.getBoundingClientRect();
    const scrollPercent = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
    
    if (scrollPercent >= 0 && scrollPercent <= 1) {
      this.cards.forEach((card, index) => {
        const offset = (index - 1) * 20 * this.config.parallaxIntensity;
        const translateY = (scrollPercent - 0.5) * offset;
        card.style.transform = `translateY(${translateY}px)`;
      });
    }
  }
  
  // ==================== 滚动动画 ====================
  setupScrollAnimations() {
    const divider = this.section.querySelector('.intro-divider');
    if (!divider) return;
    
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            divider.animate(
              [
                { width: '0px', opacity: 0 },
                { width: '200px', opacity: 1 }
              ],
              {
                duration: 1000,
                delay: 400,
                easing: 'ease-out',
                fill: 'forwards'
              }
            );
          }
        });
      },
      { threshold: 0.5 }
    );
    
    observer.observe(divider);
  }
  
  // ==================== 公共方法 ====================
  destroy() {
    // 类似 React componentWillUnmount
    this.cards.forEach(card => {
      const newCard = card.cloneNode(true);
      card.replaceWith(newCard);
    });
  }
}

// ==================== 自动初始化 ====================
document.addEventListener('DOMContentLoaded', () => {
  if (document.querySelector('.intro-section')) {
    const introMotion = new IntroMotion('.intro-section');
    window.introMotion = introMotion;
    
    console.log('%c✨ 介绍模块动画已初始化', 
      'background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 8px 16px; border-radius: 4px; font-weight: bold;'
    );
  }
});
