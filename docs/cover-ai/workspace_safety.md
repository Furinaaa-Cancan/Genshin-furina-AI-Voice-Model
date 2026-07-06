# Workspace Safety Notes

## 现有工作区状态

根目录：

```text
/Volumes/Seagate/GitHub项目/Furinaaa
```

当前主要项目：

```text
furina-ai/
GPT-SoVITS/
.ollama/
语言/
网页图片/
```

## 保护规则

为了保留现有芙宁娜语音对话/TTS 项目可运行：

- 不移动 `furina-ai/`。
- 不移动 `GPT-SoVITS/`。
- 不删除 `GPT-SoVITS/logs/` 和 `GPT-SoVITS/backups/` 中的 checkpoint。
- 不修改现有启动脚本，除非单独确认要修路径。
- 不复制 1GB 以上的原始音频到新项目，优先记录引用路径。

## 已知问题

当前工作区存在大量 macOS `._*` AppleDouble 元数据文件。它们通常不是业务文件，但数量很多，并且已经影响 `GPT-SoVITS` 的 Git 命令输出。

后续建议单独做一次安全清理：

```bash
find /Volumes/Seagate/GitHub项目/Furinaaa -name '._*' -type f -delete
find /Volumes/Seagate/GitHub项目/Furinaaa -name '.DS_Store' -type f -delete
```

执行清理前应先确认不会依赖这些资源分支文件。

