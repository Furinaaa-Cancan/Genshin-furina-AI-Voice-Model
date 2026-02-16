# 芙宁娜官方网站

一个现代化、优雅的芙宁娜角色展示网站，采用纯前端技术构建。

## 🌊 项目特点

- ✨ **现代化设计**：采用水元素主题，蓝色渐变色系
- 📱 **完全响应式**：适配桌面、平板和移动设备
- 🎨 **优雅动画**：流畅的过渡效果和交互动画
- 🎭 **水波纹效果**：动态粒子背景和水流动画
- ⚡ **性能优化**：使用节流函数和IntersectionObserver
- 🎯 **无框架依赖**：纯HTML、CSS、JavaScript实现

## 📁 项目结构

```
furina-website/
├── index.html              # 主页面
├── css/
│   └── style.css          # 样式文件
├── js/
│   └── script.js          # 交互脚本
├── assets/
│   ├── images/            # 图片资源文件夹
│   └── fonts/             # 字体文件夹（可选）
└── README.md              # 项目说明
```

## 🎨 设计系统

### 颜色方案
- **主色调**：#4A90E2 (水蓝色)
- **辅助色**：#7CB8E8 (浅蓝色)
- **强调色**：#A8D8FF (亮蓝色)
- **背景色**：#0A1128 (深蓝黑)

### 字体
- **标题字体**：Noto Serif SC (思源宋体)
- **正文字体**：Noto Sans SC (思源黑体)

## 🖼️ 添加图片

### 图片位置和命名建议

将您的芙宁娜图片放入 `assets/images/` 文件夹，建议使用以下命名规范：

```
assets/images/
├── hero-bg.jpg            # 主页背景图（推荐尺寸：1920x1080px）
├── profile.jpg            # 简介区域形象图（推荐尺寸：800x1200px）
├── gallery/               # 画廊图片文件夹
│   ├── furina-01.jpg     # 画廊图片1（推荐尺寸：1200x900px）
│   ├── furina-02.jpg     # 画廊图片2
│   ├── furina-03.jpg     # 画廊图片3
│   ├── furina-04.jpg     # 画廊图片4
│   ├── furina-05.jpg     # 画廊图片5
│   └── furina-06.jpg     # 画廊图片6
└── icons/                 # 图标文件夹
    └── favicon.ico       # 网站图标
```

### 如何在HTML中使用图片

#### 1. 主页背景图
在 `index.html` 中找到 `.hero-background`，添加背景图片：

```html
<div class="hero-background" style="background-image: url('assets/images/hero-bg.jpg');">
```

或者在 `css/style.css` 中修改：

```css
.hero-background {
    background-image: url('../assets/images/hero-bg.jpg');
    background-size: cover;
    background-position: center;
}
```

#### 2. 简介区域形象图
替换 `.image-placeholder`：

```html
<!-- 原来的占位符 -->
<div class="image-placeholder">
    <span>芙宁娜形象</span>
</div>

<!-- 替换为实际图片 -->
<img src="assets/images/profile.jpg" alt="芙宁娜" class="about-image-img">
```

并在CSS中添加样式：

```css
.about-image-img {
    width: 100%;
    height: auto;
    border-radius: var(--radius-lg);
    border: 2px solid rgba(74, 144, 226, 0.3);
}
```

#### 3. 画廊图片
替换画廊占位符：

```html
<!-- 原来的占位符 -->
<div class="gallery-image-placeholder">
    <span>图片 1</span>
</div>

<!-- 替换为实际图片 -->
<img src="assets/images/gallery/furina-01.jpg" alt="芙宁娜画廊图片1">
```

## 🚀 使用方法

### 快速开始

1. **直接打开**：双击 `index.html` 文件即可在浏览器中查看
2. **本地服务器**：推荐使用本地服务器以获得最佳体验

#### 使用Python启动本地服务器

```bash
# Python 3
cd furina-website
python -m http.server 8000

# 然后在浏览器访问：http://localhost:8000
```

#### 使用Node.js启动本地服务器

```bash
# 安装http-server
npm install -g http-server

# 启动服务器
cd furina-website
http-server -p 8000

# 然后在浏览器访问：http://localhost:8000
```

#### 使用VS Code Live Server

1. 安装 "Live Server" 扩展
2. 右键点击 `index.html`
3. 选择 "Open with Live Server"

## ✨ 功能列表

### 已实现功能

- [x] 响应式导航栏
- [x] 移动端菜单切换
- [x] 平滑滚动导航
- [x] 动态背景效果
- [x] 水波纹粒子动画
- [x] 画廊图片查看器
- [x] 图片模态框
- [x] 表单验证
- [x] 滚动动画
- [x] 时间轴展示
- [x] 按钮涟漪效果
- [x] 性能优化（节流）

### 可扩展功能

- [ ] 多语言支持
- [ ] 暗色/亮色主题切换
- [ ] 图片懒加载
- [ ] 视频播放器
- [ ] 音乐播放器
- [ ] 3D模型展示
- [ ] 留言板系统
- [ ] 社交媒体集成

## 📱 浏览器兼容性

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ✅ 移动端浏览器

## 🎯 SEO优化建议

1. **添加网站图标**：
```html
<link rel="icon" type="image/png" href="assets/images/icons/favicon.ico">
```

2. **添加Open Graph标签**（用于社交媒体分享）：
```html
<meta property="og:title" content="芙宁娜官方网站">
<meta property="og:description" content="枫丹的水神，正义的化身">
<meta property="og:image" content="assets/images/profile.jpg">
<meta property="og:url" content="https://your-domain.com">
```

3. **添加结构化数据**：
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Person",
  "name": "芙宁娜",
  "description": "枫丹的水神"
}
</script>
```

## 🔧 自定义配置

### 修改主题颜色

在 `css/style.css` 文件顶部的 `:root` 部分修改CSS变量：

```css
:root {
    --primary-color: #4A90E2;  /* 修改主色调 */
    --primary-dark: #2E5F8F;   /* 修改暗色调 */
    --primary-light: #6CB4FF;  /* 修改亮色调 */
}
```

### 修改动画速度

```css
:root {
    --transition-fast: 0.2s ease;    /* 快速过渡 */
    --transition-normal: 0.3s ease;  /* 正常过渡 */
    --transition-slow: 0.5s ease;    /* 慢速过渡 */
}
```

## 📝 内容更新指南

### 更新文字内容

直接在 `index.html` 中修改对应的文字内容即可。主要内容区域：

- **英雄区域**：标题、副标题、引言
- **简介区域**：基本信息、角色特点
- **画廊区域**：图片标题
- **故事区域**：时间轴事件
- **联系区域**：表单标签

### 添加新的区块

参考现有的section结构，复制并修改：

```html
<section id="new-section" class="new-section">
    <div class="container">
        <div class="section-header">
            <h2 class="section-title">新区块标题</h2>
            <div class="title-divider"></div>
            <p class="section-subtitle">副标题</p>
        </div>
        <!-- 您的内容 -->
    </div>
</section>
```

## 🎨 设计资源

建议使用以下工具处理图片：

- **在线压缩**：[TinyPNG](https://tinypng.com/)
- **图片编辑**：Photoshop, GIMP, Figma
- **渐变生成**：[CSS Gradient](https://cssgradient.io/)
- **颜色搭配**：[Coolors](https://coolors.co/)

## 📞 技术支持

如有问题或建议，请通过网站联系表单提交。

## 📄 许可证

本项目仅用于展示和学习目的。

---

**制作于 2025年**  
*正义、优雅、永恒*

