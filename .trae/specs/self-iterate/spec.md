# Skill Tree 自我迭代 Spec

## Why
Skill Tree 本身是一个 Skill（有 SKILL.md），但 SKILL.md 内容严重过时——还写着力导向图、拖拽节点等旧功能，和当前亮色主题+树形面板+总览视图+来源区分+中文功能描述完全对不上。作为一个"用 Skill 管理 Skill"的元 Skill，它应该能自我迭代：SKILL.md 始终反映最新功能，scan.py 也能扫描到自身。

## What Changes
- **SKILL.md 全面重写**：更新为当前实际功能描述，包括亮色主题、树形面板、总览视图、中英文对照、来源区分、筛选等
- **scan.py 自我扫描**：确保 Skill Tree 自身也能被扫描到（当前项目目录在扫描范围内时）
- **SKILL.md description 更新**：补充触发关键词（如"看看我的技能树"、"我装了哪些skill"、"预装和自定义"等）

## Impact
- Affected code: `SKILL.md`（全面重写）、`scan.py`（确认自我扫描能力）
- Affected capabilities: Skill 的触发匹配、用户理解

## ADDED Requirements

### Requirement: SKILL.md 与实际功能同步
The system SHALL maintain an up-to-date SKILL.md that accurately reflects all implemented features.

#### Scenario: SKILL.md 描述准确性
- **WHEN** 用户查看 Skill Tree 的 SKILL.md
- **THEN** 描述包含所有当前功能：亮色主题、树形面板、总览视图、中英文对照、中文功能描述、来源区分、来源筛选
- **AND** 不包含已移除的功能（力导向图、暗色主题、拖拽节点）

#### Scenario: 触发关键词覆盖
- **WHEN** 用户说"看看我的技能树"或"我装了哪些skill"或"预装和自定义"
- **THEN** AI 能匹配到 skill-tree Skill 并触发

### Requirement: 自我扫描
The system SHALL be able to scan itself when the project directory is in the scan path.

#### Scenario: 项目目录下有 Skill Tree
- **WHEN** Skill Tree 项目目录在 scan.py 的扫描范围内
- **THEN** skill-tree 自身也出现在 skill-data.json 中
- **AND** source 为"项目"（因为不是 .trae 或 .agents 目录下的）

## MODIFIED Requirements

### Requirement: SKILL.md 内容
**Current**: 描述力导向图、拖拽调用、暗色主题等过时功能
**Modified**: 描述亮色主题、树形面板、总览视图、中英文对照、来源区分等当前功能

## REMOVED Requirements

### Requirement: 拖拽调用
**Reason**: 当前实现中拖拽功能已不是核心交互方式，改为点击选中+按钮操作
**Migration**: 保留拖拽属性但不再作为核心卖点
