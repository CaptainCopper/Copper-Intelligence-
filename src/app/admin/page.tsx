'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

const PIN = '1983' // ← change this to your own 4-digit PIN

type Dash = {
  site: { totalTools: number; categories: number; trending: number; newReleases: number }
  affiliates: { total: number; live: number; pending: number; programmes: { id: string; name: string; category: string; commission: string; status: string; direct_url: string; rating: number }[] }
  alerts: { pendingCount: number; pendingTools: { name: string; category: string; direct_url: string }[] }
}

export default function AdminDashboard() {
  const [unlocked, setUnlocked] = useState(false)
  const [pin, setPin] = useState('')
  const [shake, setShake] = useState(false)
  const [checked, setChecked] = useState(false)
  const [data, setData] = useState<Dash | null>(null)

  useEffect(() => {
    if (typeof window !== 'undefined' && sessionStorage.getItem('ci_admin') === 'ok') setUnlocked(true)
    setChecked(true)
  }, [])

  useEffect(() => {
    if (!unlocked) return
    fetch('/api/dashboard', { cache: 'no-store' }).then(r => r.json()).then(setData).catch(() => {})
  }, [unlocked])

  function press(d: string) {
    const next = pin + d
    setPin(next)
    if (next.length === 4) {
      if (next === PIN) { sessionStorage.setItem('ci_admin', 'ok'); setUnlocked(true) }
      else { setShake(true); setTimeout(() => { setShake(false); setPin('') }, 500) }
    }
  }

  if (!checked) return null

  if (!unlocked) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ background: 'var(--bg3)', border: '1px solid var(--bd)', borderRadius: 'var(--r-xl)', padding: '44px 38px', width: '100%', maxWidth: 340, textAlign: 'center', boxShadow: 'var(--shadow-lg)' }}>
        <div style={{ color: 'var(--cu)', fontSize: '2.4rem', marginBottom: 10 }}>⬡</div>
        <div style={{ fontFamily: 'var(--serif)', fontSize: '1.4rem', marginBottom: 6 }}>Command Centre</div>
        <div style={{ color: 'var(--tx3)', fontSize: '0.86rem', marginBottom: 30 }}>Enter your PIN</div>
        <div className={shake ? 'shake' : ''} style={{ display: 'flex', gap: 12, justifyContent: 'center', marginBottom: 30 }}>
          {[0, 1, 2, 3].map(i => (
            <div key={i} style={{ width: 14, height: 14, borderRadius: '50%', background: pin.length > i ? 'var(--cu)' : 'var(--bd2)', boxShadow: pin.length > i ? '0 0 10px var(--cu-glow)' : 'none', transition: 'all 0.15s' }} />
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((d, i) => (
            <button key={i} onClick={() => d === '⌫' ? setPin('') : d ? press(d) : null}
              style={{ background: d ? 'var(--bg4)' : 'transparent', border: d ? '1px solid var(--bd)' : 'none', borderRadius: 12, padding: 16, color: 'var(--tx)', fontSize: '1.1rem', fontWeight: 600, cursor: d ? 'pointer' : 'default', fontFamily: 'var(--sans)' }}>
              {d}
            </button>
          ))}
        </div>
        {shake && <div style={{ color: 'var(--red)', fontSize: '0.82rem', marginTop: 16 }}>Incorrect PIN</div>}
      </div>
      <style>{`@keyframes sh{0%,100%{transform:translateX(0)}25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}.shake{animation:sh .4s}`}</style>
    </div>
  )

  return (
    <main style={{ padding: '48px 0 80px' }}>
      <div className="container-wide">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 36, flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1 style={{ fontFamily: 'var(--serif)', fontSize: '2.2rem', fontWeight: 600 }}>Command Centre</h1>
            <p style={{ color: 'var(--tx3)', fontSize: '0.9rem' }}>Your engine runs daily at 7am · everything below is live</p>
          </div>
          <button onClick={() => { sessionStorage.removeItem('ci_admin'); setUnlocked(false); setPin('') }}
            style={{ background: 'var(--bg3)', border: '1px solid var(--bd)', borderRadius: 24, padding: '8px 18px', color: 'var(--tx3)', fontSize: '0.82rem', cursor: 'pointer', fontFamily: 'var(--sans)' }}>
            Lock
          </button>
        </div>

        {!data ? (
          <div style={{ color: 'var(--tx3)', padding: 40 }}>Loading live data…</div>
        ) : (
          <>
            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 14, marginBottom: 24 }}>
              {[
                { l: 'Tools in DB', v: data.site.totalTools, a: 'var(--cu)' },
                { l: 'Categories', v: data.site.categories, a: 'var(--bd2)' },
                { l: 'Trending', v: data.site.trending, a: 'var(--bd2)' },
                { l: 'New releases', v: data.site.newReleases, a: 'var(--bd2)' },
                { l: 'Affiliates live', v: `${data.affiliates.live}/${data.affiliates.total}`, a: data.affiliates.pending > 0 ? 'var(--cu)' : 'var(--green)' },
              ].map(s => (
                <div key={s.l} style={{ background: 'var(--bg3)', border: '1px solid var(--bd)', borderTop: `2px solid ${s.a}`, borderRadius: 'var(--r-lg)', padding: '18px 20px' }}>
                  <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--tx3)', fontWeight: 700, marginBottom: 6 }}>{s.l}</div>
                  <div style={{ fontFamily: 'var(--serif)', fontSize: '1.9rem', fontWeight: 600, color: 'var(--cu-lt)' }}>{s.v}</div>
                </div>
              ))}
            </div>

            {/* Alerts */}
            {data.alerts.pendingCount > 0 && (
              <div style={{ background: 'linear-gradient(135deg, rgba(196,125,58,0.08), transparent)', border: '1px solid var(--cu-deep)', borderRadius: 'var(--r-lg)', padding: 24, marginBottom: 24 }}>
                <div style={{ fontWeight: 700, color: 'var(--cu-lt)', marginBottom: 12 }}>⚡ {data.alerts.pendingCount} affiliate programmes to sign up for</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {data.alerts.pendingTools.slice(0, 6).map(t => (
                    <div key={t.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg3)', border: '1px solid var(--bd)', borderRadius: 'var(--r)', padding: '11px 15px' }}>
                      <span><b style={{ fontWeight: 600 }}>{t.name}</b> <span style={{ color: 'var(--tx3)', fontSize: '0.8rem', marginLeft: 8 }}>{t.category}</span></span>
                      <a href={t.direct_url} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.78rem', color: 'var(--cu-lt)', border: '1px solid var(--cu-deep)', padding: '4px 12px', borderRadius: 20 }}>Find programme →</a>
                    </div>
                  ))}
                </div>
                <p style={{ fontSize: '0.76rem', color: 'var(--tx3)', marginTop: 12 }}>Search &quot;[tool] affiliate program&quot; → sign up → paste your link into data/products.json on GitHub.</p>
              </div>
            )}

            {/* Affiliate table */}
            <div style={{ background: 'var(--bg3)', border: '1px solid var(--bd)', borderRadius: 'var(--r-lg)', overflow: 'hidden', marginBottom: 24 }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--bd)', background: 'var(--bg2)', fontWeight: 700, fontSize: '0.9rem' }}>Affiliate Programmes</div>
              <div style={{ maxHeight: 420, overflowY: 'auto' }}>
                {data.affiliates.programmes.map(p => (
                  <div key={p.id} style={{ display: 'grid', gridTemplateColumns: '1fr auto auto 10px', gap: 12, alignItems: 'center', padding: '11px 20px', borderBottom: '1px solid var(--bd)' }}>
                    <div><div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{p.name}</div><div style={{ fontSize: '0.72rem', color: 'var(--tx3)' }}>{p.category}</div></div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--tx3)', textAlign: 'right' }}>{p.commission}</div>
                    <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', color: p.status === 'live' ? 'var(--green)' : 'var(--cu-lt)' }}>{p.status}</div>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: p.status === 'live' ? 'var(--green)' : 'var(--cu)' }} />
                  </div>
                ))}
              </div>
            </div>

            {/* Quick links */}
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {[['View live site', '/'], ['GitHub', 'https://github.com/CaptainCopper'], ['Vercel', 'https://vercel.com/dashboard'], ['Analytics', 'https://vercel.com/analytics'], ['Search Console', 'https://search.google.com/search-console'], ['OpenRouter', 'https://openrouter.ai']].map(([l, h]) => (
                <a key={l} href={h} target={h.startsWith('http') ? '_blank' : '_self'} rel="noopener noreferrer" style={{ fontSize: '0.8rem', color: 'var(--tx2)', border: '1px solid var(--bd)', padding: '7px 15px', borderRadius: 22 }}>{l} →</a>
              ))}
            </div>
          </>
        )}
        <div style={{ marginTop: 32 }}><Link href="/" style={{ color: 'var(--tx3)', fontSize: '0.85rem' }}>← Back to site</Link></div>
      </div>
    </main>
  )
}
