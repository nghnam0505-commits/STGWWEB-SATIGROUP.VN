import type { Where } from 'payload'
import { cache } from 'react'

import { getPayloadClient, getProductCardsByIds, type ProductCard } from '@/lib/catalog/queries'
import { SITE } from '@/lib/site'
import type { Media, Product, SiteSetting } from '@/payload-types'

/** Truy vấn nội dung công khai: overrideAccess: false, không user → chỉ bản đã xuất bản */
const PUBLIC = { overrideAccess: false } as const

export const mediaOf = (v: unknown): Media | null => (v && typeof v === 'object' && 'url' in (v as object) ? (v as Media) : null)

export type SiteInfo = {
  legalName: string
  taxCode: string
  address: string
  hotline: string
  hotlineHref: string
  email: string
  workingHours: string
  mapEmbedUrl?: string | null
  zaloUrl?: string | null
  raw: SiteSetting | null
}

export const getSiteSettings = cache(async (): Promise<SiteInfo> => {
  let raw: SiteSetting | null = null
  try {
    const payload = await getPayloadClient()
    raw = await payload.findGlobal({ slug: 'site-settings', ...PUBLIC, depth: 1, locale: 'vi' })
  } catch {
    raw = null
  }
  const hotline = raw?.hotline || SITE.hotline
  return {
    legalName: raw?.legalName || SITE.legalName,
    taxCode: raw?.taxCode || SITE.taxCode,
    address: raw?.address || SITE.address,
    hotline,
    hotlineHref: `tel:${hotline.replace(/[^0-9+]/g, '')}`,
    email: raw?.email || SITE.email,
    workingHours: raw?.workingHours || '',
    mapEmbedUrl: raw?.mapEmbedUrl,
    zaloUrl: raw?.zaloUrl,
    raw,
  }
})

export const getSolutions = cache(async (featuredOnly = false) => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'solutions',
    ...PUBLIC,
    where: featuredOnly ? { isFeatured: { equals: true } } : undefined,
    sort: 'sortOrder',
    pagination: false,
    depth: 1,
    locale: 'vi',
  })
  return res.docs
})

export const getSolutionBySlug = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'solutions', ...PUBLIC, where: { slug: { equals: slug } }, limit: 1, depth: 1, locale: 'vi' })
  return res.docs[0] ?? null
})

/** Lọc danh sách quan hệ sản phẩm chỉ còn sản phẩm công khai (khách không đọc được SP pending nên chúng chỉ là id) */
export async function publicProductCards(rel: unknown[] | null | undefined): Promise<ProductCard[]> {
  const ids = (rel ?? []).map((r) => (r && typeof r === 'object' ? (r as Product).id : String(r))).filter(Boolean)
  if (!ids.length) return []
  return getProductCardsByIds(ids)
}

export const getProjects = cache(async (opts: { featuredOnly?: boolean; solutionId?: string } = {}) => {
  const payload = await getPayloadClient()
  const and: Where[] = []
  if (opts.featuredOnly) and.push({ isFeatured: { equals: true } })
  if (opts.solutionId) and.push({ solutions: { in: [opts.solutionId] } })
  const res = await payload.find({
    collection: 'projects',
    ...PUBLIC,
    where: and.length ? { and } : undefined,
    sort: ['sortOrder', '-year'],
    pagination: false,
    depth: 1,
    locale: 'vi',
  })
  return res.docs
})

export const getProjectBySlug = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'projects', ...PUBLIC, where: { slug: { equals: slug } }, limit: 1, depth: 1, locale: 'vi' })
  return res.docs[0] ?? null
})

export const POSTS_PER_PAGE = 12

export const getPosts = cache(async (page = 1, category?: string) => {
  const payload = await getPayloadClient()
  return payload.find({
    collection: 'posts',
    ...PUBLIC,
    where: category ? { category: { equals: category } } : undefined,
    sort: '-publishedAt',
    page,
    limit: POSTS_PER_PAGE,
    depth: 1,
    locale: 'vi',
  })
})

export const getPostBySlug = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'posts', ...PUBLIC, where: { slug: { equals: slug } }, limit: 1, depth: 1, locale: 'vi' })
  return res.docs[0] ?? null
})

export const getPageBySlug = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'pages', ...PUBLIC, where: { slug: { equals: slug } }, limit: 1, depth: 1, locale: 'vi' })
  return res.docs[0] ?? null
})

export const getHomeBrands = cache(async () => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'brands', ...PUBLIC, where: { showOnHome: { equals: true } }, sort: 'sortOrder', pagination: false, depth: 1 })
  return res.docs
})

export const DOCS_PER_PAGE = 20

export async function getPublicDocuments(opts: { page?: number; brandId?: string; docType?: string; q?: string }) {
  const payload = await getPayloadClient()
  const and: Where[] = []
  if (opts.brandId) and.push({ brand: { equals: opts.brandId } })
  if (opts.docType) and.push({ docType: { equals: opts.docType } })
  if (opts.q) and.push({ title: { like: opts.q } })
  return payload.find({
    collection: 'documents',
    ...PUBLIC,
    where: and.length ? { and } : undefined,
    sort: '-updatedAt',
    page: opts.page ?? 1,
    limit: DOCS_PER_PAGE,
    depth: 1,
  })
}
