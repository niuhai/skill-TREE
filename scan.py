"""
Skill Tree 扫描脚本
扫描本地 .trae/skills/ 和 .agents/skills/ 目录，解析所有 SKILL.md，
输出 skill-data.json 供 Web 可视化页面使用。
"""
import os
import re
import json
import sys
import io
from pathlib import Path
from datetime import datetime
from translations import SKILL_NAME_ZH_MAP, SKILL_DESC_ZH_MAP

if sys.platform == "win32":
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding="utf-8", errors="replace")

def get_scan_paths():
    """获取需要扫描的目录路径"""
    paths = []
    home = Path.home()

    # 全局技能目录
    candidates = [
        home / ".trae" / "skills",
        home / ".trae-cn" / "skills",
        home / ".agents" / "skills",
    ]

    for path in candidates:
        if path.exists():
            paths.append(("global", path))

    # 项目级技能目录（当前工作目录）
    cwd = Path.cwd()
    for sub in [".trae/skills", ".agents/skills", "skills"]:
        path = cwd / sub
        if path.exists():
            paths.append(("project", path))

    script_dir = Path(__file__).parent
    skill_md = script_dir / "SKILL.md"
    if skill_md.exists():
        paths.append(("project", script_dir))

    for arg in sys.argv[1:]:
        path = Path(arg)
        if path.exists():
            paths.append(("custom", path))

    return paths


def parse_frontmatter(content):
    """解析 YAML frontmatter，返回 name 和 description"""
    match = re.match(r"^---\s*\n(.*?)\n---", content, re.DOTALL)
    if not match:
        return None, None, None, None

    frontmatter = match.group(1)
    body = content[match.end():].strip()

    name = None
    description = None
    tags = []

    for line in frontmatter.split("\n"):
        line = line.strip()
        if line.startswith("name:"):
            name = line[5:].strip().strip('"').strip("'")
        elif line.startswith("description:"):
            description = line[12:].strip().strip('"').strip("'")
        elif line.startswith("tags:"):
            tags_str = line[5:].strip()
            tags = [t.strip() for t in tags_str.split(",") if t.strip()]

    # 解析 Markdown 正文首段作为补充描述
    body_first_para = ""
    if body:
        lines = body.split("\n")
        for line in lines:
            line = line.strip()
            if line and not line.startswith("#"):
                body_first_para = line[:200]
                break

    return name, description, tags, body_first_para


def extract_keywords(text):
    """从文本中提取关键词（简单分词）"""
    if not text:
        return []

    stopwords = {
        "的", "了", "在", "是", "我", "有", "和", "就", "不", "人", "都", "一", "个",
        "上", "也", "很", "到", "说", "要", "去", "你", "会", "着", "没有", "看", "好",
        "自己", "这", "那", "什么", "怎么", "为什么", "可以", "用", "做", "做", "将",
        "the", "a", "an", "is", "are", "was", "were", "be", "been", "being",
        "to", "of", "in", "on", "at", "by", "for", "with", "as", "and", "or",
        "this", "that", "it", "its", "when", "use", "uses", "using", "used",
    }

    words = re.findall(r"[a-zA-Z\u4e00-\u9fff]+", text.lower())
    keywords = []
    for w in words:
        if len(w) >= 2 and w not in stopwords:
            keywords.append(w)

    # 去重并保留顺序
    seen = set()
    unique = []
    for w in keywords:
        if w not in seen:
            seen.add(w)
            unique.append(w)
    return unique[:20]


def auto_categorize(name, description, tags):
    """根据名称和描述自动分类"""
    text = f"{name} {description}".lower()

    categories = {
        "代码开发": ["code", "代码", "git", "commit", "branch", "debug", "编程", "develop", "frontend", "backend", "前端", "后端", "review"],
        "文档写作": ["doc", "文档", "write", "写作", "blog", "article", "readme", "markdown", "翻译", "translate"],
        "数据分析": ["data", "数据", "chart", "图表", "visualization", "可视化", "excel", "csv", "analysis", "分析"],
        "设计创意": ["design", "设计", "ui", "ux", "canvas", "画板", "poster", "海报", "image", "图片"],
        "自动化": ["auto", "自动", "workflow", "工作流", "test", "测试", "ci", "cd", "deploy", "部署"],
        "效率工具": ["tool", "工具", "util", "效率", "productivity", "search", "搜索", "find", "查找"],
        "AI 提示": ["prompt", "提示", "ai", "llm", "agent", "claude", "gpt"],
        "项目管理": ["task", "任务", "plan", "计划", "project", "项目", "todo"],
    }

    for category, keywords in categories.items():
        for kw in keywords:
            if kw in text:
                return category

    return "其他"


def scan_skill_file(skill_md_path, scope):
    """扫描单个 SKILL.md 文件"""
    try:
        content = skill_md_path.read_text(encoding="utf-8")
    except UnicodeDecodeError:
        try:
            content = skill_md_path.read_text(encoding="gbk")
        except Exception:
            return None

    name, description, tags, body_first_para = parse_frontmatter(content)

    path_str = str(skill_md_path)
    if ".trae" in path_str and "skills" in path_str:
        source = "Trae预装"
    elif ".agents" in path_str and "skills" in path_str:
        source = "自定义"
    else:
        source = "项目"

    if not name:
        name = skill_md_path.parent.name

    full_text = f"{name} {description or ''} {body_first_para or ''}"
    keywords = extract_keywords(full_text)
    category = auto_categorize(name, description or body_first_para, tags)

    # 计算 description 质量分
    quality_score = 0
    if description:
        desc_len = len(description)
        if 30 <= desc_len <= 500:
            quality_score = 100
        elif 20 <= desc_len < 30 or 500 < desc_len <= 800:
            quality_score = 70
        elif desc_len < 20:
            quality_score = 30
            quality_score = min(quality_score, 30)
        else:
            quality_score = 50

        # 检查是否包含触发场景关键词
        trigger_words = ["时使用", "when", "在用户", "场景", "触发", "用于", "use when", "use this"]
        if any(w in description.lower() for w in trigger_words):
            quality_score = min(100, quality_score + 20)

    return {
        "id": f"{scope}-{skill_md_path.parent.name}",
        "name": name,
        "name_zh": SKILL_NAME_ZH_MAP.get(skill_md_path.parent.name, ""),
        "desc_zh": SKILL_DESC_ZH_MAP.get(skill_md_path.parent.name, ""),
        "source": source,
        "description": description or body_first_para or "",
        "tags": tags,
        "keywords": keywords,
        "category": category,
        "path": str(skill_md_path),
        "scope": scope,
        "parent_dir": skill_md_path.parent.name,
        "quality_score": quality_score,
        "quality_issues": check_quality_issues(description or "", body_first_para or ""),
    }


def check_quality_issues(description, body):
    """检查 description 质量问题"""
    issues = []
    text = description or body

    if not text:
        issues.append("缺少 description")
    elif len(text) < 20:
        issues.append("description 过短（< 20 字符）")
    elif len(text) > 800:
        issues.append("description 过长（> 800 字符），可能浪费 Token")

    trigger_words = ["时使用", "when", "在用户", "场景", "触发", "用于", "use when", "use this", "应使用"]
    if description and not any(w in description.lower() for w in trigger_words):
        issues.append("缺少触发场景描述")

    return issues


def check_enabled_status(skill_path):
    """根据 skill-config.json 检查启用状态"""
    config_paths = [
        skill_path.parent.parent / "skill-config.json",
        skill_path.parent.parent.parent / "skill-config.json",
    ]

    for cfg in config_paths:
        if cfg.exists():
            try:
                config = json.loads(cfg.read_text(encoding="utf-8"))
                disabled = config.get("disabledSkills", [])
                skill_name = skill_path.parent.name
                if skill_name in disabled:
                    return False
            except Exception:
                pass
    return True


def find_duplicates(skills):
    """检测重复或高度相似的 Skill（排除跨目录的同名 Skill）"""
    duplicates = []
    seen_pairs = set()
    for i, s1 in enumerate(skills):
        for s2 in skills[i+1:]:
            pair_key = (min(s1["path"], s2["path"]), max(s1["path"], s2["path"]))
            if pair_key in seen_pairs:
                continue
            if s1["parent_dir"] == s2["parent_dir"] and s1["name"] == s2["name"]:
                continue
            if s1["name"] == s2["name"]:
                seen_pairs.add(pair_key)
                duplicates.append({
                    "type": "同名",
                    "skills": [s1["name"], s2["name"]],
                    "paths": [s1["path"], s2["path"]],
                })
            elif s1["description"] and s2["description"]:
                d1 = s1["description"][:100]
                d2 = s2["description"][:100]
                if d1 and d2:
                    overlap = sum(1 for a, b in zip(d1, d2) if a == b)
                    if overlap / max(len(d1), len(d2)) > 0.7:
                        seen_pairs.add(pair_key)
                        duplicates.append({
                            "type": "描述高度相似",
                            "skills": [s1["name"], s2["name"]],
                            "paths": [s1["path"], s2["path"]],
                        })
    return duplicates


def main():
    print("🔍 Skill Tree 扫描器")
    print("=" * 50)

    config_path = Path(__file__).parent / "config.json"
    config = {}
    if config_path.exists():
        with open(config_path, 'r', encoding='utf-8') as f:
            config = json.load(f)

    scan_paths = get_scan_paths()

    for p in config.get("scan_paths", []):
        sp = Path(p).expanduser()
        if sp.exists():
            scan_paths.append(("custom", sp))

    if not scan_paths:
        print("❌ 未找到任何 Skill 目录")
        print("   请确认 ~/.trae/skills/ 或项目下的 .agents/skills/ 存在")
        return

    print(f"📂 发现 {len(scan_paths)} 个扫描目录：")
    for scope, path in scan_paths:
        print(f"   [{scope}] {path}")
    print()

    all_skills = []
    seen_dirs = set()
    for scope, base_path in scan_paths:
        skill_md = base_path / "SKILL.md"
        if skill_md.exists():
            dir_name = base_path.name
            if dir_name not in seen_dirs:
                skill = scan_skill_file(skill_md, scope)
                if skill:
                    skill["enabled"] = check_enabled_status(skill_md)
                    all_skills.append(skill)
                    seen_dirs.add(dir_name)
        for skill_dir in base_path.iterdir():
            if not skill_dir.is_dir():
                continue
            dir_name = skill_dir.name
            if dir_name in seen_dirs:
                continue
            skill_md = skill_dir / "SKILL.md"
            if not skill_md.exists():
                continue
            skill = scan_skill_file(skill_md, scope)
            if skill:
                skill["enabled"] = check_enabled_status(skill_md)
                all_skills.append(skill)
                seen_dirs.add(dir_name)

    # 检测重复
    duplicates = find_duplicates(all_skills)

    # 统计
    enabled_count = sum(1 for s in all_skills if s.get("enabled", True))
    disabled_count = len(all_skills) - enabled_count
    global_count = sum(1 for s in all_skills if s["scope"] == "global")
    project_count = sum(1 for s in all_skills if s["scope"] == "project")
    avg_quality = sum(s["quality_score"] for s in all_skills) / max(len(all_skills), 1)

    # 按分类分组
    categories = {}
    for s in all_skills:
        cat = s["category"]
        categories[cat] = categories.get(cat, 0) + 1

    # 输出
    output = {
        "metadata": {
            "scan_time": datetime.now().isoformat(),
            "total": len(all_skills),
            "enabled": enabled_count,
            "disabled": disabled_count,
            "global": global_count,
            "project": project_count,
            "avg_quality": round(avg_quality, 1),
            "categories": categories,
        },
        "duplicates": duplicates,
        "skills": all_skills,
    }

    output_path = Path(__file__).parent / "skill-data.json"
    output_path.write_text(
        json.dumps(output, ensure_ascii=False, indent=2),
        encoding="utf-8"
    )

    print(f"✅ 扫描完成！共发现 {len(all_skills)} 个 Skill")
    print(f"   📊 启用: {enabled_count} | 禁用: {disabled_count}")
    print(f"   🌐 全局: {global_count} | 📁 项目: {project_count}")
    print(f"   ⭐ 平均质量分: {avg_quality:.1f}/100")
    print(f"   📋 分类数: {len(categories)}")
    if duplicates:
        print(f"   ⚠️  发现 {len(duplicates)} 个可能的重复 Skill")

    print(f"\n💾 结果已保存到: {output_path}")
    print(f"🌐 启动可视化: python server.py")


if __name__ == "__main__":
    main()
