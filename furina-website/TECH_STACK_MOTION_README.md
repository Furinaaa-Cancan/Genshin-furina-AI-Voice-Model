# 🎨 Tech Stack Motion - Framer Motion 风格动画系统

## 概述

一个受 **Framer Motion** 启发的技术栈展示动画系统，使用原生 **Web Animations API** 实现，无需 React 依赖。

## ✨ 特性

### 🎯 核心功能
- ✅ **无限循环滚动** - 流畅的水平滚动动画
- ✅ **悬停暂停** - 鼠标悬停时暂停滚动
- ✅ **入场动画** - 交错渐入效果（Stagger）
- ✅ **微交互** - 悬停放大、旋转、位移
- ✅ **点击反馈** - 类似 `whileTap` 的按压效果
- ✅ **性能优化** - Intersection Observer 自动控制

### 🎬 Framer Motion 概念映射

| Framer Motion | Tech Stack Motion |
|---------------|-------------------|
| `animate` | Web Animations API |
| `initial` → `animate` | `setupEntranceAnimation()` |
| `whileHover` | `mouseenter` + `animate()` |
| `whileTap` | `mousedown` + `animate()` |
| `transition` | `easing` + `duration` |
| `stagger` | `delay: index * 80` |
| `controls.start()` | `play()` |
| `controls.stop()` | `pause()` |

## 📦 文件结构

```
furina-website/
├── js/
│   └── tech-stack-motion.js    # 动画核心逻辑
├── css/
│   └── tech-stack-simple.css   # 样式定义
└── index.html                   # HTML结构
```

## 🚀 使用方法

### 基础使用

动画会自动初始化，无需手动配置：

```html
<!-- HTML -->
<div class="tech-logos">
  <div class="tech-logos-track">
    <div class="tech-logo-item">
      <svg>...</svg>
      <span>React</span>
    </div>
    <!-- 更多 logo... -->
  </div>
</div>

<!-- 引入脚本 -->
<script src="js/tech-stack-motion.js"></script>
```

### 高级控制

通过控制台或脚本访问全局实例：

```javascript
// 暂停动画
window.techStackMotion.pause();

// 继续播放
window.techStackMotion.play();

// 加速（20秒一轮）
window.techStackMotion.setSpeed(20000);

// 反转方向
window.techStackMotion.reverse();

// 跳转到10秒位置
window.techStackMotion.seek(10000);

// 更新配置
window.techStackMotion.updateConfig({
  hoverScale: 1.1,
  hoverOpacity: 0.9
});
```

## ⚙️ 配置选项

```javascript
config = {
  duration: 40000,              // 滚动周期（毫秒）
  easing: 'linear',             // 缓动函数
  hoverScale: 1.05,             // 悬停放大比例
  hoverOpacity: 0.85,           // 悬停不透明度
  normalOpacity: 0.35,          // 正常不透明度
  transitionDuration: 300,      // 过渡时长
  transitionEasing: 'cubic-bezier(0.4, 0, 0.2, 1)'  // 过渡缓动
}
```

## 🎨 动画效果详解

### 1. 入场动画（Initial → Animate）
```javascript
// 类似 Framer Motion:
// initial={{ opacity: 0, y: 20, filter: 'blur(4px)' }}
// animate={{ opacity: 0.35, y: 0, filter: 'blur(0)' }}
// transition={{ staggerChildren: 0.08 }}

setupEntranceAnimation() {
  this.items.forEach((item, index) => {
    item.animate([
      { opacity: 0, transform: 'translateY(20px)', filter: 'blur(4px)' },
      { opacity: 0.35, transform: 'translateY(0)', filter: 'blur(0px)' }
    ], {
      duration: 600,
      delay: index * 80,  // Stagger effect
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
      fill: 'forwards'
    });
  });
}
```

### 2. 悬停效果（WhileHover）
```javascript
// 类似 Framer Motion:
// whileHover={{ 
//   scale: 1.05, 
//   opacity: 0.85, 
//   y: -2 
// }}

item.animate([
  { opacity: 0.35, transform: 'scale(1) translateY(0)' },
  { opacity: 0.85, transform: 'scale(1.05) translateY(-2px)' }
], {
  duration: 300,
  fill: 'forwards',
  easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
});
```

### 3. 点击效果（WhileTap）
```javascript
// 类似 Framer Motion:
// whileTap={{ scale: 0.95 }}

item.addEventListener('mousedown', () => {
  item.animate([
    { transform: 'scale(1.05)' },
    { transform: 'scale(0.95)' }
  ], {
    duration: 100,
    fill: 'forwards',
    easing: 'ease-out'
  });
});
```

## 🎯 性能优化

### Intersection Observer
```javascript
// 仅在视口内时播放动画
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      this.animation?.play();
    } else {
      this.animation?.pause();
    }
  });
}, { threshold: 0.1 });
```

### Visibility API
```javascript
// 页面标签隐藏时暂停动画
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    this.animation?.pause();
  } else if (!this.isPaused) {
    this.animation?.play();
  }
});
```

## 🆚 与 Framer Motion 对比

### 优势
- ✅ **零依赖** - 无需 React 或其他库
- ✅ **极小体积** - 约 5KB（未压缩）
- ✅ **原生性能** - 直接使用浏览器 API
- ✅ **易于集成** - 适用于任何项目

### 劣势
- ❌ 需要手动管理生命周期
- ❌ 没有 Spring 物理动画
- ❌ 声明式程度较低

## 🔧 调试技巧

### 控制台命令
```javascript
// 查看当前配置
console.log(window.techStackMotion.config);

// 查看动画状态
console.log(window.techStackMotion.animation);

// 暂停并跳转到特定时刻
window.techStackMotion.pause();
window.techStackMotion.seek(5000);
```

### 性能监控
```javascript
// 监听动画帧
window.techStackMotion.animation.addEventListener('finish', () => {
  console.log('动画完成一轮');
});
```

## 📚 进一步学习

- [Web Animations API - MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API)
- [Framer Motion - 官方文档](https://www.framer.com/motion/)
- [Motion One - 轻量级替代](https://motion.dev)

## 🎉 效果预览

```
Built with modern AI technologies
      (小字灰色标题)

⚛️ React   🐍 Python   ⚡ FastAPI   🎯 Ollama   📱 Qwen2.5   🔊 GPT-SoVITS
← ← ← ← ← ← (缓慢滚动，40秒一轮) ← ← ← ← ← ←

悬停效果：
✨ 整体放大 5%
✨ 不透明度提升到 85%
✨ 向上浮动 2px
✨ SVG 旋转 5° + 放大 10%
✨ 文字右移 2px + 变亮
```

## 📄 许可

MIT License - 自由使用和修改
