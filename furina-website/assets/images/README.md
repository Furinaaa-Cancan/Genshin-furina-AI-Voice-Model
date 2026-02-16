# 图片资源文件夹

## 📸 图片使用指南

这个文件夹用于存放芙宁娜网站的所有图片资源。

## 📁 推荐的文件夹结构

```
images/
├── hero-bg.jpg           # 主页英雄区域背景图
├── profile.jpg           # 简介区域的芙宁娜形象图
├── gallery/              # 画廊图片文件夹
│   ├── furina-01.jpg
│   ├── furina-02.jpg
│   ├── furina-03.jpg
│   ├── furina-04.jpg
│   ├── furina-05.jpg
│   └── furina-06.jpg
├── icons/                # 图标和小图
│   └── favicon.ico
└── backgrounds/          # 其他背景图片
```

## 🖼️ 图片规格建议

### 主页背景图 (hero-bg.jpg)
- **推荐尺寸**：1920x1080px 或更高
- **格式**：JPG
- **文件大小**：建议压缩至 300KB 以下
- **描述**：用作主页顶部的背景图，应该展现芙宁娜的优雅气质

### 简介区域形象图 (profile.jpg)
- **推荐尺寸**：800x1200px (3:4 比例)
- **格式**：JPG 或 PNG
- **文件大小**：建议压缩至 200KB 以下
- **描述**：芙宁娜的全身或半身形象，清晰展现角色特点

### 画廊图片 (gallery/furina-*.jpg)
- **推荐尺寸**：1200x900px (4:3 比例)
- **格式**：JPG 或 PNG
- **文件大小**：每张建议压缩至 150KB 以下
- **数量**：默认6张，可以增加更多
- **描述**：各种精彩场景、表情、动作的芙宁娜图片

### 网站图标 (icons/favicon.ico)
- **推荐尺寸**：32x32px, 64x64px
- **格式**：ICO 或 PNG
- **描述**：显示在浏览器标签页的小图标

## 🎨 图片要求

### 质量要求
- 高清晰度，无模糊
- 色彩鲜艳，符合水元素蓝色主题
- 适当的对比度和亮度

### 风格要求
- 优雅、华丽的视觉风格
- 符合芙宁娜的角色特征
- 与网站整体蓝色调和谐统一

### 技术要求
- 使用现代图片格式（WebP优先，降级到JPG/PNG）
- 压缩优化，保持质量和加载速度的平衡
- 为不同设备提供不同尺寸（可选）

## 🛠️ 图片优化工具

### 在线工具
- [TinyPNG](https://tinypng.com/) - 无损压缩
- [Squoosh](https://squoosh.app/) - Google的图片优化工具
- [iLoveIMG](https://www.iloveimg.com/) - 批量处理

### 桌面工具
- Photoshop - 专业图片编辑
- GIMP - 免费开源替代方案
- XnConvert - 批量转换和调整大小

## 📝 使用步骤

### 步骤1：准备图片
1. 收集芙宁娜的高质量图片
2. 使用图片编辑工具调整到推荐尺寸
3. 进行压缩优化

### 步骤2：命名和组织
1. 按照推荐的命名规范重命名文件
2. 将文件放入相应的子文件夹
3. 确保文件名使用英文和数字（避免中文）

### 步骤3：更新HTML代码
在 `index.html` 中替换占位符为实际图片：

#### 主页背景
```html
<!-- 在CSS中 -->
.hero-background {
    background-image: url('../assets/images/hero-bg.jpg');
    background-size: cover;
    background-position: center;
}
```

#### 简介区域图片
```html
<!-- 替换这部分 -->
<div class="about-image">
    <img src="assets/images/profile.jpg" alt="芙宁娜" 
         style="width: 100%; border-radius: 16px;">
    <div class="image-decoration"></div>
</div>
```

#### 画廊图片
```html
<!-- 为每个gallery-item添加实际图片 -->
<div class="gallery-item">
    <img src="assets/images/gallery/furina-01.jpg" 
         alt="芙宁娜画廊图片1" 
         style="width: 100%; height: 100%; object-fit: cover;">
    <div class="gallery-overlay">
        <button class="view-btn">查看大图</button>
    </div>
</div>
```

## 🚀 性能优化建议

### 响应式图片
使用 `srcset` 为不同屏幕提供不同尺寸：

```html
<img src="assets/images/profile.jpg"
     srcset="assets/images/profile-small.jpg 480w,
             assets/images/profile-medium.jpg 768w,
             assets/images/profile-large.jpg 1200w"
     alt="芙宁娜">
```

### 懒加载
为画廊图片添加懒加载：

```html
<img src="assets/images/gallery/furina-01.jpg" 
     loading="lazy" 
     alt="芙宁娜">
```

### WebP格式
提供WebP格式的图片以获得更好的压缩率：

```html
<picture>
  <source srcset="assets/images/profile.webp" type="image/webp">
  <img src="assets/images/profile.jpg" alt="芙宁娜">
</picture>
```

## 📋 图片检查清单

上传图片前请检查：

- [ ] 图片尺寸符合推荐规格
- [ ] 文件大小已优化（不超过推荐值）
- [ ] 文件名使用英文命名
- [ ] 图片清晰度良好
- [ ] 色调与网站主题协调
- [ ] 所有路径在HTML中正确引用
- [ ] 在不同设备上测试显示效果

## 💡 创意建议

### 主页背景图
- 芙宁娜在审判台上的威严形象
- 水元素特效环绕的场景
- 枫丹歌剧院的华丽背景

### 画廊内容
1. 角色立绘
2. 战斗动作
3. 表情特写
4. 场景互动
5. 节日/活动主题
6. 粉丝艺术作品（需获得授权）

---

**提示**：请确保您有权使用这些图片，尊重原作者的版权。

