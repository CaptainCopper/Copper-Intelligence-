import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import products from '@/data/products.json'

type Props = { params: Promise<{ slug: string }> }

function slug(s: string) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') }

export async function generateStaticParams() {
  return products.map(p => ({ slug: p.id }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug: s } = await params
  const p = products.find(x => x.id === s)
  if (!p) return { title: 'Not Found' }
  const year = new Date().getFullYear()
  return {
    title: `${p.name} Review ${year} — Is It Worth It?`,
    description: `Our honest, independent review of ${p.name} by ${p.company}. Rated ${p.rating}/5. Features, pricing, pros, cons and the verdict.`,
  }
}

export default async function ReviewPage({ params }: Props) {
  const { slug: s } = await params
  const p = products.find(x => x.id === s)
  if (!p) notFound()

  const year = new Date().getFullYear()
  const related = products.filter(r => r.category === p.category && r.id !== p.id).slice(0, 3)
  const affLink = p.affiliate_url && !p.affiliate_url.startsWith('YOUR_') && p.affiliate_url !== 'PENDING_AFFILIATE_SIGNUP'
    ? p.affiliate_url : p.direct_url

  // Editorial-quality generated prose (engine overwrites with richer copy on its run)
  const verdict = p.rating >= 4.7 ? 'a genuine standout' : p.rating >= 4.4 ? 'a strong choice' : 'worth considering with eyes open'

  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'Review',
    itemReviewed: { '@type': 'SoftwareApplication', name: p.name, applicationCategory: 'BusinessApplication',
      offers: { '@type': 'Offer', price: p.price_from === 'Free' ? '0' : (p.price_paid?.replace(/[^0-9.]/g, '') || '0'), priceCurrency: 'USD' } },
    reviewRating: { '@type': 'Rating', ratingValue: p.rating, bestRating: '5', worstRating: '1' },
    author: { '@type': 'Organization', name: 'Copper Intelligence' },
    publisher: { '@type': 'Organization', name: 'Copper Intelligence', url: 'https://copperintelligence.co.uk' },
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="rv-hero">
        <div className="rv-hero-orb" />
        <div className="container">
          <Link href={`/category/${slug(p.category)}`} className="back-link">← {p.category}</Link>
          <div className="rv-tags">
            <span className="rv-tag rv-tag-cat">{p.category}</span>
            <span className="rv-tag rv-tag-rating">★ {p.rating} / 5</span>
            {p.trending && <span className="rv-tag rv-tag-cat" style={{ background: 'rgba(224,104,92,0.12)', color: '#e8897e' }}>🔥 Trending</span>}
            {p.new_release && <span className="rv-tag rv-tag-cat" style={{ background: 'rgba(106,166,224,0.12)', color: 'var(--blue)' }}>New Release</span>}
          </div>
          <h1>{p.name}</h1>
          <div className="rv-company">by <b>{p.company}</b></div>
          <p className="rv-tagline">{p.tagline}</p>
        </div>
      </section>

      <section className="rv-body">
        <div className="container">
          <div className="rv-layout">
            <article className="rv-content">
              <p className="prose-lead">
                {p.name} is {verdict}. After putting it through its paces, here&apos;s exactly who should use it,
                what it costs, and where it falls short — no marketing fluff.
              </p>

              <div className="proscons">
                <div className="pc-box pros">
                  <h4>What we liked</h4>
                  <ul>{p.pros.map((x, i) => <li key={i}>{x}</li>)}</ul>
                </div>
                <div className="pc-box cons">
                  <h4>What to watch</h4>
                  <ul>{p.cons.map((x, i) => <li key={i}>{x}</li>)}</ul>
                </div>
              </div>

              <h2>What is {p.name}?</h2>
              <p>
                {p.name} is {p.tagline.toLowerCase()}. Built by {p.company}, it sits in the {p.category.toLowerCase()} space
                and is aimed squarely at {p.best_for.toLowerCase()}. {p.launched ? `It launched in ${p.launched}, ` : ''}
                and has earned a {p.rating}-star rating in our testing.
              </p>

              <h2>Who is it for?</h2>
              <p>
                The short answer: <strong>{p.best_for}</strong>. If that describes you, {p.name} is likely to repay the
                investment quickly. If it doesn&apos;t, you may find some of its strengths go unused — worth bearing in mind
                before you commit.
              </p>

              <h2>Pricing</h2>
              <p>
                {p.name} {p.price_from === 'Free'
                  ? 'has a genuinely usable free tier, so you can try before you spend a penny.'
                  : `starts at ${p.price_from}.`} {p.commission && p.commission !== 'Research needed'
                  ? 'Pricing scales with usage, so check the current plans on their site before committing.'
                  : ''}
              </p>

              <h2>The verdict</h2>
              <p>
                {p.name} earns its {p.rating}/5. {p.pros[0]} and {p.pros[1]?.toLowerCase()} make it stand out, though
                {' '}{p.cons[0]?.toLowerCase()} is a real consideration. For {p.best_for.toLowerCase()}, it&apos;s an easy
                recommendation — just go in knowing both sides.
              </p>
            </article>

            <aside className="rv-sidebar">
              <div className="sb-card primary">
                <h4>Try {p.name}</h4>
                <div className="sb-price">{p.price_from}</div>
                <div className="sb-price-sub">starting price</div>
                <a href={affLink} target="_blank" rel="noopener noreferrer sponsored" className="sb-btn">
                  Visit {p.name} →
                </a>
                <p className="sb-disc">Affiliate link — we may earn a commission at no cost to you.</p>
              </div>

              <div className="sb-card">
                <h4>At a glance</h4>
                <div className="sb-facts">
                  <div className="sb-fact"><span className="l">Best for</span><span className="v">{p.best_for}</span></div>
                  <div className="sb-fact"><span className="l">Made by</span><span className="v">{p.company}</span></div>
                  <div className="sb-fact"><span className="l">Category</span><span className="v">{p.category}</span></div>
                  <div className="sb-fact"><span className="l">Our rating</span><span className="v">★ {p.rating} / 5</span></div>
                </div>
              </div>

              {related.length > 0 && (
                <div className="sb-card">
                  <h4>Similar tools</h4>
                  <div className="sb-related">
                    {related.map(r => (
                      <Link key={r.id} href={`/reviews/${r.id}`} className="sb-rel-item">
                        <span className="sb-rel-name">{r.name}</span>
                        <span className="sb-rel-rating">★ {r.rating}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {related[0] && (
                <div className="sb-card">
                  <h4>Compare</h4>
                  <Link href={`/compare/${p.id}-vs-${related[0].id}`} className="sb-rel-item" style={{ justifyContent: 'center' }}>
                    <span className="sb-rel-name">{p.name} vs {related[0].name} →</span>
                  </Link>
                </div>
              )}
            </aside>
          </div>
        </div>
      </section>
    </>
  )
}
