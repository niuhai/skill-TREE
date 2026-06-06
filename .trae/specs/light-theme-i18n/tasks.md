# Tasks

- [x] Task 1: scan.py 添加中英文翻译字典 + name_zh 字段
  - [x] 1.1: 在 scan.py 中内置 110 个 Skill 的英→中翻译字典（SKILL_NAME_ZH_MAP）
  - [x] 1.2: scan_skill_file() 中查字典生成 name_zh 字段，写入 skill-data.json
  - [x] 1.3: 运行 scan.py 验证 name_zh 字段正确生成

- [x] Task 2: index.html CSS 全面改为亮色主题
  - [x] 2.1: 替换 :root CSS 变量为亮色方案（白底、深色文字、浅灰面板、蓝色强调）
  - [x] 2.2: 更新所有组件样式（topbar、tree-panel、preview-card、detail-panel、overlay、toast）
  - [x] 2.3: 去除暗色特有的效果（glow、深色阴影），替换为亮色风格（浅阴影、边框）
  - [x] 2.4: 更新滚动条、徽章、标签等细节样式

- [x] Task 3: index.html 树形面板中英文对照显示
  - [x] 3.1: 树节点 Skill 行改为两行：中文名（主）+ 英文名（副，灰色小字）
  - [x] 3.2: 无 name_zh 的 Skill 回退为英文名主显示
  - [x] 3.3: 分类节点样式优化（图标 + 中文名 + 计数）

- [x] Task 4: index.html 预览卡片中英文对照
  - [x] 4.1: 预览卡片标题改为：中文名（大字）+ 英文名（小字灰色副标题）
  - [x] 4.2: 描述文本保持原文（英文描述不翻译，避免歧义）
  - [x] 4.3: 元信息网格优化布局，更紧凑

- [x] Task 5: index.html 搜索支持中文匹配
  - [x] 5.1: isSkillMatch() 增加 name_zh 字段匹配
  - [x] 5.2: searchRelevance() 增加 name_zh 权重
  - [x] 5.3: getMatchSource() 增加"中文名"匹配来源指示
  - [x] 5.4: highlightIfMatch() 同时高亮中文名和英文名中的匹配

- [x] Task 6: 截图验证 + 修复
  - [x] 6.1: 启动服务器，截图验证亮色主题效果
  - [x] 6.2: 验证中英文对照显示正确
  - [x] 6.3: 验证中文搜索功能
  - [x] 6.4: 修复发现的问题

# Task Dependencies
- Task 2 依赖 Task 1（先有 name_zh 数据再改前端）
- Task 3, 4, 5 依赖 Task 1（需要 name_zh 字段）
- Task 6 依赖 Task 1-5 全部完成
- Task 2 与 Task 3/4/5 可并行（CSS 主题和 JS 逻辑互不影响）
