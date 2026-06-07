import { NextResponse } from 'next/server'
import products from '@/data/products.json'

export const dynamic = 'force-dynamic'

export async function GET() {
  const pending = products.filter(p => !p.affiliate_url || p.affiliate_url.startsWith('YOUR_') || p.affiliate_url === 'PENDING_AFFILIATE_SIGNUP')
  const live = products.filter(p => p.affiliate_url && !p.affiliate_url.startsWith('YOUR_') && p.affiliate_url !== 'PENDING_AFFILIATE_SIGNUP')
  const cats = [...new Set(products.map(p => p.category))]

  return NextResponse.json({
    timestamp: new Date().toISOString(),
    site: {
      totalTools: products.length,
      categories: cats.length,
      trending: products.filter(p => p.trending).length,
      newReleases: products.filter(p => p.new_release).length,
    },
    affiliates: {
      total: products.length,
      live: live.length,
      pending: pending.length,
      programmes: products.map(p => ({
        id: p.id, name: p.name, category: p.category, commission: p.commission,
        status: (!p.affiliate_url || p.affiliate_url.startsWith('YOUR_') || p.affiliate_url === 'PENDING_AFFILIATE_SIGNUP') ? 'pending' : 'live',
        direct_url: p.direct_url, rating: p.rating,
      })),
    },
    alerts: {
      pendingCount: pending.length,
      pendingTools: pending.map(p => ({ name: p.name, category: p.category, direct_url: p.direct_url })),
    },
  }, { headers: { 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*' } })
}
