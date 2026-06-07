import Link from 'next/link'
import type { Metadata } from 'next'
import products from '@/data/products.json'

export const metadata: Metadata = {
  title: 'All AI Tool Reviews',
  description: `Browse all ${products.length} AI tool reviews, ranked and rated by Copper Intelligence.`,
}

export default function ReviewsIndex() {
  const sorted = [...products].sort((a, b) => b.rating - a.rating)

  return (
    <main>
      <section className="cat-hero">
        <div className="rv-hero-orb" />
        <div className="container">
          <Link href="/" className="back-link">← Home</Link>
          <h1>Every review, ranked</h1>
          <p>All {products.length} tools we&apos;ve tested, sorted by score.</p>
        </div>
      </section>
      <div className="container">
        <div className="rank-list">
          {sorted.map((p, i) => (
            <Link key={p.id} href={`/reviews/${p.id}`} className="rank-row">
              <div className="rank-num">{i + 1}</div>
              <div className="rank-info">
                <h3>{p.name}</h3>
                <p>{p.tagline}</p>
              </div>
              <div className="rank-price">{p.price_from === 'Free' ? 'Free' : `from ${p.price_from}`}</div>
              <div className="rank-rating">★ {p.rating}</div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  )
}
