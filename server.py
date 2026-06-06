"""
Skill Tree 本地 HTTP 服务
启动 Web 可视化界面，端口 7890
"""
import http.server
import socketserver
import webbrowser
import threading
import json
import os
from pathlib import Path

ROOT = Path(__file__).parent

config_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "config.json")
config = {}
if os.path.exists(config_path):
    with open(config_path, 'r', encoding='utf-8') as f:
        config = json.load(f)

PORT = config.get("port", 7890)


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self):
        if self.path == '/api/skills':
            skill_data_path = ROOT / "skill-data.json"
            if skill_data_path.exists():
                with open(skill_data_path, 'r', encoding='utf-8') as f:
                    data = f.read()
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(data.encode('utf-8'))
            else:
                self.send_response(404)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(b'{"error":"skill-data.json not found"}')
        elif self.path == '/api/config':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            frontend_config = {
                "theme": config.get("theme", {"primary": "#3b82f6"})
            }
            self.wfile.write(json.dumps(frontend_config).encode('utf-8'))
        else:
            super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        self.send_header("Access-Control-Allow-Origin", "*")
        super().end_headers()

    def guess_type(self, path):
        if path.endswith('.js'):
            return 'application/javascript'
        if path.endswith('.css'):
            return 'text/css'
        return super().guess_type(path)

    def log_message(self, format, *args):
        print(f"  [{self.command}] {self.path}")


def open_browser():
    """延迟 1.5 秒打开浏览器，确保服务已启动"""
    import time
    time.sleep(1.5)
    webbrowser.open(f"http://localhost:{PORT}")


class ReusableTCPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    allow_reuse_address = True
    daemon_threads = True


def main():
    import sys
    import io

    if sys.platform == "win32":
        sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")
        sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding="utf-8", errors="replace")

    print("🌳 Skill Tree 可视化服务")
    print("=" * 50)
    print(f"📂 项目目录: {ROOT}")
    print(f"🌐 访问地址: http://localhost:{PORT}")
    print(f"⏹️  停止服务: Ctrl+C")
    print()

    threading.Thread(target=open_browser, daemon=True).start()

    try:
        with ReusableTCPServer(("", PORT), Handler) as httpd:
            print(f"✅ 服务已启动（端口 {PORT}）")
            httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n👋 服务已停止")
    except OSError as e:
        if "10048" in str(e) or "Address already in use" in str(e):
            print(f"⚠️  端口 {PORT} 已被占用")
            print(f"   请执行: netstat -ano | findstr :{PORT}")
            print(f"   然后: taskkill /PID <PID> /F")
        else:
            raise


if __name__ == "__main__":
    main()
