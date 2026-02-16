/**
 * Curved Loop - React Bits Style
 * 弧形文本循环动画
 */

class CurvedLoop {
  constructor(selector, options = {}) {
    this.container = document.querySelector(selector);
    if (!this.container) return;
    
    this.config = {
      marqueeText: options.marqueeText || '',
      speed: options.speed || 2,
      curveAmount: options.curveAmount || 400,
      direction: options.direction || 'left',
      interactive: options.interactive !== undefined ? options.interactive : true,
      className: options.className || '',
      ...options
    };
    
    this.state = {
      spacing: 0,
      offset: 0,
      isDragging: false,
      lastX: 0,
      velocity: 0,
      ready: false
    };
    
    this.refs = {
      svg: null,
      measureText: null,
      textPath: null,
      path: null
    };
    
    this.animationFrame = null;
    this.uniqueId = `curve-${Math.random().toString(36).substr(2, 9)}`;
    
    this.init();
  }
  
  init() {
    this.createSVG();
    this.measureText();
    this.setupEventListeners();
    this.startAnimation();
  }
  
  createSVG() {
    // 处理文本，添加空格
    const hasTrailing = /\s|\u00A0$/.test(this.config.marqueeText);
    this.text = (hasTrailing ? this.config.marqueeText.replace(/\s+$/, '') : this.config.marqueeText) + '\u00A0';
    
    // 生成路径
    const pathD = `M-100,60 Q720,${60 + this.config.curveAmount} 1540,60`;
    
    // 创建SVG结构
    this.container.innerHTML = `
      <svg class="curved-loop-svg" viewBox="0 0 1440 ${120 + this.config.curveAmount}" preserveAspectRatio="xMidYMid meet">
        <!-- 测量文本 -->
        <text class="curved-loop-measure" style="visibility: hidden; opacity: 0; pointer-events: none;">
          ${this.text}
        </text>
        
        <!-- 路径定义 -->
        <defs>
          <path id="${this.uniqueId}" d="${pathD}" fill="none" stroke="transparent" />
        </defs>
        
        <!-- 实际显示的文本 -->
        <text class="curved-loop-text ${this.config.className}" font-weight="bold">
          <textPath href="#${this.uniqueId}" startOffset="0">
          </textPath>
        </text>
      </svg>
    `;
    
    // 获取引用
    this.refs.svg = this.container.querySelector('.curved-loop-svg');
    this.refs.measureText = this.container.querySelector('.curved-loop-measure');
    this.refs.textPath = this.container.querySelector('textPath');
    this.refs.path = this.container.querySelector('path');
  }
  
  measureText() {
    // 测量单个文本的长度
    const length = this.refs.measureText.getComputedTextLength();
    this.state.spacing = length;
    
    // 计算需要重复多少次文本来填满路径
    const pathLength = 1800; // 估计的路径长度
    const repeatCount = Math.ceil(pathLength / length) + 2;
    
    // 生成重复文本
    this.totalText = Array(repeatCount).fill(this.text).join('');
    
    // 更新textPath内容
    this.refs.textPath.textContent = this.totalText;
    
    // 设置初始偏移
    this.state.offset = -length;
    this.refs.textPath.setAttribute('startOffset', this.state.offset + 'px');
    
    this.state.ready = true;
    this.container.style.visibility = 'visible';
  }
  
  setupEventListeners() {
    if (!this.config.interactive) return;
    
    this.container.style.cursor = 'grab';
    
    this.container.addEventListener('pointerdown', (e) => {
      this.state.isDragging = true;
      this.state.lastX = e.clientX;
      this.state.velocity = 0;
      this.container.style.cursor = 'grabbing';
      this.container.setPointerCapture(e.pointerId);
    });
    
    this.container.addEventListener('pointermove', (e) => {
      if (!this.state.isDragging) return;
      
      const dx = e.clientX - this.state.lastX;
      this.state.lastX = e.clientX;
      this.state.velocity = dx;
      
      this.updateOffset(this.state.offset + dx);
    });
    
    const endDrag = () => {
      if (!this.state.isDragging) return;
      this.state.isDragging = false;
      this.container.style.cursor = 'grab';
      
      // 根据拖拽速度设置方向
      this.config.direction = this.state.velocity > 0 ? 'right' : 'left';
    };
    
    this.container.addEventListener('pointerup', endDrag);
    this.container.addEventListener('pointerleave', endDrag);
  }
  
  updateOffset(newOffset) {
    const wrapPoint = this.state.spacing;
    
    // 循环偏移
    if (newOffset <= -wrapPoint) {
      newOffset += wrapPoint;
    }
    if (newOffset > 0) {
      newOffset -= wrapPoint;
    }
    
    this.state.offset = newOffset;
    this.refs.textPath.setAttribute('startOffset', newOffset + 'px');
  }
  
  startAnimation() {
    const animate = () => {
      if (!this.state.isDragging && this.state.ready) {
        const delta = this.config.direction === 'right' ? this.config.speed : -this.config.speed;
        this.updateOffset(this.state.offset + delta);
      }
      
      this.animationFrame = requestAnimationFrame(animate);
    };
    
    animate();
  }
  
  destroy() {
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
    }
  }
}

// 自动初始化
document.addEventListener('DOMContentLoaded', () => {
  const techCurvedLoop = document.querySelector('.tech-curved-loop');
  
  if (techCurvedLoop) {
    new CurvedLoop('.tech-curved-loop', {
      marqueeText: 'React ✦ Python ✦ FastAPI ✦ Ollama ✦ Qwen2.5 ✦ GPT-SoVITS ✦ ',
      speed: 1.5,
      curveAmount: 350,
      direction: 'left',
      interactive: true,
      className: 'tech-curved-text'
    });
  }
  
  console.log('%c🌈 Curved Loop 已初始化', 
    'background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 8px 16px; border-radius: 4px; font-weight: bold;'
  );
});
