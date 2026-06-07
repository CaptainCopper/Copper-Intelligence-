"""
social_promoter.py — Copper Intelligence v2
Generates Twitter/X and LinkedIn posts for new reviews.
"""

import json, logging
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).parent.parent
DATA_DIR = ROOT / "src" / "data"
SOCIAL_DIR = DATA_DIR / "social"
LOG_FILE = DATA_DIR / "automation.log"
PRODUCTS_FILE = DATA_DIR / "products.json"
SOCIAL_DIR.mkdir(parents=True, exist_ok=True)

logging.basicConfig(level=logging.INFO, format="%(asctime)s | %(message)s", datefmt="%Y-%m-%d %H:%M")
SITE = "https://copperintelligence.com"

def log(msg):
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M")
    with open(LOG_FILE, "a") as f:
        f.write(f"{timestamp} | SOCIAL | {msg}\n")
    logging.info(msg)

def generate_posts(p):
    url = f"{SITE}/reviews/{p['id']}"
    free_label = "🆓 Free to start" if p['price_from'] == 'Free' else f"💰 From {p['price_from']}"

    twitter = f"""We reviewed {p['name']} by {p['company']}.

{p['tagline']}

✅ {p['pros'][0]}
✅ {p['pros'][1]}
⚠️ {p['cons'][0]}

{free_label} | ★ {p['rating']}/5

Full review: {url}

#{p['category'].replace(' ','').replace('&','')} #AITools #AI"""

    linkedin = f"""I just published an independent review of {p['name']}.

{p['tagline']}

The honest verdict: {"It earns its " + str(p['rating']) + "/5 rating." if p['rating'] >= 4.5 else "Good but not perfect — " + str(p['rating']) + "/5."}

Best for: {p['best_for']}

The headline pros: {p['pros'][0].lower()}, and {p['pros'][1].lower()}.

The catch: {p['cons'][0].lower()}.

Pricing starts at {p['price_from']}.

Full breakdown: {url}

What AI tools are you using right now? I'm always looking for the next one to review.

#AITools #Technology #Productivity"""

    return {
        "product": p["name"], "slug": p["id"],
        "generated_at": datetime.now().isoformat(),
        "twitter": twitter, "linkedin": linkedin, "url": url
    }

def load_products():
    if PRODUCTS_FILE.exists():
        with open(PRODUCTS_FILE) as f:
            return json.load(f)
    return []

def run():
    log("Social run starting...")
    products = load_products()
    created = 0
    for p in products:
        if not (SOCIAL_DIR / f"{p['id']}.json").exists():
            posts = generate_posts(p)
            with open(SOCIAL_DIR / f"{p['id']}.json", "w") as f:
                json.dump(posts, f, indent=2)
            created += 1
            log(f"Posts created: {p['name']}")
    log(f"Social complete. {created} new post sets in data/social/")

if __name__ == "__main__":
    run()
