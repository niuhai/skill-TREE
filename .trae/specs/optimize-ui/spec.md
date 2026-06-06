# Skill Tree UI 优化规范

## Why
当前 Skill Tree 的可视化界面虽然功能完整，但在 110+ 个 Skill 的场景下存在以下体验问题：
1. 节点过多时 SVG 力导向布局性能下降，拖拽卡顿
2. 搜索结果显示不够直观，缺少高亮匹配文本
3. 详情面板信息密度低，关键操作（调用 Skill）不够突出
4. 缺少键盘快捷键支持，高频操作效率低
5. 暗色主题对比度不足，长时间使用视觉疲劳

## What Changes
- **性能优化**: 虚拟化渲染大量节点，使用 Canvas 替代 SVG 提升绘制性能
- **搜索增强**: 实时高亮匹配文本，显示匹配原因（名称/描述/标签）
- **详情面板重构**: 信息卡片化布局，突出「一键调用」按钮
- **快捷键系统**: 支持 Ctrl/Cmd + 数字快速调用 Top N Skill
- **主题优化**: 提升对比度，增加毛玻璃效果，优化色彩层次
- **动画优化**: 添加平滑过渡动画，节点hover效果更细腻

## Impact
- Affected code: `index.html` (CSS + JavaScript)
- Affected capabilities: 可视化渲染、搜索过滤、详情展示、用户交互

## ADDED Requirements

### Requirement: 高性能节点渲染
The system SHALL support smooth interaction with 100+ nodes.

#### Scenario: 大量节点渲染
- **GIVEN** 用户有 110 个 Skill
- **WHEN** 页面加载或筛选时
- **THEN** 节点渲染时间 < 500ms，拖拽帧率 > 30fps

### Requirement: 搜索结果高亮
The system SHALL highlight matching text in search results.

#### Scenario: 搜索关键词匹配
- **GIVEN** 用户搜索 "git"
- **WHEN** 显示匹配结果
- **THEN** 节点名称中的 "git" 高亮显示为蓝色背景
- **AND** 详情面板中描述里的 "git" 也高亮

### Requirement: 键盘快捷键
The system SHALL provide keyboard shortcuts for common actions.

#### Scenario: 快速调用 Top Skill
- **GIVEN** 搜索结果显示多个 Skill
- **WHEN** 用户按 Ctrl+1
- **THEN** 自动复制并调用第 1 个 Skill

#### Scenario: 聚焦搜索
- **WHEN** 用户按 Ctrl/Cmd + K
- **THEN** 搜索框获得焦点并全选文本

#### Scenario: 关闭面板
- **WHEN** 用户按 Escape
- **THEN** 关闭健康度报告弹窗或清空搜索

### Requirement: 优化主题对比度
The system SHALL provide better visual hierarchy with improved contrast.

#### Scenario: 暗色主题可读性
- **GIVEN** 用户使用暗色主题
- **THEN** 文字对比度符合 WCAG AA 标准
- **AND** 重要按钮有明确的视觉层次

## MODIFIED Requirements

### Requirement: 详情面板布局
**Current**: 线性堆叠的信息列表
**Modified**: 卡片式分组布局

- 顶部：Skill 名称 + 质量徽章 + 调用按钮（突出显示）
- 中部：描述文本（可展开/收起）
- 底部：元信息网格（路径、标签、分类）

### Requirement: 节点交互反馈
**Current**: 简单的 hover 放大
**Modified**: 多层级反馈

- Hover: 节点放大 + 发光效果 + 显示完整名称 tooltip
- 选中: 脉冲动画 + 连线高亮
- 拖拽: 半透明 + 跟随光标提示

## REMOVED Requirements
无移除需求
