"""
trend_watcher.py — Copper Intelligence v2
FULLY AUTOMATED — finds trending AI tools, researches them,
generates a full product entry, and adds them to the database.
No human review needed. Everything goes live automatically.
"""

import json, os, urllib.request, logging, time
from datetime import datetime
from pathlib import Path
import xml.etree.ElementTree as ET

ROOT = Path(__file__).parent.parent
DATA_DIR = ROOT / "src" / "data"
LOG_FILE = DATA_DIR / "automation.log"
PRODUCTS_FILE = DATA_DIR / "products.json"
NEW_AFFILIATES_FILE = DATA_DIR / "new_affiliate_signups_needed.md"

logging.basicConfig(level=logging.INFO, format="%(asctime)s | %(message)s", datefmt="%Y-%m-%d %H:%M")

AI_KEYWORDS = [
    'ai ', ' ai', 'gpt', 'llm', 'machine learning', 'artificial intelligence',
    'copilot', 'assistant', 'generative', 'diffusion', 'neural', 'claude',
    'chatbot', 'automation', 'no-code', 'nocode', 'image generation',
    'voice ai', 'text to', 'to video', 'to image', 'to speech'
]

CATEGORIES = {
    'image': 'Image Generation',
    'video': 'Video Generation',
    'voice': 'Audio & Voice',
    'audio': 'Audio & Voice',
    'speech': 'Audio & Voice',
    'code': 'Coding & Development',
    'coding': 'Coding & Development',
    'developer': 'Coding & Development',
    'seo': 'SEO & Marketing',
    'marketing': 'SEO & Marketing',
    'write': 'Writing & Copywriting',
    'copy': 'Writing & Copywriting',
    'content': 'Writing & Copywriting',
    'automat': 'Automation',
    'workflow': 'Automation',
    'chat': 'AI Assistants',
    'assistant': 'AI Assistants',
    'design': 'Design',
    'product': 'Productivity',
    'sales': 'Sales & CRM',
    'crm': 'Sales & CRM',
    'customer': 'Customer Service',
    'support': 'Customer Service',
    'social': 'Social Media Automation',
    'search': 'AI Search & Research',
    'research': 'AI Search & Research',
}

def log(msg):
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M")
    with open(LOG_FILE, "a") as f:
        f.write(f"{timestamp} | TREND | {msg}\n")
    logging.info(msg)

def fetch_url(url, timeout=12):
    try:
        req = urllib.request.Request(url, headers={
            "User-Agent": "Mozilla/5.0 CopperIntelligence/2.0"
        })
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return resp.read().decode('utf-8', errors='ignore')
    except Exception as e:
        log(f"Fetch failed ({url[:60]}): {e}")
        return ""

def is_ai_tool(text: str) -> bool:
    t = text.lower()
    return any(k in t for k in AI_KEYWORDS)

def guess_category(text: str) -> str:
    t = text.lower()
    for keyword, category in CATEGORIES.items():
        if keyword in t:
            return category
    return "AI Assistants"

def slugify(name: str) -> str:
    import re
    s = name.lower().strip()
    s = re.sub(r'[^a-z0-9\s-]', '', s)
    s = re.sub(r'[\s]+', '-', s)
    s = re.sub(r'-+', '-', s)
    return s.strip('-')[:50]

# ── SOURCE 1: Product Hunt RSS ─────────────────────────────────────────────
def fetch_product_hunt() -> list:
    content = fetch_url("https://www.producthunt.com/feed")
    if not content:
        return []
    try:
        root = ET.fromstring(content)
        channel = root.find('channel')
        if not channel:
            return []
        items = []
        for item in channel.findall('item')[:40]:
            title = item.findtext('title', '')
            desc = item.findtext('description', '')
            link = item.findtext('link', '')
            combined = f"{title} {desc}"
            if is_ai_tool(combined):
                items.append({
                    'name': title.split(' — ')[0].split(' - ')[0].strip(),
                    'tagline': desc[:120].strip() if desc else title,
                    'url': link,
                    'source': 'Product Hunt'
                })
        return items
    except Exception as e:
        log(f"Product Hunt parse error: {e}")
        return []

# ── SOURCE 2: Hacker News (Show HN posts about AI tools) ──────────────────
def fetch_hacker_news() -> list:
    content = fetch_url("https://hnrss.org/show?points=50")
    if not content:
        return []
    try:
        root = ET.fromstring(content)
        channel = root.find('channel')
        if not channel:
            return []
        items = []
        for item in channel.findall('item')[:30]:
            title = item.findtext('title', '')
            desc = item.findtext('description', '')
            link = item.findtext('link', '')
            combined = f"{title} {desc}"
            if is_ai_tool(combined) and 'show hn' in title.lower():
                clean_title = title.replace('Show HN: ', '').replace('Show HN:', '').strip()
                items.append({
                    'name': clean_title.split(' – ')[0].split(' - ')[0].strip()[:60],
                    'tagline': clean_title[:120],
                    'url': link,
                    'source': 'Hacker News'
                })
        return items
    except Exception as e:
        log(f"HN parse error: {e}")
        return []

# ── SOURCE 3: There's An AI For That RSS ──────────────────────────────────
def fetch_theresanai() -> list:
    content = fetch_url("https://theresanaiforthat.com/feed/")
    if not content:
        return []
    try:
        root = ET.fromstring(content)
        channel = root.find('channel')
        if not channel:
            return []
        items = []
        for item in channel.findall('item')[:20]:
            title = item.findtext('title', '')
            desc = item.findtext('description', '')
            link = item.findtext('link', '')
            if title:
                items.append({
                    'name': title.strip()[:60],
                    'tagline': desc[:120].strip() if desc else title,
                    'url': link,
                    'source': 'ThereIsAnAIForThat'
                })
        return items
    except Exception as e:
        log(f"ThereIsAnAI parse error: {e}")
        return []

# ── LLM: Auto-generate full product entry ─────────────────────────────────
def call_llm(prompt: str) -> str:
    api_key = os.environ.get("OPENROUTER_API_KEY") or os.environ.get("OPENAI_API_KEY")
    if not api_key:
        return ""
    try:
        url = ("https://openrouter.ai/api/v1/chat/completions"
               if os.environ.get("OPENROUTER_API_KEY")
               else "https://api.openai.com/v1/chat/completions")
        model = ("anthropic/claude-3-haiku"
                 if os.environ.get("OPENROUTER_API_KEY")
                 else "gpt-4o-mini")
        payload = json.dumps({
            "model": model,
            "messages": [{"role": "user", "content": prompt}],
            "max_tokens": 800,
            "temperature": 0.3,
        }).encode()
        req = urllib.request.Request(
            url, data=payload,
            headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
            method="POST"
        )
        with urllib.request.urlopen(req, timeout=30) as resp:
            return json.loads(resp.read())["choices"][0]["message"]["content"]
    except Exception as e:
        log(f"LLM error: {e}")
        return ""

def generate_product_entry(candidate: dict) -> dict | None:
    """Use the LLM to generate a complete product database entry."""
    prompt = f"""You are building a database entry for an AI tool review site.

Tool name: {candidate['name']}
Source description: {candidate['tagline']}
URL: {candidate['url']}

Generate a complete product entry as a JSON object. Return ONLY valid JSON, no markdown, no explanation.

Use this exact structure:
{{
  "id": "url-friendly-slug-here",
  "name": "Tool Name",
  "company": "Company Name",
  "tagline": "One sentence description of what it does",
  "category": "One of: AI Assistants, Image Generation, Writing & Copywriting, Coding & Development, Video Generation, Audio & Voice, Automation, Productivity, SEO & Marketing, Design, Sales & CRM, Customer Service, Social Media Automation, AI Search & Research, AI Infrastructure",
  "tags": [],
  "price_from": "Free OR $X/mo",
  "price_paid": "$X/mo",
  "commission": "Research needed",
  "affiliate_url": "PENDING_AFFILIATE_SIGNUP",
  "direct_url": "{candidate['url']}",
  "rating": 4.3,
  "review_count": 0,
  "best_for": "Who this is best for",
  "pros": ["Pro 1", "Pro 2", "Pro 3"],
  "cons": ["Con 1", "Con 2"],
  "launched": "{datetime.now().strftime('%Y-%m')}",
  "trending": true,
  "featured": false,
  "new_release": true,
  "affiliate_program": "Check their website for affiliate programme"
}}

Use your knowledge of this tool if you know it. If you don't know it, make reasonable estimates based on the description. Always set affiliate_url to "PENDING_AFFILIATE_SIGNUP"."""

    content = call_llm(prompt)
    if not content:
        return None

    try:
        # Strip any markdown fences if present
        clean = content.strip()
        if clean.startswith("```"):
            clean = clean.split("```")[1]
            if clean.startswith("json"):
                clean = clean[4:]
        clean = clean.strip()
        entry = json.loads(clean)
        # Safety checks
        required = ['id', 'name', 'category', 'tagline', 'pros', 'cons']
        if not all(k in entry for k in required):
            return None
        # Always mark affiliate as pending if not set properly
        if not entry.get('affiliate_url') or entry['affiliate_url'] in ['', 'null', None]:
            entry['affiliate_url'] = 'PENDING_AFFILIATE_SIGNUP'
        return entry
    except Exception as e:
        log(f"JSON parse error for {candidate['name']}: {e}")
        return None

def update_affiliate_reminder(new_tools: list):
    """Update a plain-English file listing tools that need affiliate signups."""
    if not new_tools:
        return
    existing = ""
    if NEW_AFFILIATES_FILE.exists():
        existing = NEW_AFFILIATES_FILE.read_text()

    with open(NEW_AFFILIATES_FILE, "a") as f:
        f.write(f"\n## Added {datetime.now().strftime('%Y-%m-%d')}\n")
        for t in new_tools:
            if t.get('affiliate_url') == 'PENDING_AFFILIATE_SIGNUP':
                f.write(f"- **{t['name']}** — {t['direct_url']}\n")
                f.write(f"  Check their website for an affiliate programme. Search: \"{t['name']} affiliate program\"\n\n")

def load_products() -> list:
    if PRODUCTS_FILE.exists():
        with open(PRODUCTS_FILE) as f:
            return json.load(f)
    return []

def save_products(products: list):
    with open(PRODUCTS_FILE, "w") as f:
        json.dump(products, f, indent=2)

def run():
    log("Trend watch starting — fully automated mode...")

    products = load_products()
    existing_ids = {p['id'] for p in products}
    existing_names = {p['name'].lower() for p in products}

    # Gather candidates from all sources
    candidates = []
    candidates += fetch_product_hunt()
    candidates += fetch_hacker_news()
    candidates += fetch_theresanai()

    log(f"Found {len(candidates)} candidates across all sources")

    # Deduplicate candidates
    seen_names = set()
    unique_candidates = []
    for c in candidates:
        name_key = c['name'].lower().strip()
        if name_key not in seen_names and name_key not in existing_names:
            seen_names.add(name_key)
            unique_candidates.append(c)

    log(f"{len(unique_candidates)} new candidates after deduplication")

    added_tools = []
    # Cap at 5 new tools per day to control API costs
    for candidate in unique_candidates[:5]:
        log(f"Generating entry for: {candidate['name']} (via {candidate['source']})")

        entry = generate_product_entry(candidate)
        if not entry:
            log(f"Could not generate entry for {candidate['name']} — skipping")
            continue

        # Final dedup check on generated ID
        if entry['id'] in existing_ids:
            log(f"ID clash for {entry['name']} — skipping")
            continue

        products.append(entry)
        existing_ids.add(entry['id'])
        existing_names.add(entry['name'].lower())
        added_tools.append(entry)
        log(f"✓ Added to database: {entry['name']} ({entry['category']})")
        time.sleep(1.5)  # Rate limit

    if added_tools:
        save_products(products)
        update_affiliate_reminder(added_tools)
        log(f"Trend watch complete. Added {len(added_tools)} new tools to database.")
        log(f"Writer will generate reviews for these on next run.")
        log(f"Affiliate signups needed: check data/new_affiliate_signups_needed.md")
    else:
        log("Trend watch complete. No new tools to add today.")

if __name__ == "__main__":
    run()
