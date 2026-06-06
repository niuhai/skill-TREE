#!/bin/bash
echo "===================================="
echo "  Skill Tree - 快速启动"
echo "===================================="
echo ""

if ! command -v python3 &> /dev/null && ! command -v python &> /dev/null; then
    echo "[错误] 未检测到 Python，请先安装 Python 3.7+"
    exit 1
fi

PY=$(command -v python3 || command -v python)

echo "[1/2] 正在扫描本地 Skill 目录..."
$PY scan.py

echo ""
echo "[2/2] 启动 Web 可视化服务（端口 7890）..."
echo "浏览器将自动打开 http://localhost:7890"
echo "按 Ctrl+C 停止服务"
echo ""
$PY server.py
