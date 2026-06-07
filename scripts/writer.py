"""
writer.py — Copper Intelligence v2
Writes SEO-optimised reviews for every tool in the database.
Also generates comparison content for tool pairs.
"""

import json, os, time, logging
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).parent.parent
DATA_DIR = ROOT / "src" / "data"
CONTENT_DIR = ROOT / "src" / "data" / "reviews"
LOG_FILE = DATA_DIR / "automation.log"
PRODUCTS_FILE = DATA_DIR / "products.json"

CONTENT_DIR.mkdir(parents=True, exist_ok=True)
logging.basicConfig(level=logging.INFO, format="%(asctime)s | %(message)s", datefmt="%Y-%m-%d %H:%M")

def log(msg):
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M")
    with open(LOG_FILE, "a") as f:
        f.write(f"{timestamp} | WRITER | {msg}\n")
    logging.info(msg)

def call_llm(prompt: str, max_tokens: int = 1800) -> str:
    api_key = os.environ.get("OPENROUTER_API_KEY") or os.environ.get("OPENAI_API_KEY")
    if not api_key:
        log("WARNING: No API key set.")
        return ""
    try:
        import urllib.request
        url = "https://openrouter.ai/api/v1/chat/completions" if os.environ.get("OPENROUTER_API_KEY") else "https://api.openai.com/v1/chat/completions"
        model = "anthropic/claude-3-haiku" if os.environ.get("OPENROUTER_API_KEY") else "gpt-4o-mini"
        payload = json.dumps({"model": model, "messages": [{"role": "user", "content": prompt}], "max_tokens": max_tokens, "temperature": 0.7}).encode()
        req = urllib.request.Request(url, data=payload, headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"}, method="POST")
        with urllib.request.urlopen(req, timeout=45) as resp:
            return json.loads(resp.read())["choices"][0]["message"]["content"]
    except Exception as e:
        log(f"LLM error: {e}")
        return ""

def generate_review(p: dict) -> str:
    year = datetime.now().year
    prompt = f"""Write a detailed, honest review of "{p['name']}" by {p['company']}.

SEO target: People searching for "{p['name']} review {year}" or "is {p['name']} worth it"
Audience: Anyone considering this tool — professionals, enthusiasts, businesses, developers

Product facts:
- Tagline: {p['tagline']}
- Category: {p['category']}
- Best for: {p['best_for']}
- Price: from {p['price_from']}
- Pros: {', '.join(p['pros'])}
- Cons: {', '.join(p['cons'])}
- Rating: {p['rating']}/5

Write a comprehensive review with these H2 sections:
1. What is {p['name']}?
2. Who is it best for?
3. Key features we tested
4. Pricing breakdown
5. How it compares to alternatives
6. Our verdict — should you use it?

Guidelines:
- Be specific, not generic. Give real examples of use cases.
- Honest about weaknesses — builds trust
- Mention the price clearly
- End with a clear recommendation
- 600-800 words total
- Markdown formatting (##, ###, bold, bullets)
- Do NOT include the H1 title"""
    return call_llm(prompt, 2000)

def load_products():
    if PRODUCTS_FILE.exists():
        with open(PRODUCTS_FILE) as f:
            return json.load(f)
    return []

def review_exists(slug):
    return (CONTENT_DIR / f"{slug}.md").exists()

def save_review(slug, content, p):
    date_str = datetime.now().strftime("%Y-%m-%d")
    year = datetime.now().year
    full = f"""---
title: "{p['name']} Review {year} — Is It Worth It?"
description: "Honest, independent review of {p['name']} by {p['company']}. Rating: {p['rating']}/5. Pricing, features, pros and cons."
date: "{date_str}"
rating: {p['rating']}
category: "{p['category']}"
company: "{p['company']}"
price_from: "{p['price_from']}"
---

{content}
"""
    with open(CONTENT_DIR / f"{slug}.md", "w") as f:
        f.write(full)

def run(force: bool = False):
    log("Writing run started...")
    products = load_products()
    written = 0
    for p in products:
        if review_exists(p["id"]) and not force:
            continue
        log(f"Writing: {p['name']}...")
        content = generate_review(p)
        if content:
            save_review(p["id"], content, p)
            written += 1
            log(f"Done: {p['name']} ({len(content)} chars)")
            time.sleep(1.5)
        else:
            log(f"Skipped: {p['name']} — no content")
    log(f"Writing complete. {written} new reviews.")

if __name__ == "__main__":
    import sys
    run(force="--force" in sys.argv)
