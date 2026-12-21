#!/usr/bin/env python3
"""Time the local Compose stack, including build, migrations and demo data."""
import json
import os
from pathlib import Path
import socket
import subprocess
import time
from urllib.error import URLError
from urllib.request import urlopen
import uuid

ROOT = Path(__file__).resolve().parents[1]
PROJECT = "jeb-startup-" + uuid.uuid4().hex[:10]


def free_port():
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        return sock.getsockname()[1]


api_port, web_port = free_port(), free_port()
while api_port == web_port:
    web_port = free_port()
api = f"http://127.0.0.1:{api_port}"
web = f"http://127.0.0.1:{web_port}"

# Only change host bindings and disable developer credentials and remote imports.
override = f"""
services:
  db:
    ports: !reset []
  backend:
    env_file: !reset []
    ports: !override ["127.0.0.1:{api_port}:8000"]
  frontend:
    ports: !override ["127.0.0.1:{web_port}:5173"]
"""


def compose(*args, **options):
    return subprocess.run(
        ["docker", "compose", "-p", PROJECT, "-f", "docker-compose.yml", "-f", "-", *args],
        cwd=ROOT, input=override, text=True, check=True,
        env=dict(os.environ, BACKEND_PORT=str(api_port), FRONTEND_PORT=str(web_port),
                 JEB_IMPORT_ON_START="false", JEB_INCUBATOR_GROUP_TOKEN=""),
        **options,
    )


def wait_for(url, deadline):
    while time.monotonic() < deadline:
        try:
            with urlopen(url, timeout=2) as response:
                if response.status == 200:
                    return response.read()
        except (URLError, TimeoutError, OSError):
            pass
        time.sleep(0.5)
    raise SystemExit(f"Timeout: {url}")


try:
    start = time.monotonic()
    compose("up", "--build", "-d", timeout=300)
    wait_for(api + "/up", start + 300)
    catalog = json.loads(wait_for(api + "/api/jeb/startups", start + 300))
    if len(catalog["data"]) != 10 or b'id="root"' not in wait_for(web, start + 300):
        raise SystemExit("Expected 10 demo startups and the React entry page")
    elapsed = time.monotonic() - start
    print(f"Compose + PostgreSQL + catalog + Vite: {elapsed:.2f} s (limit 300 s)", flush=True)
    if elapsed > 300:
        raise SystemExit(1)

    # Recreate the API process with the existing database. No build in this timer.
    compose("stop", "backend")
    start = time.monotonic()
    compose("start", "backend", timeout=60)
    wait_for(api + "/up", start + 60)
    elapsed = time.monotonic() - start
    print(f"Local backend start → /up: {elapsed:.2f} s (limit 60 s)", flush=True)
    if elapsed > 60:
        raise SystemExit(1)

    # Exercise the optional demo setup twice without printing credentials.
    for _ in range(2):
        compose("exec", "-T", "backend", "php", "artisan", "db:seed",
                "--class=DemoAccountsSeeder", stdout=subprocess.DEVNULL)
    users = json.loads(wait_for(api + "/api/jeb/users", time.monotonic() + 5))
    if sorted(u["role"] for u in users) != ["admin", "founder", "investor"]:
        raise SystemExit("Expected one demo account per role")
    print("Demo accounts and repeat startup OK")
finally:
    compose("down", "--volumes", "--timeout", "2")
