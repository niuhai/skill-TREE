# Skill Tree 工程化优化 Spec

## Why
Skill Tree 作为"用 Skill 管理 Skill"的元 Skill，自身应遵循 Skill 工程化原则：单一职责、数据驱动、可测试、可配置、渐进增强。当前实现存在硬编码、单文件膨胀、无配置、无持久化等问题，需要按优先级逐步优化。

## What Changes
按优先级排期 5 个优化项，每项独立可交付：

### P0 - 收藏/置顶（用户最急需）
- 前端 localStorage 持久化收藏列表
- 树形面板收藏 Skill 显示星标
- 总览视图增加"我的收藏"快速入口
- 顶栏筛选增加"收藏"按钮

### P1 - 使用频率追踪（数据驱动基础）
- 前端 localStorage 记录每次点击/使用 Skill 的时间戳
- 树形面板支持按使用频率排序
- 总览视图增加"最近使用"入口

### P2 - 配置化（消除硬编码）
- 新增 config.json 配置文件：端口号、扫描路径、主题色
- scan.py 读取配置而非硬编码
- server.py 读取配置而非硬编码
- index.html 通过 /api/config 获取配置

### P3 - 代码拆分（单一职责）
- index.html 的 CSS 抽离为 style.css
- index.html 的 JS 抽离为 app.js
- scan.py 的翻译字典抽离为 translations.py

### P4 - 移动端适配（渐进增强）
- 响应式布局：三栏 → 单栏
- 触摸友好的交互区域
- 底部 Tab 导航

## Impact
- Affected code: `index.html`、`scan.py`、`server.py`、新增 `config.json`、`translations.py`、`style.css`、`app.js`
- Affected data: localStorage 新增 `skill-tree-favorites`、`skill-tree-usage` 键
- **BREAKING**: P3 代码拆分会改变文件结构，start.bat 需要更新

## ADDED Requirements

### Requirement: 收藏/置顶
The system SHALL allow users to favorite/pin Skills for quick access.

#### Scenario: 收藏一个 Skill
- **WHEN** 用户点击 Skill 预览卡片中的星标按钮
- **THEN** 该 Skill 被加入收藏列表，树形面板中显示星标
- **AND** 收藏状态持久化到 localStorage

#### Scenario: 查看收藏列表
- **WHEN** 用户点击顶栏"收藏"筛选按钮
- **THEN** 树形面板只显示已收藏的 Skill

#### Scenario: 总览收藏入口
- **WHEN** 用户查看总览面板
- **THEN** 显示"我的收藏"区域，列出最近收藏的 Skill

### Requirement: 使用频率追踪
The system SHALL track and display Skill usage frequency.

#### Scenario: 记录使用
- **WHEN** 用户点击选中一个 Skill
- **THEN** localStorage 中记录该 Skill 的使用时间戳

#### Scenario: 最近使用
- **WHEN** 用户查看总览面板
- **THEN** 显示"最近使用"区域，列出最近 5 个使用过的 Skill

#### Scenario: 按频率排序
- **WHEN** 树形面板排序下拉选择"使用频率"
- **THEN** 分类内 Skill 按使用次数降序排列

### Requirement: 配置化
The system SHALL support external configuration instead of hardcoded values.

#### Scenario: 修改端口号
- **WHEN** 用户修改 config.json 中的 port 字段
- **THEN** server.py 使用新端口启动

#### Scenario: 添加扫描路径
- **WHEN** 用户在 config.json 的 scan_paths 中添加新路径
- **THEN** scan.py 扫描时包含该路径

### Requirement: 代码拆分
The system SHALL separate concerns into distinct files following single-responsibility principle.

#### Scenario: CSS 独立文件
- **WHEN** 开发者修改样式
- **THEN** 只需编辑 style.css，无需触碰 HTML 或 JS

#### Scenario: JS 独立文件
- **WHEN** 开发者修改交互逻辑
- **THEN** 只需编辑 app.js，无需触碰 HTML 或 CSS

#### Scenario: 翻译字典独立文件
- **WHEN** 开发者添加新 Skill 的翻译
- **THEN** 只需编辑 translations.py，无需触碰扫描逻辑

### Requirement: 移动端适配
The system SHALL provide a responsive layout for mobile devices.

#### Scenario: 手机访问
- **WHEN** 屏幕宽度 < 768px
- **THEN** 三栏布局切换为单栏，底部 Tab 导航
- **AND** 树形面板全屏，点击 Skill 后切换到详情视图

## MODIFIED Requirements

### Requirement: 顶栏筛选按钮
**Current**: 全部 / 预装 / 自定义
**Modified**: 全部 / 收藏 / 预装 / 自定义

### Requirement: 总览面板
**Current**: 统计卡片 + 分类分布 + 质量分布
**Modified**: 统计卡片 + 我的收藏 + 最近使用 + 分类分布 + 质量分布

## REMOVED Requirements
无
