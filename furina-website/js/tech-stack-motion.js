/**
 * Tech Stack Animation - Framer Motion Style
 * 使用 Web Animations API 实现流畅的动画效果
 * 灵感来自 Framer Motion 的声明式动画理念
 */

class TechStackMotion {
  constructor(containerSelector) {
    this.container = document.querySelector(containerSelector);
    this.track = this.container?.querySelector('.tech-logos-track');
    this.items = this.container?.querySelectorAll('.tech-logo-item');
    
    if (!this.container || !this.track) {
      console.error('Tech stack container not found');
      return;
    }
    
    this.isPaused = false;
    this.animation = null;
    this.config = {
      duration: 50000, // 50秒完成一轮（更慢更优雅）
      easing: 'linear',
      hoverScale: 1.02, // 更微妙的放大
      hoverOpacity: 0.75, // 更低调的亮度
      normalOpacity: 0.28, // 更低的基础透明度
      transitionDuration: 400, // 稍慢的过渡
      transitionEasing: 'cubic-bezier(0.4, 0, 0.2, 1)' // Framer Motion 默认缓动
    };
    
    this.init();
  }
  
  init() {
    // 计算需要滚动的距离（一半宽度）
    const trackWidth = this.track.scrollWidth / 2;
    
    // 使用 Web Animations API 创建无限循环动画
    // 类似 Framer Motion 的 animate={{ x: [0, -trackWidth] }}
    this.animation = this.track.animate(
      [
        { transform: 'translateX(0)', offset: 0 },
        { transform: `translateX(-${trackWidth}px)`, offset: 1 }
      ],
      {
        duration: this.config.duration,
        iterations: Infinity,
        easing: this.config.easing,
        fill: 'both'
      }
    );
    
    // 添加入场动画（类似 Framer Motion 的 initial + animate）
    this.setupEntranceAnimation();
    
    // 添加悬停暂停功能（类似 whileHover）
    this.setupHoverPause();
    
    // 添加每个 item 的悬停效果（类似 whileHover 变体）
    this.setupItemHover();
    
    // 添加视口可见性检测（性能优化）
    this.setupVisibilityControl();
    
    // 添加 Intersection Observer（仅在可见时播放）
    this.setupIntersectionObserver();
  }
  
  setupEntranceAnimation() {
    // 给每个 item 添加渐入动画（类似 Framer Motion 的 stagger）
    this.items.forEach((item, index) => {
      item.style.opacity = '0';
      item.animate(
        [
          { 
            opacity: 0, 
            transform: 'translateY(16px)',
            filter: 'blur(8px)'
          },
          { 
            opacity: this.config.normalOpacity, 
            transform: 'translateY(0)',
            filter: 'blur(0px)'
          }
        ],
        {
          duration: 800, // 更慢的入场
          delay: index * 60, // 更短的交错延迟
          easing: this.config.transitionEasing,
          fill: 'forwards'
        }
      );
    });
  }
  
  setupIntersectionObserver() {
    // 仅当技术栈在视口内时播放动画
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && !this.isPaused) {
            this.animation?.play();
          } else {
            this.animation?.pause();
          }
        });
      },
      { threshold: 0.1 }
    );
    
    observer.observe(this.container);
  }
  
  setupHoverPause() {
    this.container.addEventListener('mouseenter', () => {
      if (this.animation) {
        this.animation.pause();
        this.isPaused = true;
      }
    });
    
    this.container.addEventListener('mouseleave', () => {
      if (this.animation && this.isPaused) {
        this.animation.play();
        this.isPaused = false;
      }
    });
  }
  
  setupItemHover() {
    // 类似 Framer Motion 的 whileHover 和 whileTap 变体
    this.items.forEach(item => {
      const svg = item.querySelector('svg');
      const span = item.querySelector('span');
      
      // 鼠标进入：放大、提亮、微移
      item.addEventListener('mouseenter', () => {
        // Item 本身的动画
        item.animate(
          [
            { 
              opacity: this.config.normalOpacity, 
              transform: 'scale(1) translateY(0)' 
            },
            { 
              opacity: this.config.hoverOpacity, 
              transform: `scale(${this.config.hoverScale}) translateY(-2px)` 
            }
          ],
          {
            duration: this.config.transitionDuration,
            fill: 'forwards',
            easing: this.config.transitionEasing
          }
        );
        
        // SVG 图标的动画（微妙的缩放，不旋转）
        if (svg) {
          svg.animate(
            [
              { transform: 'scale(1)', opacity: 0.5 },
              { transform: 'scale(1.08)', opacity: 0.85 }
            ],
            {
              duration: this.config.transitionDuration,
              fill: 'forwards',
              easing: this.config.transitionEasing
            }
          );
        }
        
        // 文字的动画（微妙提亮）
        if (span) {
          span.animate(
            [
              { opacity: 0.45 },
              { opacity: 0.85 }
            ],
            {
              duration: this.config.transitionDuration,
              fill: 'forwards',
              easing: this.config.transitionEasing
            }
          );
        }
      });
      
      // 鼠标离开：恢复原状
      item.addEventListener('mouseleave', () => {
        item.animate(
          [
            { 
              opacity: this.config.hoverOpacity, 
              transform: `scale(${this.config.hoverScale}) translateY(-2px)` 
            },
            { 
              opacity: this.config.normalOpacity, 
              transform: 'scale(1) translateY(0)' 
            }
          ],
          {
            duration: this.config.transitionDuration,
            fill: 'forwards',
            easing: this.config.transitionEasing
          }
        );
        
        if (svg) {
          svg.animate(
            [
              { transform: 'scale(1.08)', opacity: 0.85 },
              { transform: 'scale(1)', opacity: 0.5 }
            ],
            {
              duration: this.config.transitionDuration,
              fill: 'forwards',
              easing: this.config.transitionEasing
            }
          );
        }
        
        if (span) {
          span.animate(
            [
              { opacity: 0.85 },
              { opacity: 0.45 }
            ],
            {
              duration: this.config.transitionDuration,
              fill: 'forwards',
              easing: this.config.transitionEasing
            }
          );
        }
      });
      
      // 点击效果（类似 whileTap）
      item.addEventListener('mousedown', () => {
        item.animate(
          [
            { transform: `scale(${this.config.hoverScale}) translateY(-2px)` },
            { transform: 'scale(0.95) translateY(-2px)' }
          ],
          {
            duration: 100,
            fill: 'forwards',
            easing: 'ease-out'
          }
        );
      });
      
      item.addEventListener('mouseup', () => {
        item.animate(
          [
            { transform: 'scale(0.95) translateY(-2px)' },
            { transform: `scale(${this.config.hoverScale}) translateY(-2px)` }
          ],
          {
            duration: 150,
            fill: 'forwards',
            easing: 'ease-out'
          }
        );
      });
    });
  }
  
  setupVisibilityControl() {
    // 当页面标签不可见时暂停动画
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.animation?.pause();
      } else if (!this.isPaused) {
        this.animation?.play();
      }
    });
  }
  
  // ==================== 公共 API ====================
  
  /**
   * 暂停动画
   * 类似 Framer Motion 的 controls.stop()
   */
  pause() {
    this.animation?.pause();
    this.isPaused = true;
  }
  
  /**
   * 播放动画
   * 类似 Framer Motion 的 controls.start()
   */
  play() {
    this.animation?.play();
    this.isPaused = false;
  }
  
  /**
   * 设置动画速度
   * @param {number} duration - 新的持续时间（毫秒）
   */
  setSpeed(duration) {
    if (this.animation) {
      this.animation.playbackRate = this.config.duration / duration;
    }
  }
  
  /**
   * 反转动画方向
   * 类似 Framer Motion 的 direction: 'reverse'
   */
  reverse() {
    if (this.animation) {
      this.animation.reverse();
    }
  }
  
  /**
   * 跳转到特定时间
   * @param {number} time - 时间点（毫秒）
   */
  seek(time) {
    if (this.animation) {
      this.animation.currentTime = time;
    }
  }
  
  /**
   * 更新配置
   * @param {Object} newConfig - 新配置对象
   */
  updateConfig(newConfig) {
    this.config = { ...this.config, ...newConfig };
  }
  
  /**
   * 销毁实例并清理事件监听
   */
  destroy() {
    this.animation?.cancel();
    // 清理事件监听器
    this.items.forEach(item => {
      const newItem = item.cloneNode(true);
      item.replaceWith(newItem);
    });
  }
}

// ==================== 自动初始化 ====================
document.addEventListener('DOMContentLoaded', () => {
  // 检查是否存在技术栈容器
  if (document.querySelector('.tech-logos')) {
    const techStack = new TechStackMotion('.tech-logos');
    
    // 暴露到全局（用于调试和控制台交互）
    window.techStackMotion = techStack;
    
    // 提供控制台提示
    console.log('%c🎨 Tech Stack Motion 已初始化！', 
      'background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 8px 16px; border-radius: 4px; font-weight: bold;'
    );
    console.log('%c💡 使用 window.techStackMotion 访问动画实例', 
      'color: #667eea; font-weight: bold;'
    );
    console.log('可用方法: pause(), play(), setSpeed(ms), reverse(), seek(ms)');
  }
});
