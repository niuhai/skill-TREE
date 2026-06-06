# Skill Tree 亮色主题 + 中文化 + UI 大优化 Spec

## Why
当前界面存在三个核心问题：
1. **暗黑风不友好**：深色背景长时间使用视觉疲劳，且与主流工具（飞书、Notion 等）的亮色风格不统一
2. **英文 Skill 名看不懂**：110 个 Skill 中大量英文名（如 `brainstorming`、`collision-zone-thinking`），中国用户无法直观理解
3. **信息密度和视觉层次不够**：树形面板和预览卡片的信息组织可以更紧凑、更直观

## What Changes
- **亮色主题**：全面替换暗色 CSS 变量，采用白底 + 浅灰面板 + 蓝色强调色的现代亮色风格
- **Skill 中文名映射**：在前端内置英→中翻译字典，树形面板和预览卡片同时显示中英文
- **scan.py 增强**：在扫描阶段自动生成 `name_zh` 字段，基于内置翻译表 + description 语义推断
- **UI 整体优化**：
  - 树形面板：中文名主显示 + 英文名副显示，分类图标更清晰
  - 预览卡片：信息更紧凑，中文名突出，英文名灰色副标题
  - 详情面板：标签和关键词分组更清晰
  - 搜索：支持中文关键词搜索（如搜"头脑风暴"能匹配 brainstorming）
  - 顶栏：更简洁的布局，去掉不必要的按钮

## Impact
- Affected code: `index.html`（CSS 全面重写 + JS 中文化逻辑）、`scan.py`（添加翻译字典和 name_zh 字段）
- Affected data: `skill-data.json`（新增 name_zh 字段）
- **BREAKING**: CSS 变量全部从暗色改为亮色，暗色主题不再保留

## ADDED Requirements

### Requirement: 亮色主题
The system SHALL use a light color scheme as the default and only theme.

#### Scenario: 页面加载
- **WHEN** 用户打开 Skill Tree 页面
- **THEN** 页面以亮色主题渲染：白色背景、深色文字、浅灰面板、蓝色强调色
- **AND** 文字对比度符合 WCAG AA 标准（深色文字在浅色背景上）

#### Scenario: 树形面板可读性
- **WHEN** 用户浏览左侧树形面板
- **THEN** 分类名清晰可辨，Skill 名中英文对照
- **AND** 选中状态有明确的背景色区分

### Requirement: Skill 中文名显示
The system SHALL display Chinese names for all Skills alongside their English names.

#### Scenario: 英文 Skill 在树形面板中显示
- **WHEN** 一个 Skill 的英文名为 "brainstorming"
- **THEN** 树形面板中主显示为 "头脑风暴"，副显示为 "brainstorming"
- **AND** 中文名使用较大字号和深色，英文名使用较小字号和灰色

#### Scenario: 搜索支持中文
- **WHEN** 用户搜索 "头脑风暴"
- **THEN** 匹配到 brainstorming Skill
- **AND** 搜索高亮同时应用于中文名和英文名

#### Scenario: 无翻译的 Skill
- **WHEN** 某个 Skill 没有内置中文翻译
- **THEN** 基于 description 的首句自动生成简短中文摘要作为副标题
- **AND** 英文名仍作为主显示

### Requirement: 翻译字典维护
The system SHALL maintain a translation mapping from English skill names to Chinese.

#### Scenario: 扫描阶段生成中文名
- **WHEN** scan.py 扫描到 Skill
- **THEN** 查找内置翻译字典，匹配则使用翻译
- **AND** 未匹配则 name_zh 为空，前端回退显示英文名

#### Scenario: 前端搜索匹配中文名
- **WHEN** 用户在搜索框输入中文关键词
- **THEN** 搜索同时匹配 name、name_zh、description、tags、keywords 字段

### Requirement: UI 整体视觉优化
The system SHALL provide a cleaner, more professional visual design.

#### Scenario: 预览卡片信息密度
- **WHEN** 用户选中一个 Skill
- **THEN** 预览卡片显示：中文名（大字）+ 英文名（小字灰色）+ 描述 + 质量分数 + 标签
- **AND** 信息紧凑排列，无过多留白

#### Scenario: 详情面板
- **WHEN** 用户查看右侧详情面板
- **THEN** 标签以彩色胶囊显示，关键词以灰色标签显示
- **AND** 文件路径可一键复制

## MODIFIED Requirements

### Requirement: 主题配色
**Current**: 暗色主题（#0a0e14 背景、#f0f6fc 文字）
**Modified**: 亮色主题（#ffffff 背景、#1a1a2e 文字、#f5f7fa 面板、#3b82f6 强调色）

### Requirement: 树形面板 Skill 显示
**Current**: 只显示英文名 + 启用状态圆点
**Modified**: 显示中文名（主）+ 英文名（副，灰色小字），启用状态用颜色区分

### Requirement: 搜索匹配范围
**Current**: 匹配 name、description、tags、keywords
**Modified**: 匹配 name、name_zh、description、tags、keywords，中文搜索词也能命中

## REMOVED Requirements

### Requirement: 暗色主题
**Reason**: 用户明确要求不再使用暗色主题
**Migration**: 无需迁移，直接替换为亮色主题
