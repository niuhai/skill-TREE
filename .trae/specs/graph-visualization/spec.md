# Skill Tree 图谱可视化 Spec

## Why
当前界面只有树形列表，不是真正的"可视化"。用户期望看到一个**图形化的技能图谱**——节点代表 Skill，边代表分类/依赖关系，支持缩放、拖拽、平移。树形列表适合快速检索，图谱视图适合全局理解和发现关联。

## What Changes
- **新增图谱视图模式**：在总览面板中嵌入一个 Canvas/SVG 图谱，节点按分类着色，支持缩放和平移
- **视图切换**：顶栏增加"列表/图谱"切换按钮，两种视图共享同一数据
- **图谱交互**：节点可点击选中、可缩放（鼠标滚轮/双指捏合）、可平移拖拽
- **图谱布局**：按分类分组的力导向布局，同类 Skill 聚在一起，不同类之间有间距

## Impact
- Affected code: `app.js`（新增图谱渲染逻辑）、`style.css`（图谱样式）、`index.html`（Canvas 容器）
- 新增依赖：无（纯 Canvas 2D 实现，不引入第三方库）

## ADDED Requirements

### Requirement: 图谱视图
The system SHALL provide a graph/network visualization of all Skills.

#### Scenario: 切换到图谱视图
- **WHEN** 用户点击顶栏"图谱"按钮
- **THEN** 中间区域显示 Canvas 图谱，每个 Skill 是一个节点
- **AND** 节点按分类着色（代码开发蓝色、文档写作绿色等）
- **AND** 同分类的节点聚在一起，不同分类之间有间距

#### Scenario: 图谱节点交互
- **WHEN** 用户点击图谱中的某个节点
- **THEN** 选中该 Skill，右侧显示详情面板
- **AND** 节点高亮，显示 Skill 中文名标签

#### Scenario: 图谱缩放
- **WHEN** 用户滚动鼠标滚轮（或双指捏合）
- **THEN** 图谱放大/缩小，以鼠标位置为中心
- **AND** 缩放范围 0.2x - 3x

#### Scenario: 图谱平移
- **WHEN** 用户拖拽图谱空白区域
- **THEN** 图谱跟随平移

#### Scenario: 图谱节点悬停
- **WHEN** 用户悬停在某个节点上
- **THEN** 显示 tooltip：中文名 + 英文名 + 一句话功能描述

### Requirement: 视图切换
The system SHALL allow switching between list view and graph view.

#### Scenario: 列表视图
- **WHEN** 用户点击"列表"按钮
- **THEN** 显示树形面板 + 预览卡片 + 详情面板的三栏布局

#### Scenario: 图谱视图
- **WHEN** 用户点击"图谱"按钮
- **THEN** 左侧树形面板收起，中间显示全宽图谱，右侧保留详情面板

### Requirement: 图谱布局算法
The system SHALL use a category-grouped force layout.

#### Scenario: 布局计算
- **WHEN** 图谱首次渲染
- **THEN** 按分类分组，每组围绕一个中心点分布
- **AND** 分类中心点按圆形均匀分布在画布上
- **AND** 组内节点围绕分类中心随机分布，避免重叠

#### Scenario: 收藏节点突出
- **WHEN** 某个 Skill 被收藏
- **THEN** 图谱中该节点显示星标边框

## MODIFIED Requirements

### Requirement: 顶栏按钮
**Current**: 搜索框 + 来源筛选 + 健康度
**Modified**: 搜索框 + 视图切换(列表/图谱) + 来源筛选 + 健康度

## REMOVED Requirements
无
