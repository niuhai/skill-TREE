# Tasks

## P0 - 收藏/置顶

- [x] Task 1: localStorage 收藏数据层
  - [x] 1.1: 新增 favorites 管理函数：loadFavorites()、saveFavorites()、toggleFavorite(id)、isFavorite(id)
  - [x] 1.2: 数据存储在 localStorage key "skill-tree-favorites"，值为 id 数组

- [x] Task 2: 树形面板收藏星标
  - [x] 2.1: Skill 节点右侧添加星标图标（☆/★），点击切换收藏状态
  - [x] 2.2: 收藏的 Skill 节点显示金色 ★ 图标
  - [x] 2.3: 星标点击事件：toggleFavorite() + 重新渲染当前分类

- [x] Task 3: 预览卡片收藏按钮
  - [x] 3.1: 预览卡片操作区增加星标按钮
  - [x] 3.2: 收藏状态与树形面板同步

- [x] Task 4: 顶栏收藏筛选
  - [x] 4.1: 筛选按钮组增加"收藏"按钮（在"全部"之后）
  - [x] 4.2: 点击"收藏"只显示已收藏的 Skill

- [x] Task 5: 总览"我的收藏"区域
  - [x] 5.1: 总览面板统计卡片之后增加"我的收藏"区域
  - [x] 5.2: 显示最近收藏的 Skill 列表（最多8个），点击可跳转

## P1 - 使用频率追踪

- [x] Task 6: localStorage 使用记录数据层
  - [x] 6.1: 新增 usage 管理：loadUsage()、recordUsage(id)、getUsageCount(id)、getRecentUsage(n)
  - [x] 6.2: 数据存储在 localStorage key "skill-tree-usage"，值为 {id: [timestamp1, timestamp2, ...]}

- [x] Task 7: 总览"最近使用"区域
  - [x] 7.1: 总览面板"我的收藏"之后增加"最近使用"区域
  - [x] 7.2: 显示最近使用的 5 个 Skill，带使用时间

- [x] Task 8: 树形面板排序
  - [x] 8.1: 树形面板顶部增加排序下拉（默认/使用频率/名称/质量分）
  - [x] 8.2: 按频率排序时，分类内 Skill 按使用次数降序

## P2 - 配置化

- [x] Task 9: 新增 config.json
  - [x] 9.1: 创建 config.json，包含 port、scan_paths、theme 字段
  - [x] 9.2: 默认值：port=7890, scan_paths=[], theme={primary:"#3b82f6"}

- [x] Task 10: scan.py 读取配置
  - [x] 10.1: scan.py 启动时读取 config.json
  - [x] 10.2: config.json 的 scan_paths 追加到 get_scan_paths() 结果中

- [x] Task 11: server.py 读取配置
  - [x] 11.1: server.py 从 config.json 读取端口号
  - [x] 11.2: 新增 /api/config 接口返回前端需要的配置

- [x] Task 12: index.html 读取配置
  - [x] 12.1: 页面加载时 fetch /api/config 获取主题色
  - [x] 12.2: 动态设置 CSS 变量 --color-primary

## P3 - 代码拆分

- [x] Task 13: CSS 抽离
  - [x] 13.1: 将 index.html 中 `<style>` 内容移到 style.css
  - [x] 13.2: index.html 用 `<link rel="stylesheet" href="style.css">` 引入
  - [x] 13.3: server.py 增加 style.css 的 MIME 类型处理

- [x] Task 14: JS 抽离
  - [x] 14.1: 将 index.html 中 `<script>` 内容移到 app.js
  - [x] 14.2: index.html 用 `<script src="app.js">` 引入
  - [x] 14.3: server.py 增加 app.js 的 MIME 类型处理

- [x] Task 15: 翻译字典抽离
  - [x] 15.1: 将 scan.py 中 SKILL_NAME_ZH_MAP 和 SKILL_DESC_ZH_MAP 移到 translations.py
  - [x] 15.2: scan.py 用 from translations import SKILL_NAME_ZH_MAP, SKILL_DESC_ZH_MAP 引入

## P4 - 移动端适配

- [x] Task 16: 响应式布局
  - [x] 16.1: 新增 @media (max-width: 768px) 媒体查询
  - [x] 16.2: 三栏 → 单栏，面板通过底部 Tab 切换
  - [x] 16.3: 触摸友好的交互区域（最小 44px 点击区域）

- [x] Task 17: 底部 Tab 导航
  - [x] 17.1: 新增底部 Tab 栏：树形 / 收藏 / 总览 / 详情
  - [x] 17.2: Tab 切换对应面板的显示/隐藏

# Task Dependencies
- Task 2, 3 依赖 Task 1（需要 favorites 数据层）
- Task 4, 5 依赖 Task 1（需要 favorites 数据层）
- Task 7, 8 依赖 Task 6（需要 usage 数据层）
- Task 10, 11, 12 依赖 Task 9（需要 config.json）
- Task 13, 14 可并行（CSS 和 JS 拆分互不影响）
- Task 15 独立
- Task 16, 17 依赖 Task 13, 14（代码拆分后再做响应式更方便）
- P0 (Task 1-5) → P1 (Task 6-8) → P2 (Task 9-12) → P3 (Task 13-15) → P4 (Task 16-17)
