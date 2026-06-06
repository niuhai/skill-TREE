# 总览视图 + 中文功能描述 Spec

## Why
当前界面缺少全局概览，用户打开后只能看到树形列表，无法一眼掌握所有 Skill 的分布和状态。同时，中文翻译只翻译了名字（如"头脑风暴"），但没翻译功能描述，用户仍然看不懂 Skill 具体是干什么的——"头脑风暴"到底是啥？"碰撞思维"能干嘛？

## What Changes
- **总览视图**：新增一个首页总览面板，替代中间预览区的空状态，展示分类统计卡片、质量分布、快速入口
- **中文功能描述**：在 scan.py 中新增 `desc_zh` 字段，用一句话中文说明每个 Skill 的具体用途（不是翻译英文名，而是解释"能干啥"）
- **树形面板增强**：Skill 节点 hover 时显示中文功能描述 tooltip
- **预览卡片增强**：描述区域同时显示中文功能描述（如果有）和英文原文描述

## Impact
- Affected code: `scan.py`（新增 desc_zh 字段和翻译字典）、`index.html`（总览视图 + desc_zh 显示）
- Affected data: `skill-data.json`（新增 desc_zh 字段）

## ADDED Requirements

### Requirement: 总览视图
The system SHALL display an overview dashboard when no Skill is selected.

#### Scenario: 初始加载
- **WHEN** 用户打开页面，未选中任何 Skill
- **THEN** 中间区域显示总览面板，包含：
  - 顶部统计卡片（总数、已启用、平均质量分、分类数）
  - 分类分布（每个分类的名称 + 图标 + 数量，点击可跳转）
  - 质量分布（优质/一般/待优化的数量和占比）
  - 最近扫描时间

#### Scenario: 从总览跳转
- **WHEN** 用户点击总览中的某个分类卡片
- **THEN** 左侧树形面板展开该分类，并选中第一个 Skill

#### Scenario: 选中 Skill 后
- **WHEN** 用户选中一个 Skill
- **THEN** 总览视图被替换为该 Skill 的预览卡片
- **AND** 取消选中后回到总览视图

### Requirement: 中文功能描述
The system SHALL provide a one-line Chinese description for each Skill explaining what it does.

#### Scenario: 有 desc_zh 的 Skill 在树形面板
- **WHEN** 用户 hover 到树形面板中的 Skill 节点
- **THEN** tooltip 显示中文功能描述（如"用苏格拉底式提问帮你把粗糙想法打磨成完整设计方案"）

#### Scenario: 有 desc_zh 的 Skill 在预览卡片
- **WHEN** 用户选中一个有 desc_zh 的 Skill
- **THEN** 预览卡片描述区域显示：中文功能描述（突出显示）+ 英文原文描述（灰色折叠）

#### Scenario: 搜索匹配 desc_zh
- **WHEN** 用户搜索中文关键词（如"调试"）
- **THEN** 匹配 desc_zh 中包含"调试"的 Skill
- **AND** 匹配来源指示包含"功能描述"选项

### Requirement: desc_zh 翻译字典
The system SHALL maintain a Chinese description mapping for all Skills.

#### Scenario: 扫描阶段生成 desc_zh
- **WHEN** scan.py 扫描到 Skill
- **THEN** 查找内置 desc_zh 翻译字典，匹配则使用
- **AND** 未匹配则 desc_zh 为空字符串

## MODIFIED Requirements

### Requirement: 中间预览区空状态
**Current**: 显示"点击左侧 Skill 查看详情"的空状态
**Modified**: 显示总览面板（统计卡片 + 分类分布 + 质量分布）

### Requirement: 搜索匹配范围
**Current**: 匹配 name、name_zh、description、tags、keywords
**Modified**: 匹配 name、name_zh、desc_zh、description、tags、keywords

## REMOVED Requirements
无
