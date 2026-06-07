"""
main.py — Copper Intelligence v2
Full automation loop: Trend Watch → Research → Write → Promote
"""

import sys, logging
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).parent.parent
LOG_FILE = ROOT / "data" / "automation.log"
logging.basicConfig(level=logging.INFO, format="%(asctime)s | %(message)s", datefmt="%Y-%m-%d %H:%M")

def log(msg):
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M")
    with open(LOG_FILE, "a") as f:
        f.write(f"{timestamp} | MAIN | {msg}\n")
    logging.info(msg)

def run():
    log("=" * 55)
    log("COPPER INTELLIGENCE v2 — Engine Starting")
    log("=" * 55)

    errors = []

    steps = [
        ("Trend Watcher", "trend_watcher", "run"),
        ("Researcher", "researcher", "run"),
        ("Writer", "writer", "run"),
        ("Social Promoter", "social_promoter", "run"),
    ]

    for name, module, func in steps:
        try:
            log(f"→ Running {name}...")
            mod = __import__(module)
            getattr(mod, func)()
            log(f"✓ {name} complete")
        except Exception as e:
            msg = f"✗ {name} failed: {e}"
            log(msg)
            errors.append(msg)

    log("=" * 55)
    if errors:
        log(f"Engine finished with {len(errors)} error(s):")
        for e in errors:
            log(f"  {e}")
        sys.exit(1)
    else:
        log("All steps passed. Engine run complete ✓")
        log("=" * 55)

if __name__ == "__main__":
    run()
