# Servidor local del montaje (solo este equipo). Entrega el video por tramos para poder adelantarlo.
import http.server, os, re, sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))

class H(http.server.SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def end_headers(self):
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()
    def do_GET(self):
        m = re.fullmatch(r'bytes=(\d+)-(\d*)', self.headers.get('Range', ''))
        p = self.translate_path(self.path)
        if not m or not os.path.isfile(p):
            return super().do_GET()
        n = os.path.getsize(p); a = int(m[1]); b = min(int(m[2]) if m[2] else n - 1, n - 1)
        if a >= n:
            self.send_response(416); self.send_header('Content-Range', f'bytes */{n}'); self.send_header('Content-Length', '0'); self.end_headers(); return
        self.send_response(206)
        self.send_header('Content-Type', self.guess_type(p)); self.send_header('Content-Range', f'bytes {a}-{b}/{n}'); self.send_header('Content-Length', str(b - a + 1)); self.end_headers()
        try:
            with open(p, 'rb') as f:
                f.seek(a); q = b - a + 1
                while q > 0:
                    d = f.read(min(262144, q))
                    if not d: break
                    self.wfile.write(d); q -= len(d)
        except (ConnectionError, OSError):
            self.close_connection = True
    def log_message(self, *a): pass

puerto = int(sys.argv[1]) if len(sys.argv) > 1 else 8801
print(f'Montaje de Uvula en http://127.0.0.1:{puerto}/montaje.html  (cierra esta ventana para apagarlo)')
http.server.ThreadingHTTPServer(('127.0.0.1', puerto), H).serve_forever()
