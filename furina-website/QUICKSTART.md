# 🚀 快速开始指南

欢迎使用芙宁娜网站！这是一个简单的指南，帮助您快速上手。

## ⚡ 三步启动

### 1️⃣ 打开网站
最简单的方式：
- 直接双击 `index.html` 文件
- 网站会在您的默认浏览器中打开

### 2️⃣ 添加图片（可选）
- 将芙宁娜的图片放入 `assets/images/` 文件夹
- 参考 `assets/images/README.md` 了解详细说明
- 初次查看可以先使用占位符

### 3️⃣ 自定义内容（可选）
- 编辑 `index.html` 修改文字内容
- 编辑 `css/style.css` 调整样式和颜色
- 所有改动保存后刷新浏览器即可看到效果

## 🌐 推荐使用本地服务器

使用本地服务器可以获得更好的体验：

### 方法1：Python（最简单）
```bash
cd furina-website
python3 -m http.server 8000
```
然后访问：http://localhost:8000

### 方法2：VS Code Live Server
1. 在VS Code中打开项目文件夹
2. 右键点击 `index.html`
3. 选择 "Open with Live Server"

## 📸 添加图片示例

### 快速替换简介图片
1. 将您的芙宁娜图片重命名为 `profile.jpg`
2. 放入 `assets/images/` 文件夹
3. 编辑 `index.html`，找到简介区域的 `.image-placeholder`
4. 替换为：
```html
<img src="assets/images/profile.jpg" alt="芙宁娜" 
     style="width: 100%; border-radius: 16px; border: 2px solid rgba(74, 144, 226, 0.3);">
```

### 快速添加画廊图片
1. 准备6张图片，命名为 `furina-01.jpg` 到 `furina-06.jpg`
2. 放入 `assets/images/gallery/` 文件夹（需先创建gallery文件夹）
3. 编辑 `index.html`，找到 `.gallery-image-placeholder`
4. 替换为：
```html
<img src="assets/images/gallery/furina-01.jpg" alt="芙宁娜" 
     style="width: 100%; height: 100%; object-fit: cover; border-radius: 16px;">
```

## 🎨 快速自定义

### 修改主题颜色
打开 `css/style.css`，在开头找到 `:root` 部分：

```css
:root {
    --primary-color: #4A90E2;  /* 改成你喜欢的颜色 */
}
```

### 修改文字内容
打开 `index.html`，直接搜索并修改：
- 标题：搜索 "芙宁娜"
- 副标题：搜索 "正义、优雅、永恒"
- 其他内容：根据页面区域查找修改

## ✅ 功能检查清单

打开网站后，测试这些功能：

- [ ] 导航栏可以点击跳转
- [ ] 滚动时导航栏背景变化
- [ ] 移动端菜单可以切换（缩小浏览器窗口测试）
- [ ] 画廊图片点击显示大图
- [ ] 表单可以填写（虽然不会真实发送）
- [ ] 所有按钮有悬停效果
- [ ] 页面滚动时元素有淡入动画

## 🐛 常见问题

### Q: 为什么图片不显示？
A: 检查图片路径是否正确，文件名是否匹配（注意大小写）

### Q: 为什么样式没有生效？
A: 清除浏览器缓存，或按 Ctrl+F5 (Windows) / Cmd+Shift+R (Mac) 强制刷新

### Q: 手机上如何查看？
A: 如果在本地服务器上运行，确保手机和电脑在同一WiFi网络，使用电脑的IP地址访问

### Q: 可以发布到网上吗？
A: 可以！推荐使用 GitHub Pages, Netlify 或 Vercel 等免费托管服务

## 📱 移动端测试

在浏览器中按 F12 打开开发者工具：
1. 点击设备切换按钮（手机图标）
2. 选择不同设备尺寸测试
3. 确保所有功能正常工作

## 🎯 下一步

- 📖 阅读完整的 `README.md` 了解更多细节
- 🖼️ 查看 `assets/images/README.md` 了解图片规格
- 🎨 根据自己的喜好自定义网站
- 🌐 考虑发布到互联网上分享

## 💡 小贴士

1. **边改边看**：修改代码后记得保存并刷新浏览器
2. **备份重要文件**：修改前复制一份原文件
3. **使用版本控制**：推荐使用 Git 管理代码
4. **优化图片**：大图片会导致加载慢，记得压缩

## 📞 需要帮助？

遇到问题时：
1. 检查浏览器控制台（F12）是否有错误信息
2. 确认文件路径和命名正确
3. 参考 `README.md` 中的详细说明

---

**祝您使用愉快！** 🌊✨

*"审判一切不公，这就是我的使命"*

