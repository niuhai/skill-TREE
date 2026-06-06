# Skill Tree 工程化优化 验收清单

## P0 - 收藏/置顶
- [x] 点击星标可收藏/取消收藏 Skill
- [x] 收藏状态持久化到 localStorage
- [x] 树形面板收藏 Skill 显示金色 ★
- [x] 预览卡片有收藏按钮
- [x] 顶栏筛选按钮组包含"收藏"
- [x] 总览面板有"我的收藏"区域

## P1 - 使用频率追踪
- [x] 选中 Skill 时自动记录使用时间到 localStorage
- [x] 总览面板有"最近使用"区域
- [x] 树形面板支持按使用频率排序

## P2 - 配置化
- [x] config.json 存在且包含 port、scan_paths、theme
- [x] scan.py 从 config.json 读取额外扫描路径
- [x] server.py 从 config.json 读取端口号
- [x] /api/config 接口返回前端配置
- [x] index.html 动态应用主题色

## P3 - 代码拆分
- [x] style.css 独立存在，index.html 通过 link 引入
- [x] app.js 独立存在，index.html 通过 script 引入
- [x] translations.py 独立存在，scan.py 通过 import 引入
- [x] 页面功能与拆分前完全一致

## P4 - 移动端适配
- [x] 屏幕宽度 < 768px 时切换为单栏布局
- [x] 底部 Tab 导航可切换面板
- [x] 触摸交互区域 >= 44px
