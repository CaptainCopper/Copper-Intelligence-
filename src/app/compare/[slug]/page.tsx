import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import products from '@/data/products.json'

type Props = { params: Promise<{ slug: string }> }

function parse(s: string): [string, string] | null {
  const m = s.match(/^(.+)-vs-(.+)$/)
  if (!m) return null
  const a = products.find(p => p.id === m[1])
  const b = products.find(p => p.id === m[2])
  return a && b ? [m[1], m[2]] : null
}

export async function generateStaticParams() {
  const pairs = [
    ['chatgpt', 'claude-ai'], ['midjourney', 'dall-e-3'], ['cursor', 'github-copilot'],
    ['zapier', 'make'], ['jasper', 'copy-ai'], ['runway-ml', 'sora'],
    ['elevenlabs', 'murf-ai'], ['notion-ai', 'otter-ai'], ['surfer-seo', 'semrush'],
    ['tidio', 'intercom'], ['heygen', 'synthesia'], ['lovable', 'bolt-new'],
  ]
  const out: { slug: string }[] = []
  pairs.forEach(([a, b]) => { out.push({ slug: `${a}-vs-${b}` }); out.push({ slug: `${b}-vs-${a}` }) })
  return out
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const parsed = parse(slug)
  if (!parsed) return { title: 'Comparison' }
  const a = products.find(p => p.id === parsed[0])!
  const b = products.find(p => p.id === parsed[1])!
  return {
    title: `${a.name} vs ${b.name} ${new Date().getFullYear()} — Which Wins?`,
    description: `${a.name} vs ${b.name}: full comparison of features, pricing and ratings, with our verdict on which to choose.`,
  }
}

export default async function ComparePage({ params }: Props) {
  const { slug } = await params
  const parsed = parse(slug)
  if (!parsed) notFound()
  const a = products.find(p => p.id === parsed[0])!
  const b = products.find(p => p.id === parsed[1])!
  const winner = a.rating >= b.rating ? a : b

  const affOf = (p: typeof a) => p.affiliate_url && !p.affiliate_url.startsWith('YOUR_') && p.affiliate_url !== 'PENDING_AFFILIATE_SIGNUP' ? p.affiliate_url : p.direct_url

  const rows = [
    { l: 'Our rating', a: `★ ${a.rating}`, b: `★ ${b.rating}`, wa: a.rating > b.rating, wb: b.rating > a.rating },
    { l: 'Starting price', a: a.price_from, b: b.price_from, wa: false, wb: false },
    { l: 'Best for', a: a.best_for, b: b.best_for, wa: false, wb: false },
    { l: 'Made by', a: a.company, b: b.company, wa: false, wb: false },
    { l: 'Free plan', a: a.price_from === 'Free' ? 'Yes' : 'No', b: b.price_from === 'Free' ? 'Yes' : 'No', wa: a.price_from === 'Free' && b.price_from !== 'Free', wb: b.price_from === 'Free' && a.price_from !== 'Free' },
    { l: 'Trending', a: a.trending ? 'Yes' : 'No', b: b.trending ? 'Yes' : 'No', wa: a.trending && !b.trending, wb: b.trending && !a.trending },
  ]

  return (
    <main>
      <section className="cmp-hero">
        <div className="rv-hero-orb" />
        <div className="container">
          <Link href="/" className="back-link">← Home</Link>
          <h1>{a.name} <em>vs</em> {b.name}</h1>
          <p>Two of the best in {a.category === b.category ? a.category.toLowerCase() : 'their class'} — compared head to head so you can pick with confidence.</p>
        </div>
      </section>

      <section className="cmp-body">
        <div className="container">
          <div className="cmp-winner">
            <span className="cmp-winner-icon">🏆</span>
            <div>
              <div className="cmp-winner-label">Our pick</div>
              <div className="cmp-winner-name">{winner.name}</div>
            </div>
          </div>

          <table className="cmp-table">
            <thead>
              <tr>
                <th></th>
                <th><Link href={`/reviews/${a.id}`} style={{ color: 'var(--cu-lt)' }}>{a.name}</Link></th>
                <th><Link href={`/reviews/${b.id}`} style={{ color: 'var(--cu-lt)' }}>{b.name}</Link></th>
              </tr>
            </thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.l}>
                  <td>{r.l}</td>
                  <td className={r.wa ? 'cmp-val-win' : 'cmp-val-lose'}>{r.a}</td>
                  <td className={r.wb ? 'cmp-val-win' : 'cmp-val-lose'}>{r.b}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="cmp-cols">
            {[a, b].map(p => (
              <div key={p.id} className="cmp-col-card">
                <h3>{p.name}</h3>
                <div className="co">by {p.company} · from {p.price_from}</div>
                <div className="pc-box pros" style={{ marginBottom: 14 }}>
                  <h4>Strengths</h4>
                  <ul>{p.pros.slice(0, 3).map((x, i) => <li key={i}>{x}</li>)}</ul>
                </div>
                <div className="pc-box cons" style={{ marginBottom: 18 }}>
                  <h4>Weaknesses</h4>
                  <ul>{p.cons.slice(0, 2).map((x, i) => <li key={i}>{x}</li>)}</ul>
                </div>
                <a href={affOf(p)} target="_blank" rel="noopener noreferrer sponsored" className="sb-btn">Try {p.name} →</a>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
