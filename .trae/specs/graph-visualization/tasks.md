# Tasks

- [x] Task 1: index.html 添加 Canvas 容器和视图切换按钮
  - [x] 1.1: 顶栏搜索框后增加视图切换按钮组（列表/图谱）
  - [x] 1.2: main 内增加 Canvas 元素 `<canvas id="graphCanvas">`
  - [x] 1.3: 视图切换逻辑：列表模式隐藏 Canvas 显示预览，图谱模式显示 Canvas 隐藏预览

- [x] Task 2: style.css 图谱样式
  - [x] 2.1: Canvas 绝对定位全宽全高样式，cursor: grab/grabbing
  - [x] 2.2: 视图切换按钮样式
  - [x] 2.3: 图谱 tooltip 样式
  - [x] 2.4: 图谱模式下列表面板收起样式

- [x] Task 3: app.js 图谱渲染引擎
  - [x] 3.1: 分类颜色映射（9个分类各一种颜色）
  - [x] 3.2: 布局算法：分类中心按圆形分布，组内节点围绕中心随机分布
  - [x] 3.3: Canvas 绘制：节点（圆形+中文名标签）、分类标签、收藏星标边框
  - [x] 3.4: 缩放逻辑：鼠标滚轮缩放，以鼠标位置为中心，范围 0.2x-3x
  - [x] 3.5: 平移逻辑：拖拽空白区域平移画布
  - [x] 3.6: 节点点击：选中 Skill，右侧显示详情
  - [x] 3.7: 节点悬停：显示 tooltip（中文名+英文名+功能描述）
  - [x] 3.8: 搜索高亮：搜索时图谱中匹配节点高亮，其他变暗
  - [x] 3.9: 窗口 resize 自适应

- [x] Task 4: 截图验证
  - [x] 4.1: 截图验证图谱视图效果
  - [x] 4.2: 验证缩放和平移
  - [x] 4.3: 修复发现的问题（Canvas 被 innerHTML 删除 → 移到 main 外层）

# Task Dependencies
- Task 2 依赖 Task 1（需要 HTML 结构）
- Task 3 依赖 Task 1, 2
- Task 4 依赖 Task 1-3
