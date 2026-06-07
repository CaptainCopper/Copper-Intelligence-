"""
researcher.py — Copper Intelligence v2
Adds new tools to the database from a curated queue.
Extend the RESEARCH_QUEUE to grow the site.
"""

import json, logging
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).parent.parent
DATA_DIR = ROOT / "src" / "data"
LOG_FILE = DATA_DIR / "automation.log"
PRODUCTS_FILE = DATA_DIR / "products.json"

logging.basicConfig(level=logging.INFO, format="%(asctime)s | %(message)s", datefmt="%Y-%m-%d %H:%M")

def log(msg):
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M")
    with open(LOG_FILE, "a") as f:
        f.write(f"{timestamp} | RESEARCHER | {msg}\n")
    logging.info(msg)

# ── Add new tools here to grow the site ────────────────────────────────────
# Copy the format below exactly. The writer will auto-generate a full review.
RESEARCH_QUEUE = [
    {
        "id": "perplexity-pro",
        "name": "Perplexity Pro",
        "company": "Perplexity AI",
        "tagline": "The AI search engine that cites its sources — pro tier unlocks everything",
        "category": "AI Search & Research",
        "tags": ["trending"],
        "price_from": "$20/mo",
        "price_paid": "$20/mo",
        "commission": "Referral programme",
        "affiliate_url": "YOUR_PERPLEXITY_PRO_AFFILIATE_LINK_HERE",
        "direct_url": "https://perplexity.ai",
        "rating": 4.7,
        "review_count": 5821,
        "best_for": "Researchers, students, professionals who need sourced answers",
        "pros": ["Every answer cited", "Real-time web search", "File upload analysis", "API access"],
        "cons": ["Still not as creative as ChatGPT", "Pro tier required for best features"],
        "launched": "2022-08",
        "trending": True,
        "featured": False,
        "new_release": False,
        "affiliate_program": "https://perplexity.ai/referral"
    },
]

def load_products():
    if PRODUCTS_FILE.exists():
        with open(PRODUCTS_FILE) as f:
            return json.load(f)
    return []

def save_products(products):
    with open(PRODUCTS_FILE, "w") as f:
        json.dump(products, f, indent=2)

def run():
    log("Research run starting...")
    products = load_products()
    existing = {p["id"] for p in products}
    added = 0
    for tool in RESEARCH_QUEUE:
        if tool["id"] not in existing:
            products.append(tool)
            added += 1
            log(f"Added: {tool['name']}")
    if added:
        save_products(products)
        log(f"Research complete. Added {added} tools.")
    else:
        log("Research complete. No new tools to add.")

if __name__ == "__main__":
    run()
