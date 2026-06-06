# Tasks

- [x] Task 1: scan.py 添加 source 字段
  - [x] 1.1: scan_skill_file() 中根据路径判断来源：.trae/.trae-cn → "Trae预装"，.agents → "自定义"，项目级 → "项目"
  - [x] 1.2: 返回字典新增 "source" 字段
  - [x] 1.3: 运行 scan.py 验证 source 字段正确生成

- [x] Task 2: index.html 来源标识 + 筛选
  - [x] 2.1: 树形面板 Skill 节点右侧显示来源标签（预装灰色、自定义蓝色、项目紫色）
  - [x] 2.2: 预览卡片徽章区增加来源徽章
  - [x] 2.3: 顶栏搜索框旁增加来源筛选按钮组（全部/预装/自定义）
  - [x] 2.4: 筛选逻辑：state.filter 增加 source 字段，applyFilter() 中按 source 过滤
  - [x] 2.5: 总览视图统计卡片增加预装/自定义分布

- [x] Task 3: 截图验证
  - [x] 3.1: 启动服务器截图验证来源标识效果
  - [x] 3.2: 验证筛选功能
  - [x] 3.3: 修复发现的问题

# Task Dependencies
- Task 2 依赖 Task 1（需要 source 数据）
- Task 3 依赖 Task 1-2 全部完成
