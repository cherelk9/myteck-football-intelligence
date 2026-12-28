#!/usr/bin/env python3
"""Low-noise HTTP health monitor for a deployed Render service.

This is an observer, not a keep-alive mechanism. Run it from an external
monitoring environment or manually; do not add it to the web service start
command. A process inside a sleeping free web service cannot reliably wake
that same service.
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone
from typing import Any


def check(url: str, timeout: float) -> dict[str, Any]:
    started = time.monotonic()
    request = urllib.request.Request(
        url,
        headers={"User-Agent": "Myteck-Render-Monitor/1.0", "Accept": "application/json"},
        method="GET",
    )
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            status = response.status
            result = {
                "ok": 200 <= status < 400,
                "status": status,
                "latency_ms": round((time.monotonic() - started) * 1000),
            }
    except urllib.error.HTTPError as exc:
        result = {
            "ok": False,
            "status": exc.code,
            "error": str(exc.reason),
            "latency_ms": round((time.monotonic() - started) * 1000),
        }
    except (urllib.error.URLError, TimeoutError, OSError) as exc:
        result = {
            "ok": False,
            "error": str(exc),
            "latency_ms": round((time.monotonic() - started) * 1000),
        }

    result["checked_at"] = datetime.now(timezone.utc).isoformat()
    result["url"] = url
    print(json.dumps(result, ensure_ascii=False), flush=True)
    return result


def main() -> int:
    parser = argparse.ArgumentParser(description="Monitor a Render service health URL.")
    parser.add_argument(
        "--url",
        default=os.getenv("RENDER_HEALTH_URL"),
        help="Public health URL (or set RENDER_HEALTH_URL).",
    )
    parser.add_argument("--timeout", type=float, default=10.0)
    parser.add_argument(
        "--watch",
        action="store_true",
        help="Repeat checks. Default interval is 30 minutes; this does not prevent sleep.",
    )
    parser.add_argument("--interval", type=int, default=1800, help="Seconds between checks (minimum 60).")
    args = parser.parse_args()

    if not args.url:
        parser.error("provide --url or set RENDER_HEALTH_URL")
    if args.timeout <= 0:
        parser.error("--timeout must be positive")
    if args.interval < 60:
        parser.error("--interval must be at least 60 seconds")

    while True:
        result = check(args.url, args.timeout)
        if not args.watch:
            return 0 if result["ok"] else 1
        time.sleep(args.interval)


if __name__ == "__main__":
    sys.exit(main())
