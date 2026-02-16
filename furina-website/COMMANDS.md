# 🔧 芙宁娜网站 - 终端命令速查表

## 🚀 快速启动网站

### 1. 进入项目目录
```bash
cd /Volumes/Seagate/Furinaaa/furina-ai/furina-website
```

### 2. 启动本地服务器（三选一）

#### 方法A：Python 3（推荐，最简单）
```bash
python3 -m http.server 8000
```
访问：http://localhost:8000

#### 方法B：Python 2
```bash
python -m SimpleHTTPServer 8000
```
访问：http://localhost:8000

#### 方法C：PHP
```bash
php -S localhost:8000
```
访问：http://localhost:8000

#### 方法D：Node.js http-server（需先安装）
```bash
# 安装
npm install -g http-server

# 启动
http-server -p 8000
```
访问：http://localhost:8000

### 3. 停止服务器
```bash
# 按 Ctrl + C 停止服务器
```

---

## 📁 文件管理命令

### 查看项目结构
```bash
cd /Volumes/Seagate/Furinaaa/furina-ai/furina-website
ls -la
```

### 查看详细目录树
```bash
find . -type f -not -path '*/\.*' | grep -v '.DS_Store'
```

### 创建画廊文件夹
```bash
mkdir -p assets/images/gallery
mkdir -p assets/images/icons
mkdir -p assets/images/backgrounds
```

---

## 🖼️ 图片处理命令

### 移动图片到项目
```bash
# 复制单张图片
cp /path/to/your/image.jpg assets/images/profile.jpg

# 批量复制多张图片
cp /path/to/images/*.jpg assets/images/gallery/

# 移动图片（剪切）
mv /path/to/your/image.jpg assets/images/
```

### 重命名图片
```bash
# 重命名单个文件
mv assets/images/old-name.jpg assets/images/profile.jpg

# 批量重命名画廊图片
cd assets/images/gallery
mv image1.jpg furina-01.jpg
mv image2.jpg furina-02.jpg
mv image3.jpg furina-03.jpg
# ... 以此类推
```

### 查看图片信息（macOS）
```bash
# 查看图片尺寸
sips -g pixelWidth -g pixelHeight assets/images/profile.jpg

# 批量查看所有图片尺寸
for img in assets/images/gallery/*.jpg; do
    echo "$img:"
    sips -g pixelWidth -g pixelHeight "$img"
done
```

### 调整图片大小（macOS）
```bash
# 调整单张图片大小（宽度1200px，保持比例）
sips -Z 1200 assets/images/profile.jpg

# 批量调整画廊图片大小
for img in assets/images/gallery/*.jpg; do
    sips -Z 1200 "$img"
done
```

---

## 📝 文件编辑命令

### 使用默认编辑器打开文件
```bash
# 打开HTML文件
open -a "Visual Studio Code" index.html
# 或使用其他编辑器
open -e index.html  # 使用TextEdit

# 打开CSS文件
open -a "Visual Studio Code" css/style.css

# 打开JS文件
open -a "Visual Studio Code" js/script.js
```

### 在终端中快速查看文件
```bash
# 查看HTML文件头部
head -n 50 index.html

# 查看CSS变量定义
head -n 100 css/style.css

# 搜索特定内容
grep "芙宁娜" index.html
grep "primary-color" css/style.css
```

---

## 🌐 浏览器打开命令

### macOS
```bash
# 在默认浏览器中打开
open index.html

# 在特定浏览器中打开
open -a "Google Chrome" index.html
open -a "Safari" index.html
open -a "Firefox" index.html

# 如果服务器已启动，打开localhost
open http://localhost:8000
```

---

## 🔍 项目信息查看

### 查看文件大小
```bash
# 查看单个文件大小
ls -lh index.html
ls -lh css/style.css
ls -lh js/script.js

# 查看images文件夹总大小
du -sh assets/images/

# 查看所有图片文件大小
du -h assets/images/*
```

### 统计代码行数
```bash
# HTML行数
wc -l index.html

# CSS行数
wc -l css/style.css

# JavaScript行数
wc -l js/script.js

# 总计
wc -l index.html css/style.css js/script.js
```

### 查看项目总大小
```bash
du -sh .
```

---

## 🔄 Git版本控制命令（可选）

### 初始化Git仓库
```bash
cd /Volumes/Seagate/Furinaaa/furina-ai/furina-website
git init
```

### 添加所有文件
```bash
git add .
```

### 第一次提交
```bash
git commit -m "初始提交：芙宁娜网站基础版本"
```

### 查看状态
```bash
git status
```

### 查看改动
```bash
git diff
```

### 创建.gitignore（已创建）
```bash
# 已经创建好了，可以查看内容
cat .gitignore
```

---

## 🎨 快速备份命令

### 备份整个项目
```bash
cd /Volumes/Seagate/Furinaaa/furina-ai
tar -czf furina-website-backup-$(date +%Y%m%d).tar.gz furina-website/
```

### 备份单个文件
```bash
cp index.html index.html.backup
cp css/style.css css/style.css.backup
cp js/script.js js/script.js.backup
```

---

## 📦 打包分享命令

### 创建ZIP压缩包（不包含隐藏文件）
```bash
cd /Volumes/Seagate/Furinaaa/furina-ai
zip -r furina-website.zip furina-website -x "*.DS_Store" -x "*._*"
```

### 创建完整压缩包
```bash
tar -czf furina-website-$(date +%Y%m%d-%H%M%S).tar.gz furina-website/
```

---

## 🧹 清理命令

### 删除macOS系统文件
```bash
cd /Volumes/Seagate/Furinaaa/furina-ai/furina-website
find . -name ".DS_Store" -delete
find . -name "._*" -delete
```

### 清除浏览器缓存后测试
```bash
# macOS Chrome
open -a "Google Chrome" --args --disable-cache http://localhost:8000

# 或使用隐身模式
open -a "Google Chrome" --args --incognito http://localhost:8000
```

---

## 🚀 一键启动脚本

### 创建快速启动脚本
```bash
cat > start.sh << 'EOF'
#!/bin/bash
echo "🌊 启动芙宁娜网站..."
cd /Volumes/Seagate/Furinaaa/furina-ai/furina-website
echo "📁 当前目录: $(pwd)"
echo "🚀 启动本地服务器..."
python3 -m http.server 8000
EOF

# 给脚本添加执行权限
chmod +x start.sh
```

### 使用启动脚本
```bash
./start.sh
```

---

## 📱 获取本地IP地址（手机访问用）

### macOS
```bash
# 获取本机IP地址
ipconfig getifaddr en0
# 或
ifconfig | grep "inet " | grep -v 127.0.0.1
```

### 手机访问
```
启动服务器后，在手机浏览器输入：
http://你的IP地址:8000
例如：http://192.168.1.100:8000
```

---

## 🔧 常用组合命令

### 快速启动并打开浏览器
```bash
cd /Volumes/Seagate/Furinaaa/furina-ai/furina-website && \
python3 -m http.server 8000 &
sleep 2 && open http://localhost:8000
```

### 查看项目完整信息
```bash
cd /Volumes/Seagate/Furinaaa/furina-ai/furina-website && \
echo "=== 项目结构 ===" && \
find . -type f -not -path '*/\.*' | head -20 && \
echo -e "\n=== 代码统计 ===" && \
wc -l index.html css/style.css js/script.js && \
echo -e "\n=== 项目大小 ===" && \
du -sh .
```

---

## 💡 实用技巧

### 实时监控文件改动（需要fswatch）
```bash
# 安装fswatch（仅需一次）
brew install fswatch

# 监控文件改动
fswatch -o . | xargs -n1 -I{} echo "文件已改动，请刷新浏览器"
```

### 后台运行服务器
```bash
# 后台启动
nohup python3 -m http.server 8000 > server.log 2>&1 &

# 查看日志
tail -f server.log

# 停止后台服务器
ps aux | grep "python3 -m http.server"
kill [进程ID]
```

---

## 📋 快速命令清单

```bash
# 1. 进入目录
cd /Volumes/Seagate/Furinaaa/furina-ai/furina-website

# 2. 启动服务器
python3 -m http.server 8000

# 3. 打开浏览器（新终端窗口）
open http://localhost:8000

# 4. 停止服务器
Ctrl + C
```

---

## 🎯 常见任务快捷命令

```bash
# 快速查看网站
cd /Volumes/Seagate/Furinaaa/furina-ai/furina-website && open index.html

# 快速编辑（VSCode）
code /Volumes/Seagate/Furinaaa/furina-ai/furina-website

# 快速启动服务器
cd /Volumes/Seagate/Furinaaa/furina-ai/furina-website && python3 -m http.server 8000

# 快速备份
cp -r /Volumes/Seagate/Furinaaa/furina-ai/furina-website /Volumes/Seagate/Furinaaa/furina-ai/furina-website-backup-$(date +%Y%m%d)

# 快速清理
cd /Volumes/Seagate/Furinaaa/furina-ai/furina-website && find . -name ".DS_Store" -delete && find . -name "._*" -delete
```

---

**使用愉快！** 🌊✨

