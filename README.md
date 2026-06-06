# Skill Tree 🌳

> 一个用来**可视化管理和检索本地 Trae Skill** 的元 Skill。

当你本地有 30-50+ 个 Skill 时，靠记忆和 `/list skills` 已经无法高效找到想要的。这个 Skill 通过**自动扫描 + 可视化 + 智能搜索 + 拖拽调用**解决这个问题。

---

## ✨ 核心特性

| 能力 | 说明 |
|------|------|
| 🔍 **智能搜索** | 关键词 + 标签 + 描述内容多维度匹配，支持自然语言 |
| 🌳 **可视化技能树** | SVG 力导向布局，按分类聚类，支持缩放/拖拽 |
| 🎯 **拖拽调用** | 把节点拖到对话输入框 → 自动生成调用指令 |
| 📊 **健康度检查** | 检测 description 质量、发现重复 Skill、给出优化建议 |
| 🏷️ **分类浏览** | 按 全局/项目/启用/禁用/分类 多维筛选 |
| ⚡ **零配置** | 自动扫描 `~/.trae/skills/` 和 `.agents/skills/` |

---

## 🚀 快速开始

### 1. 复制项目到 Skill 目录

```bash
# 全局安装
cp -r skill-TREE ~/.trae/skills/skill-tree

# 或项目级安装
cp -r skill-TREE .trae/skills/skill-tree
```

### 2. 启动方式

**方式一：对话触发（推荐）**

直接对 AI 说：
- "帮我打开技能管理"
- "我想找做 PPT 的 skill"
- "看看我的技能树"
- "我装了哪些 skill"

**方式二：手动启动**

Windows:
```bash
start.bat
```

macOS / Linux:
```bash
chmod +x start.sh
./start.sh
```

或直接：
```bash
python scan.py    # 扫描生成 skill-data.json
python server.py  # 启动 Web 服务（端口 7890）
```

浏览器自动打开 `http://localhost:7890`。

---

## 🎯 使用示例

### 场景 1：快速找到想要的 Skill
1. 顶部搜索栏输入："做图表" → 实时过滤
2. 在技能树上找到 `chart-visualization` 节点
3. **双击**节点 → 自动复制调用指令到剪贴板
4. 粘贴到 Trae 对话框 → 完成调用

### 场景 2：拖拽快速调用
1. 鼠标按住 `git-commit` 节点
2. 拖到 Trae 的对话输入框
3. 自动填入 "使用 git-commit skill"

### 场景 3：检查 Skill 质量
1. 点击顶部 "📊 健康度" 按钮
2. 查看：
   - 平均质量分
   - 缺少 description 的 Skill
   - 描述高度相似的重复 Skill
   - 需要优化的低质量 Skill

### 场景 4：整理 Skill
1. 左侧栏切换"项目/全局"查看
2. 搜索"代码"过滤出代码相关 Skill
3. 用「分类」分组查看，发现孤立的 Skill

---

## 📂 文件结构

```
skill-tree/
├── SKILL.md              # ⭐ Skill 本身：触发场景描述
├── scan.py               # 扫描脚本：解析所有 SKILL.md
├── server.py             # HTTP 服务：端口 7890
├── index.html            # Web 可视化页面
├── skill-data.json       # 扫描结果（自动生成）
├── start.bat             # Windows 启动脚本
├── start.sh              # macOS/Linux 启动脚本
├── examples/             # 示例 Skill（测试用）
│   ├── git-commit/
│   ├── code-review/
│   ├── create-branch/
│   ├── excel-automation/
│   ├── chart-visualization/
│   ├── ppt-generator/
│   ├── doc-coauthoring/
│   └── brainstorm/
└── README.md
```

---

## 🔧 进阶配置

### 自定义扫描路径

```bash
# 扫描额外的自定义目录
python scan.py /path/to/your/skills /another/path
```

### 端口冲突

修改 `server.py` 中的 `PORT = 7890` 为其他端口。

### 手动指定 data 文件位置

将 `skill-data.json` 放到任意静态服务器目录下，或修改 `index.html` 中的 fetch 路径。

---

## 🎨 交互说明

| 操作 | 效果 |
|------|------|
| **点击节点** | 选中并查看详情 |
| **双击节点** | 复制调用指令到剪贴板 |
| **拖拽节点** | 拖到 Trae 对话框自动填入 |
| **画布拖动** | 平移视图 |
| **滚轮** | 缩放（以鼠标为中心） |
| **Ctrl/Cmd + K** | 聚焦搜索框 |
| **Esc** | 清空搜索 |
| **+/−/⛶/⟲** | 缩放控制（右下角） |

---

## 🆚 与其他方案对比

| 维度 | Trae 内置 | find-skills | Skills Hub | **Skill Tree** |
|------|-----------|-------------|------------|------------------|
| 搜索本地 Skill | ❌ | ❌ | ⚠️ 列表 | ✅ 关键词+语义 |
| 可视化技能树 | ❌ | ❌ | ⚠️ 列表 | ✅ SVG 力导向 |
| description 质量检测 | ❌ | ❌ | ❌ | ✅ |
| 拖拽调用 | ❌ | ❌ | ❌ | ✅ |
| 本身是个 Skill | - | ❌ | ❌ | ✅ |
| 纯 Web（无需安装） | - | - | ❌ | ✅ |

---

## 📜 许可

MIT License

## 🙏 致谢

- [Trae 技能文档](https://docs.trae.ai/ide/skills)
- [Anthropic Skills](https://github.com/anthropics/skills)
- [Skills Hub](https://github.com/qufei1993/skills-hub)
