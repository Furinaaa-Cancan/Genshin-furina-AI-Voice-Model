# 芙宁娜语音模型网站集成指南 🎭

## 🎉 集成成果

你的芙宁娜语音模型已经成功集成到网站中！现在你有：

1. **完整的Web API服务** - Flask后端API
2. **独立的语音生成页面** - 全功能网页界面  
3. **小部件组件** - 可集成到任何网页的语音生成器
4. **一键启动脚本** - 自动检查并启动服务

## 🚀 快速启动

### 1. 启动语音服务
```bash
cd /Volumes/Seagate/Furinaaa/furina-ai
./start_voice_service.sh
```

### 2. 访问网页
- **完整页面**: http://localhost:5000/voice
- **API文档**: http://localhost:5000/api/health
- **主页**: http://localhost:5000/

## 📱 使用方式

### 方式1: 独立网页 (推荐)
直接访问 `http://localhost:5000/voice` 使用完整的语音生成界面：

**功能包括**:
- ✅ 文本输入框 (支持200字)
- ✅ 预设台词快速选择
- ✅ 实时字符计数
- ✅ 在线播放生成的音频
- ✅ 下载WAV文件
- ✅ 服务状态检测
- ✅ 错误处理和提示

### 方式2: 小部件集成
在任何网页中添加以下代码来集成语音生成器：

```html
<!-- 在页面head中添加 -->
<script src="http://localhost:5000/static/voice-widget.js"></script>

<!-- 配置并初始化 -->
<script>
const FURINA_VOICE_CONFIG = {
    apiBase: 'http://localhost:5000/api',
    theme: 'light', // 或 'dark'
};
// 小部件会自动初始化
</script>
```

### 方式3: API调用
直接通过HTTP API调用：

```javascript
// 生成语音
const response = await fetch('http://localhost:5000/api/generate_voice', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
    },
    body: JSON.stringify({
        text: '你好，我是芙宁娜！'
    })
});

const result = await response.json();
if (result.success) {
    // result.audio_base64 包含音频数据
    const audioBlob = base64ToBlob(result.audio_base64, 'audio/wav');
    const audioUrl = URL.createObjectURL(audioBlob);
    // 使用audioUrl播放音频
}
```

## 🔧 技术架构

### 后端 (Flask API)
- **文件**: `furina_voice_api.py`
- **端口**: 5000
- **功能**: 
  - 模型加载和管理
  - 语音生成API
  - 静态文件服务
  - 健康检查

### 前端 (HTML/JavaScript)
- **完整页面**: `furina-website/voice.html`
- **小部件**: `furina-website/voice-widget.js`
- **功能**:
  - 响应式UI设计
  - 实时状态反馈
  - 音频播放和下载
  - 错误处理

### API端点

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/health` | GET | 服务健康检查 |
| `/api/generate_voice` | POST | 生成语音 (返回base64) |
| `/api/generate_voice_file` | POST | 生成语音文件 |
| `/api/presets` | GET | 获取预设台词 |
| `/voice` | GET | 语音生成页面 |
| `/` | GET | 主页 |

## 🎨 自定义配置

### 修改预设台词
编辑 `furina_voice_api.py` 中的 `get_presets()` 函数：

```python
presets = [
    "你的自定义台词1",
    "你的自定义台词2",
    # 添加更多...
]
```

### 调整模型参数
在 `furina_voice_api.py` 中修改生成参数：

```python
synthesis_result = get_tts_wav(
    ref_wav_path=CONFIG["ref_audio_path"],
    prompt_text=CONFIG["ref_text"],
    prompt_language=i18n("中文"),
    text=text,
    text_language=i18n("中文"),
    top_p=0.8,        # 调整这个值 (0.1-1.0)
    temperature=0.3,  # 调整这个值 (0.1-1.0)
)
```

### 更换参考音频
替换 `CONFIG` 中的参考音频路径：

```python
CONFIG = {
    "ref_audio_path": "你的新参考音频路径",
    "ref_text": "对应的参考文本",
    # ...
}
```

## 🔒 部署到生产环境

### 1. 使用Gunicorn (推荐)
```bash
# 安装gunicorn
pip install gunicorn

# 启动生产服务器
gunicorn -w 4 -b 0.0.0.0:5000 furina_voice_api:app
```

### 2. 使用Nginx反向代理
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
    
    location /static/ {
        alias /path/to/furina-website/;
    }
}
```

### 3. 环境变量配置
```bash
export FLASK_ENV=production
export GPT_SOVITS_PATH=/path/to/GPT-SoVITS
export FURINA_MODEL_PATH=/path/to/your/model
```

## 🚀 性能优化

### 1. 模型预加载
服务器启动时预加载模型，避免首次请求延迟。

### 2. 缓存策略
```python
# 可以添加Redis缓存生成的音频
import redis
r = redis.Redis(host='localhost', port=6379, db=0)
```

### 3. 并发处理
使用多进程或异步处理提高并发能力。

## 📊 监控和日志

### 查看服务状态
```bash
# 检查服务是否运行
curl http://localhost:5000/api/health

# 查看日志
tail -f nohup.out
```

### 性能监控
```python
# 在API中添加性能监控
import time
start_time = time.time()
# ... 生成语音 ...
duration = time.time() - start_time
print(f"生成用时: {duration:.2f}秒")
```

## 🎯 下一步计划

1. **✅ 基础集成完成** - 网站集成成功
2. **🔄 可考虑扩展**:
   - 添加用户认证
   - 支持多种语言
   - 批量生成功能
   - 音效处理选项
   - 语音合成历史记录

## 🎉 恭喜！

你的芙宁娜语音模型已经完美集成到网站中！现在访客可以：

- 🎵 在网页中直接生成芙宁娜的声音
- 🎭 选择预设台词或输入自定义文本
- 💾 下载生成的音频文件
- 📱 通过小部件在任何页面使用

**你的芙宁娜AI语音助手正式上线！** 🌟
