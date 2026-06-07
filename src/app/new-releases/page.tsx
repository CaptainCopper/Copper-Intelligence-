import Link from 'next/link'
import type { Metadata } from 'next'
import products from '@/data/products.json'

export const metadata: Metadata = {
  title: `New AI Tools ${new Date().getFullYear()}`,
  description: 'The latest AI tool releases, reviewed as they launch.',
}

export default function NewReleases() {
  const fresh = products.filter(p => p.new_release)
  const trending = products.filter(p => p.trending && !p.new_release).slice(0, 6)

  return (
    <main>
      <section className="cat-hero">
        <div className="rv-hero-orb" />
        <div className="container">
          <Link href="/" className="back-link">← Home</Link>
          <h1>Fresh off the launch pad</h1>
          <p>The newest AI tools, reviewed as they arrive. Our engine watches Product Hunt, Hacker News and more — daily.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {fresh.length > 0 && (
            <>
              <div className="section-head"><div className="section-eyebrow">New this month</div><h2>Just launched</h2></div>
              <div className="grid grid-3" style={{ marginBottom: 56 }}>
                {fresh.map(p => (
                  <Link key={p.id} href={`/reviews/${p.id}`} className="card featured">
                    <div className="card-top"><span className="card-cat">{p.category}</span><span className="card-rating">★ {p.rating}</span></div>
                    <div className="card-name">{p.name}</div>
                    <div className="chips"><span className="chip chip-new">New</span>{p.trending && <span className="chip chip-hot">Trending</span>}</div>
                    <div className="card-tagline">{p.tagline}</div>
                    <div className="card-foot"><span className="card-price">{p.price_from === 'Free' ? <b>Free</b> : <>from <b>{p.price_from}</b></>}</span><span className="card-arrow">Read →</span></div>
                  </Link>
                ))}
              </div>
            </>
          )}

          <div className="section-head"><div className="section-eyebrow">Hot right now</div><h2>Also trending</h2></div>
          <div className="grid grid-3">
            {trending.map(p => (
              <Link key={p.id} href={`/reviews/${p.id}`} className="card">
                <div className="card-top"><span className="card-cat">{p.category}</span><span className="card-rating">★ {p.rating}</span></div>
                <div className="card-name">{p.name}</div>
                <div className="card-tagline">{p.tagline}</div>
                <div className="card-foot"><span className="card-price">{p.price_from === 'Free' ? <b>Free</b> : <>from <b>{p.price_from}</b></>}</span><span className="card-arrow">Read →</span></div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
