import type { MetadataRoute } from 'next'
import type { CollectionSlug, Payload } from 'payload'

/** Trang tĩnh luôn có trong sitemap */
export const STATIC_PATHS: { path: string; priority: number; changeFrequency: 'daily' | 'weekly' | 'monthly' }[] = [
  { path: '/', priority: 1, changeFrequency: 'daily' },
  { path: '/san-pham', priority: 0.9, changeFrequency: 'daily' },
  { path: '/giai-phap', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/thuong-hieu', priority: 0.7, changeFrequency: 'weekly' },
  { path: '/du-an', priority: 0.7, changeFrequency: 'weekly' },
  { path: '/tin-tuc', priority: 0.6, changeFrequency: 'daily' },
  { path: '/tai-lieu', priority: 0.6, changeFrequency: 'weekly' },
  { path: '/nang-luc', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/lien-he', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/yeu-cau-bao-gia', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/gui-boq', priority: 0.6, changeFrequency: 'monthly' },
]

const DYNAMIC: { collection: CollectionSlug; prefix: string; priority: number }[] = [
  { collection: 'products', prefix: '/san-pham/', priority: 0.8 },
  { collection: 'categories', prefix: '/danh-muc/', priority: 0.8 },
  { collection: 'brands', prefix: '/thuong-hieu/', priority: 0.6 },
  { collection: 'solutions', prefix: '/giai-phap/', priority: 0.8 },
  { collection: 'projects', prefix: '/du-an/', priority: 0.6 },
  { collection: 'posts', prefix: '/tin-tuc/', priority: 0.5 },
  { collection: 'pages', prefix: '/', priority: 0.5 },
]

/**
 * Sitemap chỉ gồm nội dung khách xem được: truy vấn với quyền của khách (overrideAccess: false)
 * nên sản phẩm chờ xác minh, bản nháp không bao giờ lọt vào.
 */
export async function buildSitemap(payload: Payload, baseUrl: string): Promise<MetadataRoute.Sitemap> {
  const base = baseUrl.replace(/\/$/, '')
  const out: MetadataRoute.Sitemap = STATIC_PATHS.map((s) => ({ url: `${base}${s.path}`, changeFrequency: s.changeFrequency, priority: s.priority }))
  const seen = new Set(STATIC_PATHS.map((s) => s.path))
  for (const d of DYNAMIC) {
    const res = await payload.find({
      collection: d.collection,
      overrideAccess: false,
      pagination: false,
      depth: 0,
      select: { slug: true, updatedAt: true } as never,
    })
    for (const doc of res.docs as { slug?: string | null; updatedAt?: string }[]) {
      if (!doc.slug) continue
      const path = `${d.prefix}${doc.slug}`
      if (seen.has(path)) continue
      seen.add(path)
      out.push({ url: `${base}${path}`, lastModified: doc.updatedAt, priority: d.priority })
    }
  }
  return out
}

/** robots.txt: chặn toàn bộ khi chưa cho phép index (staging); production chặn khu vực quản trị và trang không cần index */
export function buildRobots(baseUrl: string, allowIndexing: boolean): MetadataRoute.Robots {
  const base = baseUrl.replace(/\/$/, '')
  if (!allowIndexing) return { rules: [{ userAgent: '*', disallow: '/' }] }
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/cam-on', '/so-sanh', '/tim-kiem', '/dev/'] }],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  }
}
