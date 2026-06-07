import { MetadataRoute } from 'next'
import products from '@/data/products.json'

function slug(s: string) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') }

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://copperintelligence.co.uk'
  const now = new Date()
  const cats = [...new Set(products.map(p => p.category))]

  const staticP: MetadataRoute.Sitemap = [
    { url: base, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${base}/reviews`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/categories`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/new-releases`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
  ]
  const reviews: MetadataRoute.Sitemap = products.map(p => ({
    url: `${base}/reviews/${p.id}`, lastModified: now, changeFrequency: 'weekly', priority: p.featured ? 0.9 : 0.7,
  }))
  const categories: MetadataRoute.Sitemap = cats.map(c => ({
    url: `${base}/category/${slug(c)}`, lastModified: now, changeFrequency: 'weekly', priority: 0.8,
  }))
  const comparisons: MetadataRoute.Sitemap = [
    ['chatgpt', 'claude-ai'], ['midjourney', 'dall-e-3'], ['cursor', 'github-copilot'],
    ['zapier', 'make'], ['jasper', 'copy-ai'], ['runway-ml', 'sora'],
  ].map(([a, b]) => ({ url: `${base}/compare/${a}-vs-${b}`, lastModified: now, changeFrequency: 'monthly', priority: 0.85 }))

  return [...staticP, ...reviews, ...categories, ...comparisons]
}
