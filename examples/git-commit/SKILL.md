---
name: git-commit
description: 按照 Conventional Commits 规范生成 commit message。在用户请求 git 提交、commit、提交代码、生成 commit 信息时使用。
---

# Git Commit 规范

## 描述
按照团队约定的 Conventional Commits 规范生成 commit message。

## 指令
1. 检查 git status 确认变更文件
2. 分析 diff 内容，识别变更类型
3. 按规范生成 message：`<type>(<scope>): <description>`
4. 询问用户确认后执行 commit

## 类型
- feat: 新功能
- fix: bug 修复
- refactor: 重构
- docs: 文档
- test: 测试
- chore: 构建/工具
