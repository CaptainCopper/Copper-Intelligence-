import Link from 'next/link'
import products from '@/data/products.json'

const CAT_ICONS: Record<string, string> = {
  'AI Assistants': '✦', 'Image Generation': '◈', 'Writing & Copywriting': '✎',
  'Coding & Development': '⌘', 'Video Generation': '▶', 'Audio & Voice': '♪',
  'Automation': '⚙', 'Productivity': '◷', 'SEO & Marketing': '↗', 'Design': '◐',
  'Sales & CRM': '◆', 'Customer Service': '✉', 'Social Media Automation': '⊕',
  'AI Search & Research': '⌕', 'AI Infrastructure': '▦',
}

function slug(s: string) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') }

export default function Home() {
  const trending = products.filter(p => p.trending).slice(0, 8)
  const featured = products.filter(p => p.featured).slice(0, 3)
  const newReleases = products.filter(p => p.new_release).slice(0, 4)
  const categories = [...new Set(products.map(p => p.category))]
  const catData = categories.slice(0, 8).map(c => ({
    name: c, count: products.filter(p => p.category === c).length,
  }))

  const comparisons = [
    ['chatgpt', 'claude-ai'], ['midjourney', 'dall-e-3'], ['cursor', 'github-copilot'],
    ['zapier', 'make'], ['jasper', 'copy-ai'], ['runway-ml', 'sora'],
  ]

  return (
    <main>
      {/* HERO */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-orb o1" />
          <div className="hero-orb o2" />
        </div>
        <div className="container hero-inner">
          <div className="hero-badge">
            <span className="dot" /> {products.length} tools tracked · updated daily by AI
          </div>
          <h1>Every AI tool worth knowing.<br /><em>Reviewed without mercy.</em></h1>
          <p className="hero-sub">
            We test, score and compare the entire AI landscape so you can stop guessing
            and start using the tools that actually work. Independent. Honest. Updated every single day.
          </p>
          <div className="hero-actions">
            <Link href="/reviews" className="btn-primary">Explore All Reviews →</Link>
            <Link href="/new-releases" className="btn-ghost">See what&apos;s new this week</Link>
          </div>
          <div className="hero-pills">
            {trending.slice(0, 6).map((p, i) => (
              <Link key={p.id} href={`/reviews/${p.id}`} className={`hero-pill ${i % 3 === 0 ? 'hot' : ''}`}>
                {i % 3 === 0 ? '🔥 ' : ''}{p.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="stats">
        <div className="container-wide stats-row">
          <div className="stat"><div className="stat-n">{products.length}</div><div className="stat-l">Tools Reviewed</div></div>
          <div className="stat"><div className="stat-n">{categories.length}</div><div className="stat-l">Categories</div></div>
          <div className="stat"><div className="stat-n">{products.filter(p => p.trending).length}</div><div className="stat-l">Trending Now</div></div>
          <div className="stat"><div className="stat-n">{products.filter(p => p.new_release).length}</div><div className="stat-l">New This Month</div></div>
          <div className="stat"><div className="stat-n">100%</div><div className="stat-l">Independent</div></div>
        </div>
      </section>

      {/* TRENDING */}
      <section className="section">
        <div className="container">
          <div className="section-head section-head-row">
            <div>
              <div className="section-eyebrow">Trending Now</div>
              <h2>What everyone&apos;s talking about</h2>
            </div>
            <Link href="/reviews" className="see-all">View all reviews →</Link>
          </div>
          <div className="grid grid-4">
            {trending.map(p => (
              <Link key={p.id} href={`/reviews/${p.id}`} className="card">
                <div className="card-top">
                  <span className="card-cat">{p.category}</span>
                  <span className="card-rating">★ {p.rating}</span>
                </div>
                <div className="card-name">{p.name}</div>
                <div className="card-tagline">{p.tagline}</div>
                <div className="card-foot">
                  <span className="card-price">{p.price_from === 'Free' ? <b>Free</b> : <>from <b>{p.price_from}</b></>}</span>
                  <span className="card-arrow">Read →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED — editor's picks */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-head">
            <div className="section-eyebrow">Editor&apos;s Picks</div>
            <h2>The tools we&apos;d actually pay for</h2>
            <p>Out of {products.length} tools, these are the ones that earned their place.</p>
          </div>
          <div className="grid grid-3">
            {featured.map(p => (
              <Link key={p.id} href={`/reviews/${p.id}`} className="card featured">
                <div className="card-top">
                  <span className="card-cat">{p.category}</span>
                  <span className="card-rating">★ {p.rating}</span>
                </div>
                <div className="card-name">{p.name}</div>
                <div className="chips">
                  {p.trending && <span className="chip chip-hot">Trending</span>}
                  {p.new_release && <span className="chip chip-new">New</span>}
                  <span className="chip chip-pop">{p.best_for.split(',')[0]}</span>
                </div>
                <div className="card-tagline">{p.tagline}</div>
                <div className="card-foot">
                  <span className="card-price">{p.price_from === 'Free' ? <b>Free to start</b> : <>from <b>{p.price_from}</b></>}</span>
                  <span className="card-arrow">Full review →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-head">
            <div className="section-eyebrow">Browse by need</div>
            <h2>Find tools by category</h2>
          </div>
          <div className="cat-grid">
            {catData.map(c => (
              <Link key={c.name} href={`/category/${slug(c.name)}`} className="cat-tile">
                <div className="cat-icon">{CAT_ICONS[c.name] || '◆'}</div>
                <div>
                  <div className="cat-name">{c.name}</div>
                  <div className="cat-count">{c.count} tools</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* COMPARISONS */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-head">
            <div className="section-eyebrow">Head to head</div>
            <h2>Most-searched comparisons</h2>
            <p>The decisions buyers agonise over — settled.</p>
          </div>
          <div className="cmp-grid">
            {comparisons.map(([a, b]) => {
              const ta = products.find(p => p.id === a)
              const tb = products.find(p => p.id === b)
              if (!ta || !tb) return null
              return (
                <Link key={`${a}-${b}`} href={`/compare/${a}-vs-${b}`} className="cmp-card">
                  <div className="cmp-names">
                    <span className="cmp-tool">{ta.name}</span>
                    <span className="cmp-vs">vs</span>
                    <span className="cmp-tool">{tb.name}</span>
                  </div>
                  <span className="cmp-arrow">→</span>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="cta-banner">
            <h2>The week&apos;s best AI tool, every Friday</h2>
            <p>One email. The single most useful tool we found this week, with our honest verdict. No spam, ever.</p>
            <form className="cta-form" action="https://YOUR_MAILCHIMP_FORM_URL" method="post">
              <input type="email" name="EMAIL" placeholder="you@email.com" required />
              <button type="submit" className="btn-primary">Subscribe</button>
            </form>
          </div>
        </div>
      </section>
    </main>
  )
}
