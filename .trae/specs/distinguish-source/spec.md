# Skill 来源区分 Spec

## Why
当前 110 个 Skill 全部是 Trae 预装的，自定义 Skill 和预装 Skill 混在一起无法区分。用户需要一眼看出哪些是 Trae 自带的、哪些是自己装的/写的，以便快速定位自己真正关心的 Skill。

## What Changes
- **scan.py 增加 source 字段**：根据路径判断来源，`.trae/skills/` → "Trae预装"，`.trae-cn/skills/` → "Trae预装"，`.agents/skills/` → "自定义"，项目级 → "项目"
- **树形面板**：Skill 节点显示来源标识（预装用灰色小标签"预装"，自定义用蓝色小标签"自定义"）
- **预览卡片**：徽章区增加来源徽章
- **总览视图**：统计卡片增加"预装/自定义"分布，分类分布中区分来源
- **筛选功能**：顶栏增加来源筛选按钮（全部/预装/自定义）

## Impact
- Affected code: `scan.py`（新增 source 字段）、`index.html`（来源标识 + 筛选 + 总览）
- Affected data: `skill-data.json`（新增 source 字段）

## ADDED Requirements

### Requirement: Skill 来源标识
The system SHALL display the source of each Skill (pre-installed vs custom).

#### Scenario: 树形面板来源标识
- **WHEN** 用户浏览树形面板
- **THEN** 预装 Skill 右侧显示灰色小标签"预装"
- **AND** 自定义 Skill 右侧显示蓝色小标签"自定义"
- **AND** 项目级 Skill 显示紫色小标签"项目"

#### Scenario: 预览卡片来源
- **WHEN** 用户选中一个 Skill
- **THEN** 预览卡片徽章区显示来源徽章（"Trae预装"或"自定义"）

#### Scenario: 总览视图来源统计
- **WHEN** 用户查看总览面板
- **THEN** 统计卡片行显示"预装 N 个 / 自定义 M 个"

### Requirement: 来源筛选
The system SHALL allow filtering Skills by source.

#### Scenario: 筛选预装 Skill
- **WHEN** 用户点击"预装"筛选按钮
- **THEN** 树形面板只显示 Trae 预装的 Skill

#### Scenario: 筛选自定义 Skill
- **WHEN** 用户点击"自定义"筛选按钮
- **THEN** 树形面板只显示自定义和项目级 Skill

#### Scenario: 显示全部
- **WHEN** 用户点击"全部"按钮
- **THEN** 树形面板显示所有 Skill

### Requirement: 扫描阶段来源判断
The system SHALL determine Skill source from file path during scanning.

#### Scenario: 路径判断来源
- **WHEN** scan.py 扫描到 Skill 路径包含 `.trae\skills` 或 `.trae-cn\skills`
- **THEN** source 字段为 "Trae预装"
- **WHEN** 路径包含 `.agents\skills`
- **THEN** source 字段为 "自定义"
- **WHEN** 路径包含项目级目录
- **THEN** source 字段为 "项目"

## MODIFIED Requirements

### Requirement: 搜索匹配范围
**Current**: 匹配 name、name_zh、desc_zh、description、tags、keywords
**Modified**: 匹配 name、name_zh、desc_zh、description、tags、keywords、source

## REMOVED Requirements
无
