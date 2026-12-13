"""Static server for the mirrored RetroSpace build, with SPA history fallback.

Serves mirror/ on 0.0.0.0:4173 so the chat preview can reach it. Unknown
extension-less paths fall back to index.html, matching how the live Vercel
deployment handles client-side routes.
"""

import http.server
import os
import posixpath
import socketserver
import urllib.parse

ROOT = os.path.dirname(os.path.abspath(__file__))
PORT = int(os.environ.get("PORT", "3000"))


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def _maybe_spa_fallback(self):
        path = urllib.parse.urlparse(self.path).path
        target = self.translate_path(path)
        exists = os.path.exists(target)
        if not exists and not posixpath.splitext(path)[1]:
            self.path = "/index.html"

    def do_GET(self):
        self._maybe_spa_fallback()
        return super().do_GET()

    def do_HEAD(self):
        self._maybe_spa_fallback()
        return super().do_HEAD()

    def log_message(self, fmt, *args):
        pass


class Server(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True


if __name__ == "__main__":
    with Server(("0.0.0.0", PORT), Handler) as httpd:
        httpd.serve_forever()
