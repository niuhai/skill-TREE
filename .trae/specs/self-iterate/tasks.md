# Tasks

- [x] Task 1: SKILL.md 全面重写
  - [x] 1.1: 重写 YAML frontmatter 的 name 和 description，补充触发关键词
  - [x] 1.2: 重写 Markdown 正文，准确描述当前功能（亮色主题、树形面板、总览视图、中英文对照、中文功能描述、来源区分、筛选）
  - [x] 1.3: 更新使用场景和指令部分
  - [x] 1.4: 更新文件结构说明

- [x] Task 2: 确认自我扫描能力
  - [x] 2.1: 验证 scan.py 能扫描到 Skill Tree 自身（当项目目录在扫描路径时）
  - [x] 2.2: 修改 scan.py 的扫描路径逻辑，增加脚本自身目录扫描

- [x] Task 3: 验证
  - [x] 3.1: 确认 SKILL.md 内容与实际功能一致
  - [x] 3.2: 确认触发关键词覆盖常见用法

# Task Dependencies
- Task 2 依赖 Task 1（SKILL.md 更新后才能正确扫描）
- Task 3 依赖 Task 1-2
