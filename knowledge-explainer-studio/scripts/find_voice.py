#!/usr/bin/env python3
"""Query MiniMax /v1/get_voice to search system or custom voice_ids by keyword."""
import json
import os
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
env_path = ROOT / ".env"
if env_path.exists():
    for raw in env_path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if line and not line.startswith("#") and "=" in line:
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))

api_key = os.environ.get("MINIMAX_API_KEY", "").strip()
if not api_key:
    sys.exit("MINIMAX_API_KEY is not set in .env")

api_url = os.environ.get("MINIMAX_API_URL", "https://api.minimaxi.com/v1/t2a_v2")
base = api_url.split("/v1/")[0]
url = f"{base}/v1/get_voice"

req = urllib.request.Request(
    url,
    data=json.dumps({"voice_type": "all"}).encode("utf-8"),
    headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
    method="POST",
)
with urllib.request.urlopen(req, timeout=30) as resp:
    data = json.loads(resp.read().decode("utf-8"))

kw = sys.argv[1].lower() if len(sys.argv) > 1 else ""
for bucket in ("system_voice", "voice_cloning", "voice_generation"):
    for item in data.get(bucket) or []:
        text = json.dumps(item, ensure_ascii=False).lower()
        if not kw or kw in text:
            print(f"[{bucket}] {item.get('voice_id')} | {item.get('voice_name')} | {item.get('description', '')}")
