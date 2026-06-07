import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import products from '@/data/products.json'

type Props = { params: Promise<{ slug: string }> }

function slug(s: string) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') }
function fromSlug(s: string) {
  const cats = [...new Set(products.map(p => p.category))]
  return cats.find(c => slug(c) === s)
}

export async function generateStaticParams() {
  const cats = [...new Set(products.map(p => p.category))]
  return cats.map(c => ({ slug: slug(c) }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug: s } = await params
  const cat = fromSlug(s)
  if (!cat) return { title: 'Category' }
  return {
    title: `Best ${cat} Tools ${new Date().getFullYear()}`,
    description: `The best ${cat.toLowerCase()} tools, independently reviewed and ranked by rating.`,
  }
}

export default async function CategoryPage({ params }: Props) {
  const { slug: s } = await params
  const cat = fromSlug(s)
  if (!cat) notFound()
  const tools = products.filter(p => p.category === cat).sort((a, b) => b.rating - a.rating)

  return (
    <main>
      <section className="cat-hero">
        <div className="rv-hero-orb" />
        <div className="container">
          <Link href="/categories" className="back-link">← All categories</Link>
          <h1>Best {cat} Tools</h1>
          <p>{tools.length} tools, ranked by our rating.</p>
        </div>
      </section>
      <div className="container">
        <div className="rank-list">
          {tools.map((p, i) => (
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
