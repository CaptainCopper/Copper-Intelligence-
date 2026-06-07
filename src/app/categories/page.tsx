import Link from 'next/link'
import type { Metadata } from 'next'
import products from '@/data/products.json'

export const metadata: Metadata = {
  title: 'All Categories',
  description: 'Browse AI tools by category — assistants, image generation, coding, video, automation and more.',
}

const CAT_ICONS: Record<string, string> = {
  'AI Assistants': '✦', 'Image Generation': '◈', 'Writing & Copywriting': '✎',
  'Coding & Development': '⌘', 'Video Generation': '▶', 'Audio & Voice': '♪',
  'Automation': '⚙', 'Productivity': '◷', 'SEO & Marketing': '↗', 'Design': '◐',
  'Sales & CRM': '◆', 'Customer Service': '✉', 'Social Media Automation': '⊕',
  'AI Search & Research': '⌕', 'AI Infrastructure': '▦',
}
function slug(s: string) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') }

export default function CategoriesIndex() {
  const cats = [...new Set(products.map(p => p.category))].map(c => ({
    name: c, count: products.filter(p => p.category === c).length,
    top: products.filter(p => p.category === c).sort((a, b) => b.rating - a.rating)[0],
  }))

  return (
    <main>
      <section className="cat-hero">
        <div className="rv-hero-orb" />
        <div className="container">
          <Link href="/" className="back-link">← Home</Link>
          <h1>Browse by category</h1>
          <p>{cats.length} categories, {products.length} tools.</p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="cat-grid">
            {cats.map(c => (
              <Link key={c.name} href={`/category/${slug(c.name)}`} className="cat-tile">
                <div className="cat-icon">{CAT_ICONS[c.name] || '◆'}</div>
                <div>
                  <div className="cat-name">{c.name}</div>
                  <div className="cat-count">{c.count} tools · top: {c.top?.name}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
