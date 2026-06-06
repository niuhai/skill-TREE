@echo off
chcp 65001 >nul
echo ====================================
echo   Skill Tree - 快速启动
echo ====================================
echo.

REM 检查 Python
where python >nul 2>&1
if errorlevel 1 (
    echo [错误] 未检测到 Python，请先安装 Python 3.7+
    echo 下载地址: https://www.python.org/downloads/
    pause
    exit /b 1
)

echo [1/2] 正在扫描本地 Skill 目录...
python scan.py
if errorlevel 1 (
    echo [错误] 扫描失败
    pause
    exit /b 1
)

echo.
echo [2/2] 启动 Web 可视化服务（端口 7890）...
echo 浏览器将自动打开 http://localhost:7890
echo 按 Ctrl+C 停止服务
echo.
python server.py
pause
