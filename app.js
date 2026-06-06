const state = {
  data: null,
  filtered: [],
  selected: null,
  expanded: new Set(),
  filter: { search: '', source: 'all' },
  sortBy: 'default',
  viewMode: 'treemap',
};

function loadFavorites() {
  try { return JSON.parse(localStorage.getItem('skill-tree-favorites') || '[]'); }
  catch(e) { return []; }
}
function saveFavorites(favs) {
  localStorage.setItem('skill-tree-favorites', JSON.stringify(favs));
}
function toggleFavorite(id) {
  const favs = loadFavorites();
  const idx = favs.indexOf(id);
  if (idx >= 0) favs.splice(idx, 1);
  else favs.push(id);
  saveFavorites(favs);
  return idx < 0;
}
function isFavorite(id) {
  return loadFavorites().includes(id);
}

function loadUsage() {
  try { return JSON.parse(localStorage.getItem('skill-tree-usage') || '{}'); }
  catch(e) { return {}; }
}
function saveUsage(usage) {
  localStorage.setItem('skill-tree-usage', JSON.stringify(usage));
}
function recordUsage(id) {
  const usage = loadUsage();
  if (!usage[id]) usage[id] = [];
  usage[id].push(Date.now());
  if (usage[id].length > 100) usage[id] = usage[id].slice(-100);
  saveUsage(usage);
}
function getUsageCount(id) {
  return (loadUsage()[id] || []).length;
}
function getRecentUsage(n) {
  const usage = loadUsage();
  const all = [];
  Object.entries(usage).forEach(([id, timestamps]) => {
    if (timestamps.length > 0) {
      all.push({ id, lastUsed: timestamps[timestamps.length - 1], count: timestamps.length });
    }
  });
  all.sort((a, b) => b.lastUsed - a.lastUsed);
  return all.slice(0, n);
}

const CATEGORY_ICONS = {
  '代码开发': '💻', '文档写作': '📝', '数据分析': '📊',
  '设计创意': '🎨', '自动化': '⚙️', '效率工具': '🔧',
  'AI 提示': '🤖', '项目管理': '📋', '其他': '📦'
};

const CATEGORY_COLORS = {
  '代码开发': '#3b82f6',
  '文档写作': '#10b981',
  '自动化': '#8b5cf6',
  '其他': '#6b7280',
  '数据分析': '#f59e0b',
  'AI 提示': '#ec4899',
  '设计创意': '#f97316',
  '效率工具': '#14b8a6',
  '项目管理': '#6366f1',
};

const graph = {
  nodes: [],
  scale: 1,
  offsetX: 0,
  offsetY: 0,
  isDragging: false,
  dragStartX: 0,
  dragStartY: 0,
  hoveredNode: null,
  animFrame: null,
};

function computeGraphLayout() {
  const canvas = document.getElementById('graphCanvas');
  if (!canvas) return;
  const w = canvas.width;
  const h = canvas.height;
  const cx = w / 2;
  const cy = h / 2;
  
  const byCategory = {};
  state.data.skills.forEach(s => {
    const cat = s.category || '其他';
    if (!byCategory[cat]) byCategory[cat] = [];
    byCategory[cat].push(s);
  });
  
  const categories = Object.keys(byCategory);
  const catCount = categories.length;
  const radius = Math.min(w, h) * 0.35;
  
  graph.nodes = [];
  
  categories.forEach((cat, i) => {
    const angle = (2 * Math.PI * i / catCount) - Math.PI / 2;
    const catCx = cx + radius * Math.cos(angle);
    const catCy = cy + radius * Math.sin(angle);
    const skills = byCategory[cat];
    const nodeRadius = Math.max(6, Math.min(14, 200 / skills.length));
    
    skills.forEach((s, j) => {
      const subAngle = (2 * Math.PI * j / skills.length);
      const subRadius = Math.min(80, 15 * Math.sqrt(skills.length));
      const nx = catCx + subRadius * Math.cos(subAngle) + (Math.random() - 0.5) * 10;
      const ny = catCy + subRadius * Math.sin(subAngle) + (Math.random() - 0.5) * 10;
      
      graph.nodes.push({
        id: s.id,
        skill: s,
        x: nx,
        y: ny,
        r: nodeRadius,
        color: CATEGORY_COLORS[cat] || '#6b7280',
        category: cat,
        catCx: catCx,
        catCy: catCy,
      });
    });
  });
}

function drawGraph() {
  const canvas = document.getElementById('graphCanvas');
  if (!canvas || !canvas.classList.contains('visible')) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.translate(graph.offsetX, graph.offsetY);
  ctx.scale(graph.scale, graph.scale);
  
  const drawnCats = new Set();
  graph.nodes.forEach(n => {
    if (drawnCats.has(n.category)) return;
    drawnCats.add(n.category);
    ctx.beginPath();
    ctx.arc(n.catCx, n.catCy, 90, 0, Math.PI * 2);
    ctx.fillStyle = n.color + '08';
    ctx.fill();
    ctx.strokeStyle = n.color + '20';
    ctx.lineWidth = 1;
    ctx.stroke();
    
    ctx.fillStyle = n.color;
    ctx.font = 'bold 13px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(n.category, n.catCx, n.catCy - 100);
  });
  
  const searchQ = (state.filter.search || '').toLowerCase();
  graph.nodes.forEach(n => {
    const isMatch = !searchQ || isSkillMatch(n.skill, searchQ);
    const isSelected = state.selected === n.id;
    const isFav = isFavorite(n.id);
    const isHovered = graph.hoveredNode === n.id;
    
    const alpha = searchQ && !isMatch ? 0.15 : 1;
    
    ctx.beginPath();
    ctx.arc(n.x, n.y, n.r + (isSelected ? 3 : 0) + (isHovered ? 2 : 0), 0, Math.PI * 2);
    ctx.fillStyle = n.color;
    ctx.globalAlpha = alpha;
    ctx.fill();
    
    if (isFav) {
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r + 4, 0, Math.PI * 2);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    
    if (isSelected) {
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r + 6, 0, Math.PI * 2);
      ctx.strokeStyle = '#1a1a2e';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    
    if (graph.scale > 0.5 && alpha > 0.5) {
      ctx.fillStyle = '#1a1a2e';
      ctx.font = '10px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      const label = n.skill.name_zh || n.skill.name;
      ctx.fillText(label.length > 6 ? label.slice(0, 6) + '..' : label, n.x, n.y + n.r + 12);
    }
    
    ctx.globalAlpha = 1;
  });
  
  ctx.restore();
}

function onGraphWheel(e) {
  e.preventDefault();
  const canvas = document.getElementById('graphCanvas');
  const rect = canvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;
  
  const oldScale = graph.scale;
  const delta = e.deltaY > 0 ? 0.9 : 1.1;
  graph.scale = Math.max(0.2, Math.min(3, graph.scale * delta));
  
  const ratio = graph.scale / oldScale;
  graph.offsetX = mx - (mx - graph.offsetX) * ratio;
  graph.offsetY = my - (my - graph.offsetY) * ratio;
  
  drawGraph();
}

function onGraphMouseDown(e) {
  if (e.button !== 0) return;
  graph.isDragging = true;
  graph.dragStartX = e.clientX - graph.offsetX;
  graph.dragStartY = e.clientY - graph.offsetY;
}

function onGraphMouseMove(e) {
  const canvas = document.getElementById('graphCanvas');
  const rect = canvas.getBoundingClientRect();
  const mx = (e.clientX - rect.left - graph.offsetX) / graph.scale;
  const my = (e.clientY - rect.top - graph.offsetY) / graph.scale;
  
  if (graph.isDragging) {
    graph.offsetX = e.clientX - graph.dragStartX;
    graph.offsetY = e.clientY - graph.dragStartY;
    drawGraph();
    return;
  }
  
  let found = null;
  for (const n of graph.nodes) {
    const dx = mx - n.x;
    const dy = my - n.y;
    if (dx * dx + dy * dy < (n.r + 4) * (n.r + 4)) {
      found = n;
      break;
    }
  }
  
  const tooltip = document.getElementById('graphTooltip');
  if (found) {
    graph.hoveredNode = found.id;
    canvas.style.cursor = 'pointer';
    tooltip.innerHTML = `<div class="graph-tooltip-name">${found.skill.name_zh || found.skill.name}</div>
      <div class="graph-tooltip-en">${found.skill.name}</div>
      <div class="graph-tooltip-desc">${found.skill.desc_zh || found.skill.description || ''}</div>`;
    tooltip.style.left = (e.clientX + 12) + 'px';
    tooltip.style.top = (e.clientY + 12) + 'px';
    tooltip.classList.add('visible');
  } else {
    graph.hoveredNode = null;
    canvas.style.cursor = 'grab';
    tooltip.classList.remove('visible');
  }
  drawGraph();
}

function onGraphMouseUp() { graph.isDragging = false; }

function onGraphClick(e) {
  const canvas = document.getElementById('graphCanvas');
  const rect = canvas.getBoundingClientRect();
  const mx = (e.clientX - rect.left - graph.offsetX) / graph.scale;
  const my = (e.clientY - rect.top - graph.offsetY) / graph.scale;
  
  for (const n of graph.nodes) {
    const dx = mx - n.x;
    const dy = my - n.y;
    if (dx * dx + dy * dy < (n.r + 4) * (n.r + 4)) {
      selectSkill(n.id);
      drawGraph();
      return;
    }
  }
}

function switchView(mode) {
  state.viewMode = mode;
  const main = document.getElementById('mainLayout');
  
  document.querySelectorAll('.view-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.view === mode);
  });
  
  main.className = 'main view-' + mode;
  
  if (mode === 'treemap') {
    renderTreemap();
  } else if (mode === 'graph') {
    resizeGraphCanvas();
    computeGraphLayout();
    drawGraph();
  } else if (mode === 'list') {
    renderTree();
  }
}

// ===== Squarified Treemap Algorithm =====
function squarify(items, x, y, w, h) {
  if (!items.length || w <= 0 || h <= 0) return [];
  const totalValue = items.reduce((s, it) => s + it.value, 0);
  if (totalValue <= 0) return [];
  
  const results = [];
  let remaining = [...items];
  let rx = x, ry = y, rw = w, rh = h;
  
  while (remaining.length > 0) {
    const isWide = rw >= rh;
    const side = isWide ? rh : rw;
    
    if (side <= 0) break;
    
    let row = [remaining[0]];
    let rowValue = remaining[0].value;
    let bestRatio = worstAspectRatio(row, side, rowValue, totalValue, rw * rh);
    
    for (let i = 1; i < remaining.length; i++) {
      const testRow = [...row, remaining[i]];
      const testValue = rowValue + remaining[i].value;
      const testRatio = worstAspectRatio(testRow, side, testValue, totalValue, rw * rh);
      
      if (testRatio <= bestRatio) {
        row.push(remaining[i]);
        rowValue = testValue;
        bestRatio = testRatio;
      } else {
        break;
      }
    }
    
    remaining = remaining.slice(row.length);
    
    const rowFraction = rowValue / totalValue;
    const rowLength = isWide ? rw * rowFraction : rh * rowFraction;
    
    let offset = 0;
    row.forEach(item => {
      const itemFraction = item.value / rowValue;
      const itemSize = (isWide ? rh : rw) * itemFraction;
      
      results.push({
        ...item,
        x: isWide ? rx + offset : rx,
        y: isWide ? ry : ry + offset,
        w: isWide ? rowLength : itemSize,
        h: isWide ? itemSize : rowLength,
      });
      
      offset += itemSize;
    });
    
    if (isWide) {
      rx += rowLength;
      rw -= rowLength;
    } else {
      ry += rowLength;
      rh -= rowLength;
    }
  }
  
  return results;
}

function worstAspectRatio(row, side, rowValue, totalValue, totalArea) {
  const rowArea = (rowValue / totalValue) * totalArea;
  const rowLength = rowArea / side;
  
  let worst = 0;
  let offset = 0;
  row.forEach(item => {
    const itemFraction = item.value / rowValue;
    const itemSize = side * itemFraction;
    const r = Math.max(rowLength / itemSize, itemSize / rowLength);
    worst = Math.max(worst, r);
  });
  return worst;
}

// ===== Treemap Rendering =====
// Category Grid Layout: Each category is a fixed-width column, no treemap algorithm
// Skills inside each category are in a vertical flex list
function renderTreemap() {
  const panel = document.getElementById('treemapPanel');
  if (!state.data || !panel) return;
  
  const rect = panel.getBoundingClientRect();
  if (rect.width < 10 || rect.height < 10) {
    requestAnimationFrame(renderTreemap);
    return;
  }
  
  const W = rect.width;
  const q = state.filter.search.toLowerCase().trim();
  const skills = state.data.skills;
  
  // Group by category
  const byCategory = {};
  skills.forEach(s => {
    const cat = s.category || '其他';
    if (!byCategory[cat]) byCategory[cat] = [];
    byCategory[cat].push(s);
  });
  
  // Sort categories by count (largest first)
  const sortedCats = Object.entries(byCategory)
    .sort((a, b) => b[1].length - a[1].length);
  
  // Calculate columns: fit as many 180px columns as possible
  const COL_W = 180;
  const GAP = 10;
  const cols = Math.max(1, Math.floor((W - GAP * 2) / (COL_W + GAP)));
  
  let html = '';
  html += '<div class="tm-grid-container">';
  
  sortedCats.forEach(([cat, catSkills]) => {
    const color = CATEGORY_COLORS[cat] || '#6b7280';
    const icon = CATEGORY_ICONS[cat] || '📦';
    
    html += `<div class="tm-col" style="--cat-color:${color};">
      <div class="tm-col-header">
        <span class="tm-col-icon">${icon}</span>
        <span class="tm-col-name">${escapeHtml(cat)}</span>
        <span class="tm-col-count">${catSkills.length}</span>
      </div>
      <div class="tm-col-body">`;
    
    catSkills.forEach(s => {
      const displayName = s.name_zh || s.name;
      const nameEn = s.name_zh ? s.name : '';
      const isSelected = state.selected === s.id;
      const isMatch = q && isSkillMatch(s, q);
      const isDim = q && !isMatch;
      const fav = isFavorite(s.id);
      const quality = s.quality_score || 50;
      
      const qualityClass = quality >= 80 ? 'q-high' : quality >= 50 ? 'q-mid' : 'q-low';
      
      html += `<div class="tm-row ${isSelected ? 'selected' : ''} ${isMatch ? 'search-match' : ''} ${isDim ? 'search-dim' : ''} ${qualityClass}" 
        data-id="${s.id}"
        title="${displayName}${nameEn ? ' / ' + nameEn : ''}\n质量: ${quality}分 | ${s.category}">
        <div class="tm-row-main">
          <span class="tm-row-name">${escapeHtml(truncate(displayName, 14))}</span>
          ${fav ? '<span class="tm-row-fav">★</span>' : ''}
        </div>
        <div class="tm-row-sub">
          <span class="tm-row-en">${escapeHtml(truncate(nameEn, 20))}</span>
          <span class="tm-row-source">${s.source === 'Trae预装' ? '预装' : s.source === '自定义' ? '自定义' : '项目'}</span>
        </div>
      </div>`;
    });
    
    html += '</div></div>';
  });
  
  html += '</div>';
  panel.innerHTML = html;
  bindTreemapEvents();
}

function bindTreemapEvents() {
  const panel = document.getElementById('treemapPanel');
  
  panel.addEventListener('click', (e) => {
    const skillEl = e.target.closest('.tm-row');
    if (skillEl) {
      selectSkill(skillEl.dataset.id);
      return;
    }
  });
  
  panel.addEventListener('dblclick', (e) => {
    const skillEl = e.target.closest('.tm-row');
    if (skillEl) {
      invokeSkillById(skillEl.dataset.id);
    }
  });
}

function resizeGraphCanvas() {
  const canvas = document.getElementById('graphCanvas');
  if (!canvas) return;
  const main = document.querySelector('.main');
  canvas.width = main.clientWidth;
  canvas.height = main.clientHeight;
}

async function loadData() {
  try {
    const res = await fetch('skill-data.json');
    if (!res.ok) throw new Error('未找到 skill-data.json，请先运行 scan.py');
    state.data = await res.json();
    state.filtered = state.data.skills;
    document.getElementById('searchStats').textContent = `${state.filtered.length} / ${state.data.skills.length}`;
    const categories = [...new Set(state.data.skills.map(s => s.category))];
    categories.forEach(c => state.expanded.add(c));
    renderTree();
    // Apply initial view mode
    document.getElementById('mainLayout').className = 'main view-' + state.viewMode;
    if (state.viewMode === 'treemap') {
      renderTreemap();
    }
    renderOverview();
    toast(`✅ 已加载 ${state.data.skills.length} 个 Skill`, 'success');
  } catch (e) {
    toast(`❌ ${e.message}`, 'error');
  }
}

function renderTree() {
  const panel = document.getElementById('treePanel');
  if (!state.data) { panel.innerHTML = ''; return; }

  const q = state.filter.search.toLowerCase().trim();
  const skills = state.data.skills;

  const byCategory = {};
  skills.forEach(s => {
    if (!byCategory[s.category]) byCategory[s.category] = [];
    byCategory[s.category].push(s);
  });

  const sortedCats = Object.entries(byCategory)
    .sort((a, b) => b[1].length - a[1].length);

  let html = `<div class="tree-header">
    <span class="tree-header-title">技能树</span>
    <div class="tree-header-actions">
      <select class="tree-sort" id="treeSort" title="排序方式">
        <option value="default" ${state.sortBy === 'default' ? 'selected' : ''}>默认</option>
        <option value="usage" ${state.sortBy === 'usage' ? 'selected' : ''}>使用频率</option>
        <option value="name" ${state.sortBy === 'name' ? 'selected' : ''}>名称</option>
        <option value="quality" ${state.sortBy === 'quality' ? 'selected' : ''}>质量分</option>
      </select>
      <button class="tree-header-btn" id="btnExpandAll" title="展开全部">📂</button>
      <button class="tree-header-btn" id="btnCollapseAll" title="折叠全部">📁</button>
    </div>
  </div>`;

  sortedCats.forEach(([cat, catSkills]) => {
    const isExpanded = state.expanded.has(cat);
    const catMatch = q && cat.toLowerCase().includes(q);

    let filteredCatSkills = catSkills;
    if (state.filter.source !== 'all') {
      if (state.filter.source === 'favorites') {
        filteredCatSkills = catSkills.filter(s => isFavorite(s.id));
      } else if (state.filter.source === 'Trae预装') {
        filteredCatSkills = catSkills.filter(s => s.source === 'Trae预装');
      } else if (state.filter.source === '自定义') {
        filteredCatSkills = catSkills.filter(s => s.source === '自定义' || s.source === '项目');
      }
    }

    html += `
      <div class="tree-node category ${isExpanded ? 'expanded' : ''}" data-type="category" data-category="${escapeHtml(cat)}" data-depth="0">
        <span class="tree-toggle ${isExpanded ? 'expanded' : ''}">▶</span>
        <span class="tree-icon">${CATEGORY_ICONS[cat] || '📦'}</span>
        <span class="tree-label"><span class="tree-label-main">${highlightIfMatch(escapeHtml(cat), q)}</span></span>
        <span class="tree-count">${filteredCatSkills.length}</span>
      </div>
    `;

    if (isExpanded) {
      let displaySkills = filteredCatSkills;
      if (q) {
        displaySkills = [...filteredCatSkills].sort((a, b) => searchRelevance(b, q) - searchRelevance(a, q));
        displaySkills = displaySkills.filter(s => isSkillMatch(s, q));
      }
      if (state.sortBy === 'usage') {
        displaySkills = [...displaySkills].sort((a, b) => getUsageCount(b.id) - getUsageCount(a.id));
      } else if (state.sortBy === 'name') {
        displaySkills = [...displaySkills].sort((a, b) => (a.name_zh || a.name).localeCompare(b.name_zh || b.name));
      } else if (state.sortBy === 'quality') {
        displaySkills = [...displaySkills].sort((a, b) => b.quality_score - a.quality_score);
      }

      displaySkills.forEach(s => {
        const isSelected = state.selected === s.id;
        const matchSource = q ? getMatchSource(s, q) : '';
        const displayName = s.name_zh || s.name;
        const subName = s.name_zh ? s.name : '';
        const sourceClass = s.source === 'Trae预装' ? 'preset' : s.source === '自定义' ? 'custom' : 'project';
        const sourceText = s.source === 'Trae预装' ? '预装' : s.source === '自定义' ? '自定义' : '项目';
        const fav = isFavorite(s.id);
        html += `
          <div class="tree-node skill ${isSelected ? 'active' : ''} ${matchSource ? 'matched' : ''}"
               data-type="skill" data-id="${s.id}" data-depth="1"
               draggable="true"
               title="${escapeHtml(s.desc_zh || (s.description || '').slice(0, 100))}">
            <span class="tree-toggle leaf">▶</span>
            <span class="tree-icon">${s.enabled ? '●' : '○'}</span>
            <span class="tree-label">
              <span class="tree-label-main">${highlightIfMatch(escapeHtml(truncate(displayName, 30)), q)}</span>
              ${subName ? `<span class="tree-label-sub">${highlightIfMatch(escapeHtml(truncate(subName, 30)), q)}</span>` : ''}
            </span>
            ${matchSource ? `<span style="font-size:10px;color:var(--color-accent);margin-left:4px">${matchSource}</span>` : ''}
            <span class="source-tag ${sourceClass}">${sourceText}</span>
            <span class="fav-star ${fav ? 'active' : ''}" data-id="${s.id}" title="${fav ? '取消收藏' : '收藏'}">${fav ? '★' : '☆'}</span>
          </div>
        `;
      });
    }
  });

  panel.innerHTML = html;
  bindTreeEvents();

  const btnExpand = document.getElementById('btnExpandAll');
  const btnCollapse = document.getElementById('btnCollapseAll');
  if (btnExpand) btnExpand.onclick = () => {
    const categories = [...new Set(state.data.skills.map(s => s.category))];
    categories.forEach(c => state.expanded.add(c));
    renderTree();
  };
  if (btnCollapse) btnCollapse.onclick = () => {
    state.expanded.clear();
    renderTree();
  };
  const treeSort = document.getElementById('treeSort');
  if (treeSort) treeSort.onchange = () => {
    state.sortBy = treeSort.value;
    renderTree();
  };
}

function bindTreeEvents() {
  document.querySelectorAll('.tree-node').forEach(node => {
    const type = node.dataset.type;

    node.addEventListener('click', (e) => {
      if (e.target.classList.contains('fav-star')) {
        e.stopPropagation();
        toggleFavorite(e.target.dataset.id);
        renderTree();
        if (state.selected) renderPreview(state.selected);
        return;
      }
      e.stopPropagation();
      if (type === 'category') {
        const cat = node.dataset.category;
        if (state.expanded.has(cat)) {
          state.expanded.delete(cat);
        } else {
          state.expanded.add(cat);
        }
        renderTree();
      } else if (type === 'skill') {
        selectSkill(node.dataset.id);
      }
    });

    if (type === 'skill') {
      node.addEventListener('dragstart', (e) => {
        const skill = state.data.skills.find(s => s.id === node.dataset.id);
        if (skill) {
          e.dataTransfer.setData('text/plain', `使用 ${skill.name} skill`);
          e.dataTransfer.effectAllowed = 'copy';
        }
      });
    }
  });
}

function selectSkill(id) {
  state.selected = id;
  recordUsage(id);
  if (state.viewMode === 'treemap') {
    renderTreemap();
  } else {
    renderTree();
  }
  renderPreview(id);
  renderDetail(id);
  if (isMobile()) {
    switchMobileTab('detail');
  }
}

function renderPreview(id) {
  const skill = state.data.skills.find(s => s.id === id);
  if (!skill) return;

  const qualityClass = skill.quality_score >= 80 ? 'good' : skill.quality_score >= 50 ? 'medium' : 'bad';
  const qualityBadge = skill.quality_score >= 80
    ? '<span class="badge badge-quality-good">⭐ 优质</span>'
    : skill.quality_score >= 50
      ? '<span class="badge badge-quality-warn">⚠️ 一般</span>'
      : '<span class="badge badge-quality-bad">❌ 待优化</span>';

  const sourceBadgeClass = skill.source === 'Trae预装' ? 'badge-source-preset' : skill.source === '自定义' ? 'badge-source-custom' : 'badge-source-project';
  const sourceBadgeText = skill.source || '项目';

  const displayName = skill.name_zh || skill.name;
  const nameEn = skill.name_zh ? skill.name : '';
  const fav = isFavorite(skill.id);

  document.getElementById('previewPanel').innerHTML = `
    <div class="preview-card">
      <div class="preview-card-header">
        <div>
          <div class="preview-card-name">${escapeHtml(displayName)}</div>
          ${nameEn ? `<div class="preview-card-name-en">${escapeHtml(nameEn)}</div>` : ''}
          <div class="preview-card-badges">
            ${skill.enabled ? '<span class="badge badge-enabled">已启用</span>' : '<span class="badge badge-disabled">已禁用</span>'}
            <span class="badge badge-scope-${skill.scope}">${skill.scope === 'global' ? '全局' : '项目'}</span>
            ${qualityBadge}
            <span class="badge ${sourceBadgeClass}">${sourceBadgeText}</span>
            <span class="badge badge-category">${skill.category}</span>
          </div>
        </div>
      </div>
      <div class="preview-card-desc">
        ${skill.desc_zh ? `<div class="desc-zh">${escapeHtml(skill.desc_zh)}</div>` : ''}
        <div class="desc-en">${escapeHtml(skill.description || '(无描述)')}</div>
      </div>
      <div class="preview-card-meta">
        <div class="meta-item">
          <div class="meta-label">质量分数</div>
          <div class="meta-value">${skill.quality_score}/100</div>
          <div class="quality-bar"><div class="quality-fill ${qualityClass}" style="width:${skill.quality_score}%"></div></div>
        </div>
        <div class="meta-item">
          <div class="meta-label">分类</div>
          <div class="meta-value">${CATEGORY_ICONS[skill.category] || '📦'} ${skill.category}</div>
        </div>
        <div class="meta-item">
          <div class="meta-label">标签</div>
          <div class="meta-value">${skill.tags.length ? skill.tags.map(t => `#${t}`).join(' ') : '无'}</div>
        </div>
        <div class="meta-item">
          <div class="meta-label">范围</div>
          <div class="meta-value">${skill.scope === 'global' ? '🌐 全局' : '📁 项目'}</div>
        </div>
      </div>
      <div class="preview-card-actions">
        <button class="action-btn primary" onclick="invokeSkillById('${skill.id}')">🚀 使用此 Skill</button>
        <button class="action-btn" onclick="copyToClipboard('${escapeHtml(skill.name)}')">📋 复制名称</button>
        <button class="preview-fav-btn ${fav ? 'active' : ''}" onclick="handleFavFromPreview('${skill.id}')">${fav ? '★ 已收藏' : '☆ 收藏'}</button>
      </div>
    </div>
  `;
}

function renderDetail(id) {
  const skill = state.data.skills.find(s => s.id === id);
  if (!skill) return;

  let html = '';

  const displayName = skill.name_zh || skill.name;
  const nameEn = skill.name_zh ? skill.name : '';

  html += `<div class="detail-header">
    <div class="detail-header-name">${escapeHtml(displayName)}</div>
    ${nameEn ? `<div class="detail-header-name-en">${escapeHtml(nameEn)}</div>` : ''}
  </div>`;

  if (skill.desc_zh) {
    html += `<div class="detail-section">
      <div class="detail-section-title">📝 功能描述</div>
      <div style="font-size:13px;color:var(--text-primary);line-height:1.6">${escapeHtml(skill.desc_zh)}</div>
    </div>`;
  }

  if (skill.quality_issues && skill.quality_issues.length) {
    html += `
      <div class="detail-section">
        <div class="detail-section-title">⚠️ 优化建议</div>
        <ul class="issues-list">
          ${skill.quality_issues.map(i => `<li>${escapeHtml(i)}</li>`).join('')}
        </ul>
      </div>
    `;
  }

  if (skill.tags && skill.tags.length) {
    html += `
      <div class="detail-section">
        <div class="detail-section-title">🏷️ 标签</div>
        <div class="tags-cloud">
          ${skill.tags.map(t => `<span class="tag-item">#${escapeHtml(t)}</span>`).join('')}
        </div>
      </div>
    `;
  }

  if (skill.keywords && skill.keywords.length) {
    html += `
      <div class="detail-section">
        <div class="detail-section-title">🔑 关键词</div>
        <div class="tags-cloud">
          ${skill.keywords.slice(0, 10).map(k => `<span class="keyword-item">${escapeHtml(k)}</span>`).join('')}
        </div>
      </div>
    `;
  }

  html += `
    <div class="detail-section">
      <div class="detail-section-title">📂 文件路径</div>
      <div class="detail-path-wrap">
        <div class="detail-path">${escapeHtml(skill.path)}</div>
        <button class="detail-copy-btn" onclick="copyToClipboard('${escapeHtml(skill.path)}')" title="复制路径">📋</button>
      </div>
    </div>
  `;

  document.getElementById('detailPanel').innerHTML = html;
}

function renderOverview() {
  if (!state.data) return;
  const skills = state.data.skills;
  const m = state.data.metadata;
  const total = skills.length;
  const enabled = skills.filter(s => s.enabled).length;
  const avgQuality = m.avg_quality || (total ? Math.round(skills.reduce((a, s) => a + s.quality_score, 0) / total) : 0);
  const categories = [...new Set(skills.map(s => s.category))];
  const catCount = categories.length;

  const byCategory = {};
  skills.forEach(s => {
    if (!byCategory[s.category]) byCategory[s.category] = [];
    byCategory[s.category].push(s);
  });
  const sortedCats = Object.entries(byCategory).sort((a, b) => b[1].length - a[1].length);

  const goodCount = skills.filter(s => s.quality_score >= 80).length;
  const mediumCount = skills.filter(s => s.quality_score >= 50 && s.quality_score < 80).length;
  const badCount = skills.filter(s => s.quality_score < 50).length;

  const presetCount = skills.filter(s => s.source === 'Trae预装').length;
  const customCount = skills.filter(s => s.source === '自定义').length;

  let html = '<div class="overview-panel">';

  html += '<div class="overview-stats" style="grid-template-columns:repeat(5,1fr)">';
  html += `<div class="overview-stat-card"><div class="overview-stat-value">${total}</div><div class="overview-stat-label">Skill 总数</div></div>`;
  html += `<div class="overview-stat-card"><div class="overview-stat-value" style="color:var(--color-secondary)">${enabled}</div><div class="overview-stat-label">已启用数</div></div>`;
  html += `<div class="overview-stat-card"><div class="overview-stat-value" style="color:var(--color-accent)">${avgQuality}</div><div class="overview-stat-label">平均质量分</div></div>`;
  html += `<div class="overview-stat-card"><div class="overview-stat-value" style="color:#7c3aed">${catCount}</div><div class="overview-stat-label">分类数</div></div>`;
  html += `<div class="overview-stat-card"><div class="overview-stat-value" style="font-size:16px">预装 ${presetCount} / 自定义 ${customCount}</div><div class="overview-stat-label">来源分布</div></div>`;
  html += '</div>';

  const favs = loadFavorites();
  const favSkills = favs.map(id => state.data.skills.find(s => s.id === id)).filter(Boolean).slice(0, 8);
  if (favSkills.length > 0) {
    html += `<div class="overview-section">⭐ 我的收藏</div>`;
    html += `<div class="overview-favorites">`;
    favSkills.forEach(s => {
      html += `<div class="overview-fav-item" data-id="${s.id}">
        <span class="overview-fav-name">${s.name_zh || s.name}</span>
        <span class="overview-fav-en">${s.name}</span>
      </div>`;
    });
    html += `</div>`;
  }

  const recentUsage = getRecentUsage(5);
  if (recentUsage.length > 0) {
    html += `<div class="overview-section">🕐 最近使用</div>`;
    html += `<div class="overview-recent">`;
    recentUsage.forEach(r => {
      const s = state.data.skills.find(sk => sk.id === r.id);
      if (!s) return;
      const timeStr = new Date(r.lastUsed).toLocaleString('zh-CN', { month:'numeric', day:'numeric', hour:'2-digit', minute:'2-digit' });
      html += `<div class="overview-recent-item" data-id="${s.id}">
        <span class="overview-recent-name">${s.name_zh || s.name}</span>
        <span class="overview-recent-time">${timeStr}</span>
      </div>`;
    });
    html += `</div>`;
  }

  html += '<div class="overview-section">📂 分类分布</div>';
  html += '<div class="overview-categories">';
  sortedCats.forEach(([cat, catSkills]) => {
    const pct = total ? Math.round(catSkills.length / total * 100) : 0;
    const icon = CATEGORY_ICONS[cat] || '📦';
    html += `<div class="overview-cat-card" data-category="${escapeHtml(cat)}">
      <div class="overview-cat-header">
        <span class="overview-cat-icon">${icon}</span>
        <span class="overview-cat-name">${escapeHtml(cat)}</span>
        <span class="overview-cat-count">${catSkills.length}</span>
      </div>
      <div class="overview-cat-bar"><div class="overview-cat-bar-fill" style="width:${pct}%"></div></div>
    </div>`;
  });
  html += '</div>';

  html += '<div class="overview-section">⭐ 质量分布</div>';
  html += '<div class="overview-quality">';
  const goodPct = total ? Math.round(goodCount / total * 100) : 0;
  const medPct = total ? Math.round(mediumCount / total * 100) : 0;
  const badPct = total ? Math.round(badCount / total * 100) : 0;
  html += `<div class="overview-quality-card"><div class="overview-quality-value" style="color:var(--color-secondary)">${goodCount}</div><div class="overview-quality-label">优质 (≥80)</div><div class="overview-quality-pct">${goodPct}%</div></div>`;
  html += `<div class="overview-quality-card"><div class="overview-quality-value" style="color:var(--color-accent)">${mediumCount}</div><div class="overview-quality-label">一般 (50-79)</div><div class="overview-quality-pct">${medPct}%</div></div>`;
  html += `<div class="overview-quality-card"><div class="overview-quality-value" style="color:var(--color-danger)">${badCount}</div><div class="overview-quality-label">待优化 (<50)</div><div class="overview-quality-pct">${badPct}%</div></div>`;
  html += '</div>';

  if (m.scan_time) {
    html += `<div class="overview-scan-time">最近扫描: ${escapeHtml(m.scan_time)}</div>`;
  }

  html += '</div>';

  document.getElementById('previewPanel').innerHTML = html;

  document.querySelectorAll('.overview-cat-card').forEach(card => {
    card.addEventListener('click', () => {
      const cat = card.dataset.category;
      state.expanded.add(cat);
      const firstSkill = state.data.skills.find(s => s.category === cat);
      if (firstSkill) {
        selectSkill(firstSkill.id);
      }
      renderTree();
    });
  });

  document.querySelectorAll('.overview-fav-item').forEach(item => {
    item.addEventListener('click', () => {
      const id = item.dataset.id;
      const skill = state.data.skills.find(s => s.id === id);
      if (skill) {
        state.expanded.add(skill.category);
        selectSkill(id);
        renderTree();
      }
    });
  });

  document.querySelectorAll('.overview-recent-item').forEach(item => {
    item.addEventListener('click', () => {
      const id = item.dataset.id;
      const skill = state.data.skills.find(s => s.id === id);
      if (skill) {
        state.expanded.add(skill.category);
        selectSkill(id);
        renderTree();
      }
    });
  });
}

function applyFilter() {
  const q = state.filter.search.toLowerCase().trim();

  if (q) {
    const categories = [...new Set(state.data.skills.map(s => s.category))];
    categories.forEach(cat => {
      const catSkills = state.data.skills.filter(s => s.category === cat);
      const hasMatch = catSkills.some(s => isSkillMatch(s, q));
      if (hasMatch) {
        state.expanded.add(cat);
      }
    });
    const matchCount = state.data.skills.filter(s => isSkillMatch(s, q)).length;
    document.getElementById('searchStats').textContent = `${matchCount} / ${state.data.skills.length}`;
  } else {
    document.getElementById('searchStats').textContent = `${state.data.skills.length} / ${state.data.skills.length}`;
  }

  renderTree();
  if (state.viewMode === 'treemap') renderTreemap();
  if (state.viewMode === 'graph') drawGraph();
}

function isSkillMatch(s, q) {
  const hay = `${s.name} ${s.name_zh || ''} ${s.desc_zh || ''} ${s.description || ''} ${(s.tags || []).join(' ')} ${(s.keywords || []).join(' ')} ${s.source || ''}`.toLowerCase();
  return hay.includes(q);
}

function searchRelevance(s, q) {
  const qlower = q.toLowerCase();
  let score = 0;
  const name = s.name.toLowerCase();
  const nameZh = (s.name_zh || '').toLowerCase();
  const descZh = (s.desc_zh || '').toLowerCase();
  const desc = (s.description || '').toLowerCase();
  const tags = (s.tags || []).join(' ').toLowerCase();
  const keywords = (s.keywords || []).join(' ').toLowerCase();

  if (name === qlower) score += 100;
  else if (name.includes(qlower)) score += 80;
  if (nameZh.includes(qlower)) score += 90;
  if (descZh.includes(qlower)) score += 70;
  if (desc.includes(qlower)) score += 60;
  if (tags.includes(qlower)) score += 40;
  if (keywords.includes(qlower)) score += 20;
  return score;
}

function getMatchSource(s, q) {
  const qlower = q.toLowerCase();
  const name = s.name.toLowerCase();
  const nameZh = (s.name_zh || '').toLowerCase();
  const descZh = (s.desc_zh || '').toLowerCase();
  const desc = (s.description || '').toLowerCase();
  const tags = (s.tags || []).join(' ').toLowerCase();

  if (name.includes(qlower)) return '名称';
  if (nameZh.includes(qlower)) return '中文名';
  if (descZh.includes(qlower)) return '功能描述';
  if (desc.includes(qlower)) return '描述';
  if (tags.includes(qlower)) return '标签';
  return '关键词';
}

function highlightIfMatch(text, q) {
  if (!q) return text;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return text;
  return text.slice(0, idx) +
    `<span class="highlight-match">${text.slice(idx, idx + q.length)}</span>` +
    text.slice(idx + q.length);
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function truncate(str, n) { return str.length > n ? str.slice(0, n) + '…' : str; }

function invokeSkillById(id) {
  const skill = state.data.skills.find(s => s.id === id);
  if (skill) invokeSkill(skill);
}

function handleFavFromPreview(id) {
  toggleFavorite(id);
  renderPreview(state.selected);
  renderTree();
  renderTreemap();
}

function invokeSkill(skill) {
  const cmd = `使用 ${skill.name} skill`;
  navigator.clipboard.writeText(cmd).then(() => {
    toast(`✅ 已复制: ${cmd}\n粘贴到对话中即可`, 'success');
  }).catch(() => {
    prompt('复制此指令到对话输入框：', cmd);
  });
}

function copyToClipboard(text) {
  navigator.clipboard.writeText(text).then(() => {
    toast(`✅ 已复制: ${text}`, 'success');
  });
}

const searchInput = document.getElementById('searchInput');
let searchTimer;
searchInput.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    state.filter.search = searchInput.value;
    applyFilter();
  }, 150);
});

document.getElementById('btnReport').onclick = showReport;
document.getElementById('reportClose').onclick = () => {
  document.getElementById('reportOverlay').classList.remove('active');
};

document.querySelectorAll('#sourceFilter .source-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#sourceFilter .source-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.filter.source = btn.dataset.source;
    applyFilter();
  });
});

function showReport() {
  if (!state.data) return;
  const m = state.data.metadata;
  const skills = state.data.skills;
  const issues = skills.filter(s => s.quality_issues && s.quality_issues.length);
  const lowQuality = skills.filter(s => s.quality_score < 50);
  const noDesc = skills.filter(s => !s.description);
  const dups = state.data.duplicates || [];

  let html = `
    <div class="report-stat-grid">
      <div class="report-stat"><div class="report-stat-value">${m.total}</div><div class="report-stat-label">总数</div></div>
      <div class="report-stat"><div class="report-stat-value" style="color:var(--color-secondary)">${m.enabled}</div><div class="report-stat-label">已启用</div></div>
      <div class="report-stat"><div class="report-stat-value" style="color:var(--text-muted)">${m.disabled}</div><div class="report-stat-label">已禁用</div></div>
      <div class="report-stat"><div class="report-stat-value" style="color:var(--color-accent)">${m.avg_quality}</div><div class="report-stat-label">平均质量分</div></div>
    </div>
  `;

  if (dups.length) {
    html += `<div class="detail-section"><div class="detail-section-title">⚠️ 可能的重复 Skill (${dups.length})</div>` +
      dups.map(d => `<div class="report-item"><b>${escapeHtml(d.skills.join(' ↔ '))}</b> <small style="color:var(--text-muted)">(${d.type})</small></div>`).join('') +
      `</div>`;
  }
  if (noDesc.length) {
    html += `<div class="detail-section"><div class="detail-section-title">❌ 缺少 description (${noDesc.length})</div>` +
      noDesc.map(s => `<div class="report-item">${escapeHtml(s.name)}</div>`).join('') +
      `</div>`;
  }
  if (lowQuality.length) {
    html += `<div class="detail-section"><div class="detail-section-title">🔧 需要优化 (${lowQuality.length})</div>` +
      lowQuality.map(s => `<div class="report-item" style="display:flex;justify-content:space-between"><span>${escapeHtml(s.name)} <small style="color:var(--text-muted)">[${s.quality_score}分]</small></span><small style="color:#b45309">${s.quality_issues.join('; ')}</small></div>`).join('') +
      `</div>`;
  }
  if (!issues.length && !dups.length) {
    html += `<div style="text-align:center;padding:40px;color:var(--color-secondary)">🎉 所有 Skill 健康度良好！</div>`;
  }

  document.getElementById('reportContent').innerHTML = html;
  document.getElementById('reportOverlay').classList.add('active');
}

document.getElementById('shortcutsClose').onclick = () => {
  document.getElementById('shortcutsOverlay').classList.remove('active');
};

function showShortcutsHelp() {
  const shortcuts = [
    ['Ctrl/Cmd + K', '聚焦搜索框'],
    ['Ctrl/Cmd + 1~9', '调用排序第 N 的 Skill'],
    ['Escape', '关闭弹窗 / 清空搜索'],
    ['?', '显示快捷键帮助'],
    ['↑ / ↓', '在树中上下导航'],
    ['Enter', '选中当前 Skill'],
    ['Space', '展开/折叠分类'],
  ];
  document.getElementById('shortcutsGrid').innerHTML = shortcuts
    .map(([k, d]) => `<div class="shortcuts-kbd">${k}</div><div class="shortcuts-desc">${d}</div>`)
    .join('');
  document.getElementById('shortcutsOverlay').classList.add('active');
}

window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault();
    searchInput.focus();
    searchInput.select();
    return;
  }
  if ((e.ctrlKey || e.metaKey) && /^[1-9]$/.test(e.key)) {
    e.preventDefault();
    const idx = parseInt(e.key) - 1;
    if (state.filtered[idx]) {
      invokeSkill(state.filtered[idx]);
    }
    return;
  }
  if (e.key === 'Escape') {
    const shortcutsOverlay = document.getElementById('shortcutsOverlay');
    const reportOverlay = document.getElementById('reportOverlay');
    if (shortcutsOverlay.classList.contains('active')) {
      shortcutsOverlay.classList.remove('active');
    } else if (reportOverlay.classList.contains('active')) {
      reportOverlay.classList.remove('active');
    } else if (searchInput.value) {
      searchInput.value = '';
      state.filter.search = '';
      applyFilter();
    } else {
      state.selected = null;
      renderTree();
      renderTreemap();
      renderOverview();
      document.getElementById('detailPanel').innerHTML = `
        <div class="detail-empty">
          <div style="font-size:48px;margin-bottom:12px;opacity:0.3">📋</div>
          <div>选择一个 Skill 查看详细信息</div>
        </div>
      `;
    }
    return;
  }
  if (e.key === '?' && !e.ctrlKey && !e.metaKey && document.activeElement !== searchInput) {
    showShortcutsHelp();
    return;
  }
});

function toast(msg, type = 'info') {
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => {
    t.classList.add('hiding');
    setTimeout(() => t.remove(), 300);
  }, 2700);
}

function isMobile() {
  return window.innerWidth <= 768;
}

function switchMobileTab(tab) {
  if (!isMobile()) return;
  const treePanel = document.getElementById('treePanel');
  const previewPanel = document.getElementById('previewPanel');
  const detailPanel = document.getElementById('detailPanel');

  treePanel.classList.toggle('mobile-hidden', tab !== 'tree');
  previewPanel.classList.toggle('mobile-active', tab === 'overview' || tab === 'favorites');
  detailPanel.classList.toggle('mobile-active', tab === 'detail');

  if (tab === 'tree') {
    treePanel.classList.remove('mobile-hidden');
  }
  if (tab === 'overview' || tab === 'favorites') {
    renderOverview();
  }
  if (tab === 'favorites') {
    state.filter.source = 'favorites';
    applyFilter();
    renderOverview();
  }
  if (tab === 'detail' && state.selected) {
    previewPanel.classList.add('mobile-active');
    detailPanel.classList.add('mobile-active');
  }

  document.querySelectorAll('.mobile-tab').forEach(t => {
    t.classList.toggle('active', t.dataset.tab === tab);
  });
}

document.querySelectorAll('.mobile-tab').forEach(tab => {
  tab.addEventListener('click', () => switchMobileTab(tab.dataset.tab));
});

const graphCanvas = document.getElementById('graphCanvas');
graphCanvas.addEventListener('wheel', onGraphWheel, { passive: false });
graphCanvas.addEventListener('mousedown', onGraphMouseDown);
graphCanvas.addEventListener('mousemove', onGraphMouseMove);
graphCanvas.addEventListener('mouseup', onGraphMouseUp);
graphCanvas.addEventListener('mouseleave', () => { graph.isDragging = false; document.getElementById('graphTooltip').classList.remove('visible'); });
graphCanvas.addEventListener('click', onGraphClick);

document.querySelectorAll('.view-btn').forEach(btn => {
  btn.addEventListener('click', () => switchView(btn.dataset.view));
});

window.addEventListener('resize', () => {
  if (state.viewMode === 'treemap') {
    renderTreemap();
  } else if (state.viewMode === 'graph') {
    resizeGraphCanvas();
    computeGraphLayout();
    drawGraph();
  }
});

loadData();
