import type { Metadata } from 'next'
import Link from 'next/link'
import './globals.css'

export const metadata: Metadata = {
  title: {
    default: 'Copper Intelligence — Every AI Tool, Reviewed & Ranked',
    template: '%s · Copper Intelligence',
  },
  description: 'The most comprehensive independent database of AI tool reviews. We test every tool so you never waste money on the wrong one.',
  metadataBase: new URL('https://copperintelligence.co.uk'),
  openGraph: {
    title: 'Copper Intelligence — Every AI Tool, Reviewed & Ranked',
    description: 'Independent, honest reviews of every AI tool worth knowing about.',
    url: 'https://copperintelligence.co.uk',
    siteName: 'Copper Intelligence',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..600;1,9..144,400..600&family=Outfit:wght@300;400;500;600;700&family=Space+Mono&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <nav className="nav">
          <div className="container-wide nav-inner">
            <Link href="/" className="nav-logo">
              <span className="hex">⬡</span> Copper <em>Intelligence</em>
            </Link>
            <div className="nav-links">
              <Link href="/reviews">All Reviews</Link>
              <Link href="/categories">Categories</Link>
              <Link href="/compare/chatgpt-vs-claude-ai">Compare</Link>
              <Link href="/new-releases">New Releases</Link>
            </div>
            <Link href="/new-releases" className="nav-cta">What&apos;s New →</Link>
          </div>
        </nav>

        {children}

        <footer className="footer">
          <div className="container">
            <div className="footer-grid">
              <div className="footer-brand">
                <div className="logo"><span className="hex">⬡</span> Copper Intelligence</div>
                <p>The most comprehensive independent database of AI tool reviews. We test everything so you don&apos;t waste money on the wrong tools.</p>
              </div>
              <div className="footer-col">
                <h5>Top Categories</h5>
                <Link href="/category/ai-assistants">AI Assistants</Link>
                <Link href="/category/image-generation">Image Generation</Link>
                <Link href="/category/coding-development">Coding Tools</Link>
                <Link href="/category/video-generation">Video Generation</Link>
                <Link href="/category/automation">Automation</Link>
              </div>
              <div className="footer-col">
                <h5>Comparisons</h5>
                <Link href="/compare/chatgpt-vs-claude-ai">ChatGPT vs Claude</Link>
                <Link href="/compare/midjourney-vs-dall-e-3">Midjourney vs DALL-E</Link>
                <Link href="/compare/cursor-vs-github-copilot">Cursor vs Copilot</Link>
                <Link href="/compare/zapier-vs-make">Zapier vs Make</Link>
              </div>
              <div className="footer-col">
                <h5>Site</h5>
                <Link href="/reviews">All Reviews</Link>
                <Link href="/new-releases">New Releases</Link>
                <Link href="/admin">Dashboard</Link>
              </div>
            </div>
            <div className="footer-bottom">
              <span>© {new Date().getFullYear()} Copper Intelligence</span>
              <span className="footer-disc">Some links are affiliate links — we may earn a commission if you sign up, at no extra cost to you. This keeps the site free and independent.</span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  )
}
