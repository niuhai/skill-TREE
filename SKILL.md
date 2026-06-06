---
name: skill-tree
description: 可视化管理本地所有 Trae Skill。当用户说"看看我的技能树"、"我装了哪些skill"、"找能做XXX的skill"、"管理skill"、"预装和自定义skill"、"打开技能管理"、"skill太多找不到"时触发。自动扫描本地 Skill 目录，生成亮色主题的可视化界面，支持中英文对照、来源区分、智能搜索。
---

# Skill Tree（技能树）

## 描述

一个用来**可视化管理本地 Trae Skill** 的元 Skill。当 Skill 数量增多后，靠记忆难以快速定位。本 Skill 通过自动扫描 + 亮色主题 Web 界面 + 中英文对照 + 智能搜索，帮助用户高效浏览、检索和管理所有 Skill。

## 核心能力

- **树形面板**：左侧按分类分组展示所有 Skill，支持展开/折叠
- **中英文对照**：每个 Skill 显示中文名（主）+ 英文名（副，灰色小字）+ 一句话中文功能描述
- **来源区分**：预装 Skill 显示灰色"预装"标签，自定义 Skill 显示蓝色"自定义"标签
- **来源筛选**：顶栏"全部/预装/自定义"筛选按钮
- **智能搜索**：支持中文搜索（搜"头脑风暴"匹配 brainstorming），搜索范围覆盖名称、中文名、功能描述、描述、标签、关键词
- **总览仪表盘**：未选中 Skill 时显示统计卡片、分类分布、质量分布
- **预览与详情**：选中 Skill 后中间显示预览卡片，右侧显示优化建议、标签、关键词、文件路径（可复制）
- **健康度报告**：弹窗显示总数/启用/质量分/重复检测/缺少描述

## 使用场景

### 触发关键词

- "看看我的技能树"
- "我装了哪些 skill"
- "找能做 XXX 的 skill"
- "管理 skill"
- "预装和自定义 skill"
- "打开技能管理"
- "skill 太多找不到"

### 典型工作流

1. **快速检索**：用户说"找能做头脑风暴的 skill" → AI 调用本 Skill → 启动 Web 界面 → 搜索匹配
2. **浏览总览**：用户说"看看我的技能树" → 打开仪表盘查看统计与分布
3. **质量审查**：用户说"检查下我的 skill 质量" → 打开健康度报告弹窗

## 指令

1. 运行 `scan.py` 扫描本地 Skill 目录，解析所有 SKILL.md 的 frontmatter 和正文，生成 `skill-data.json`
2. 运行 `server.py` 启动本地 HTTP 服务（端口 7890）
3. 浏览器访问 `http://localhost:7890` 即可使用

## 启动方式

### 方式一：对话触发（推荐）

直接对 AI 说"帮我打开技能管理"或"我想找做 XXX 的 skill"，AI 会自动加载本 Skill 并执行扫描 + 启动 Web 页面。

### 方式二：手动启动

双击 `start.bat`（Windows）或在项目目录下依次执行：

```bash
python scan.py
python server.py
```

浏览器访问 `http://localhost:7890`。

## 快捷键

- `Ctrl+K`：聚焦搜索框
- `Escape`：关闭弹窗/清空搜索
- `?`：显示帮助

## 文件结构

```
skill-tree/
├── SKILL.md           # 本文件
├── scan.py            # 扫描脚本（解析本地 SKILL.md）
├── server.py          # 本地 HTTP 服务（端口 7890）
├── index.html         # 可视化页面
├── skill-data.json    # 扫描结果（自动生成）
└── start.bat          # Windows 一键启动
```

## 注意事项

- 本 Skill **只读扫描**本地 Skill，不会修改任何 SKILL.md
- 不会创建/删除/启用/禁用任何 Skill
- Web 页面仅在本地运行，不会发送数据到外部
- 支持 Windows / macOS / Linux
