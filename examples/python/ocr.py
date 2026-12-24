"""Make a scanned Hindi + English PDF searchable, then read its text back.

Usage: BIGPDF_API_KEY=bk_test_... python ocr.py scan.pdf
Needs: pip install requests
"""
import json
import os
import sys

import requests

sys.stdout.reconfigure(encoding="utf-8")  # Hindi text on any console

API = os.environ.get("BIGPDF_API_URL", "https://api.bigpdftools.com")
session = requests.Session()
session.headers["Authorization"] = f"Bearer {os.environ['BIGPDF_API_KEY']}"


def run(tool, path, params=None):
    """Create a job and wait until it finishes."""
    with open(path, "rb") as f:
        res = session.post(
            f"{API}/v1/jobs",
            params={"wait": 60},
            data={"tool": tool, "params": json.dumps(params or {})},
            files={"files": (os.path.basename(path), f, "application/pdf")},
        )
    res.raise_for_status()
    job = res.json()
    while job["status"] in ("queued", "processing"):
        job = session.get(f"{API}/v1/jobs/{job['id']}", params={"wait": 30}).json()
    if job["status"] != "succeeded":
        sys.exit(f"Job {job['id']} failed: {job['error']['message']}")
    return session.get(API + job["result"]["download_url"]).content


scan = sys.argv[1] if len(sys.argv) > 1 else "scan.pdf"
out = scan[:-4] + "-searchable.pdf"

# 1. Add an invisible text layer. The pages look exactly as before.
with open(out, "wb") as f:
    f.write(run("ocr-pdf", scan, {"language": "eng+hin"}))
print(f"Saved {out}")

# 2. Read the text back, in reading order, for search or an LLM.
print(run("pdf-to-text", out).decode("utf-8"))
