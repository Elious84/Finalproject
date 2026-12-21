"""Local presentation server. Only fixed, isolated test commands are exposed."""
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import threading

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "presentation"
PAGE = OUT / "tests.html"
SUITES = ("endpoints", "security", "domains", "pbt", "integration", "coverage", "e2e", "startup", "performance")
LOCK = threading.Lock()


def parse(suite, output):
    """Require the runner's success summary as well as its exit status."""
    def capture(pattern):
        match = re.search(pattern, output, re.M)
        if not match:
            raise ValueError("Missing test summary for " + suite)
        return match[1]

    if suite == "performance":
        return dict(p95=capture(r"phase:warm.*p\(95\)=([\d.]+\w+)"),
                    requests=int(capture(r"checks_total\.+:\s+(\d+)")),
                    success=capture(r"checks_succeeded\.+:\s+([\d.]+%)"))
    if suite == "startup":
        return dict(stack=capture(r"Vite: ([\d.]+) s"), health=capture(r"/up: ([\d.]+) s"))
    if suite == "e2e":
        rows = re.findall(r"✓\s+\d+ .*? › (.+?) \([\d.]+m?s\)", output)
        total = int(capture(r"^\s*(\d+) passed"))
        result = {}
    else:
        total = int(capture(r"^OK \((\d+) tests?,"))
        rows = re.findall(r"^ ✔ (.+)$", output, re.M)
        result = dict(assertions=int(capture(r"^OK \(\d+ tests?, (\d+) assertions?")))
        if suite == "coverage":
            result["percent"] = capture(r"Controllers \+ Services: .*?\(([\d.]+%)\)")
            result["controllers"] = capture(r"/Http/Controllers/: .*?\(([\d.]+%)\)")
            result["services"] = capture(r"/Services/: .*?\(([\d.]+%)\)")
    if not total or total != len(rows):
        raise ValueError(f"{suite}: {len(rows)} named cases for {total} tests")
    return dict(result, count=total, rows=rows)


def run(suite):
    cmd = ["./scripts/check-startup.py"] if suite == "startup" else ["./scripts/test", suite]
    print("$", *cmd, flush=True)
    proc = subprocess.run(cmd, cwd=ROOT, env=dict(os.environ, JEB_PREBUILT="1"),
                          stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    if proc.returncode:
        print(proc.stdout, flush=True)
        return {"error": f"Exit {proc.returncode}. See terminal for runner output."}, ""
    try:
        result = parse(suite, proc.stdout)
    except ValueError as exc:
        print(proc.stdout, exc, flush=True)
        return {"error": str(exc)}, ""
    result["time"] = datetime.now().astimezone().isoformat(timespec="seconds")
    print("OK", suite, result.get("count", ""), flush=True)
    log = proc.stdout.strip()
    if suite == "startup":
        log = "\n".join(line for line in log.splitlines() if line.startswith(("Compose +", "Local backend", "Demo accounts")))
    elif suite in ("e2e", "performance"):
        marker = "Running " if suite == "e2e" else "THRESHOLDS"
        if marker in log:
            log = log[log.index(marker):]
    else:
        log = log[log.index("PHPUnit "):]
    clean_log = "\n".join(line.rstrip() for line in log.strip().splitlines())
    return result, "$ " + " ".join(cmd) + "\n" + clean_log


class Handler(BaseHTTPRequestHandler):
    def send(self, body, content_type):
        self.send_response(200)
        self.send_header("Content-Type", content_type + "; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path == "/":
            page = PAGE.read_bytes().replace(b"<body>", b'<body data-live="true">', 1)
            self.send(page, "text/html")
        else:
            self.send_error(404)

    def do_POST(self):
        if (self.headers.get("Origin") != self.server.origin
                or self.headers.get("Host") != self.server.origin.split("//")[1]
                or self.headers.get("X-JEB-Demo") != "run"):
            return self.send_error(403)
        suite = self.path.removeprefix("/run/")
        if self.path != "/run/" + suite or suite not in SUITES:
            return self.send_error(404)
        if not LOCK.acquire(blocking=False):
            return self.send_error(409)
        try:
            result, _ = run(suite)
            self.send(json.dumps(result).encode(), "application/json")
        finally:
            LOCK.release()


def embed_results(results):
    """Keep the offline demo portable and prevent data from closing the script tag."""
    start = '<script id="results" type="application/json">'
    prefix, tag, rest = PAGE.read_text().partition(start)
    _, close, suffix = rest.partition("</script>")
    if not tag or not close:
        raise ValueError("Missing results section in tests.html")
    data = json.dumps(results, indent=2, ensure_ascii=False).replace("<", r"\u003c")
    temporary = PAGE.with_suffix(".tmp")
    temporary.write_text(prefix + tag + data + close + suffix)
    temporary.replace(PAGE)


def record():
    results, logs = {}, []
    for suite in SUITES:
        result, log = run(suite)
        if "error" in result:
            raise SystemExit(result["error"])
        results[suite] = result
        if suite in ("coverage", "e2e", "startup", "performance"):
            logs.append(log)
    embed_results(results)
    (OUT / "verification.txt").write_text(results["coverage"]["time"] + "\n\n" + "\n\n".join(logs) + "\n")


if __name__ == "__main__":
    print("Préparation des images de test…", flush=True)
    subprocess.run(["docker", "compose", "--progress", "quiet", "-p", "jeb-demo", "-f", "compose.test.yaml",
                    "build", "--quiet", "phpunit", "api", "web", "e2e"], cwd=ROOT, check=True)
    if sys.argv[1] == "report":
        record()
    else:
        with ThreadingHTTPServer(("127.0.0.1", 8765), Handler) as server:
            server.origin = "http://127.0.0.1:8765"
            print("Démonstration ouverte sur", server.origin, "· Ctrl+C pour quitter", flush=True)
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                pass
