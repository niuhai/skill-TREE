# UI 优化验收清单

## 性能优化
- [x] 110 个节点虚拟化渲染（isNodeVisible, getViewportBounds）
- [x] DocumentFragment 批量插入
- [x] 布局计算缓存（layoutComputed 标志）
- [ ] 拖拽操作 requestAnimationFrame 节流 — 延后优化

## 搜索增强
- [x] 匹配关键词在节点名称中高亮显示（highlightText）
- [x] 匹配关键词在详情描述中高亮显示
- [x] 显示匹配来源标签（getMatchSource：名称/描述/标签）
- [x] 搜索结果按相关度排序（searchRelevance）
- [x] 空搜索显示相似 Skill 推荐

## 详情面板
- [x] 「使用此 Skill」按钮突出显示（渐变背景）
- [x] 描述区域可折叠/展开（toggleDesc）
- [x] 元信息以网格形式展示（meta-grid）
- [x] 质量分数可视化（进度条 quality-bar）
- [x] 面板可手动关闭（closeDetail）

## 快捷键
- [x] Ctrl/Cmd + K 聚焦搜索框
- [x] Ctrl/Cmd + 1-9 调用对应排序的 Skill
- [x] Escape 关闭弹窗或清空搜索
- [x] ? 显示快捷键帮助（showShortcutsHelp）
- [x] 快捷键在界面上有提示（kbd-hint）

## 主题与视觉
- [x] 文字对比度符合 WCAG AA 标准（CSS 变量）
- [x] 使用毛玻璃效果（backdrop-filter: blur）
- [x] 色彩层次清晰（主色/辅色/强调色）
- [x] 暗色主题长时间使用无视觉疲劳

## 动画效果
- [x] 节点 hover 有发光动画（drop-shadow）
- [x] 选中节点有脉冲/呼吸效果（pulse）
- [x] 面板切换有滑入/滑出动画（slideInRight）
- [x] Toast 通知有淡入/淡出动画
- [ ] 搜索过滤有过渡动画 — 延后实现

## 可访问性
- [x] 焦点状态清晰可见（focus-visible）
- [x] 按钮有明确的 aria-label
- [x] 颜色不是唯一的信息传递方式（图标+文字）
- [ ] SVG 节点键盘导航 — 延后实现
