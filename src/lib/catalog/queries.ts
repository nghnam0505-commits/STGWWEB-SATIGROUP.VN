import config from '@payload-config'
import { getPayload, type Where } from 'payload'
import { cache } from 'react'

import type { Brand, Category, Document as DocumentDoc, Media, Product, SpecDefinition } from '@/payload-types'

import { PAGE_SIZE } from './constants'
import { facetLabel, facetValues, formatSpecValue, priceLabel, type PriceInfo, type SortValue, type SpecDef } from './format'
import { searchPublicProducts } from './search'

/**
 * Lớp truy vấn catalog cho website công khai.
 * Mọi truy vấn chạy với overrideAccess: false và KHÔNG có user → quyền "khách" của từng collection được áp dụng:
 * chỉ sản phẩm verified + published, chỉ giá công khai, chỉ tài liệu công khai đã xác minh.
 */
export const getPayloadClient = cache(async () => getPayload({ config }))

const PUBLIC = { overrideAccess: false } as const

export type ProductCard = {
  id: string
  slug: string
  name: string
  manufacturerModel: string
  productCode: string | null
  modelKind: 'model' | 'family_or_series'
  brand: { name: string; slug: string } | null
  category: { name: string; slug: string; code: string | null } | null
  image: { url: string; alt: string; width?: number | null; height?: number | null } | null
  shortDescription: string | null
  price: ReturnType<typeof priceLabel>
  cardSpecs: { label: string; value: string }[]
  isNew: boolean
  isFeatured: boolean
}

export type Facet = { key: string; label: string; options: { value: string; label: string; count: number }[] }

const asObj = <T extends { id: string }>(v: unknown): T | null => (v && typeof v === 'object' && 'id' in v ? (v as T) : null)
const idOf = (v: unknown): string | null => (v == null ? null : typeof v === 'object' ? String((v as { id: string }).id) : String(v))

function toSpecDef(d: SpecDefinition): SpecDef {
  return {
    id: d.id,
    key: d.key,
    label: d.label,
    dataType: d.dataType,
    unit: d.unit,
    groupLabel: d.groupLabel,
    filterable: d.filterable,
    comparable: d.comparable,
    showInCard: d.showInCard,
    sortOrder: d.sortOrder,
  }
}

/** Chỉ thông số đã xác minh, có định nghĩa và có giá trị */
export function verifiedSpecs(p: Pick<Product, 'specifications'>) {
  return (p.specifications ?? [])
    .filter((s) => s.verified)
    .map((s) => {
      const def = asObj<SpecDefinition>(s.definition)
      if (!def) return null
      const d = toSpecDef(def)
      const value = formatSpecValue(d, s)
      return value ? { def: d, value, raw: s } : null
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .sort((a, b) => (a.def.sortOrder ?? 0) - (b.def.sortOrder ?? 0))
}

function mainImage(p: Pick<Product, 'gallery'>): ProductCard['image'] {
  const items = p.gallery ?? []
  const pick = items.find((g) => g.isMain) ?? items[0]
  const m = asObj<Media>(pick?.image)
  if (!m?.url) return null
  return { url: m.sizes?.card?.url || m.url, alt: m.alt, width: m.sizes?.card?.width ?? m.width, height: m.sizes?.card?.height ?? m.height }
}

/** Giá công khai hiện hành của biến thể mặc định, theo sản phẩm */
async function publicPrices(productIds: string[]): Promise<Map<string, PriceInfo>> {
  const out = new Map<string, PriceInfo>()
  if (!productIds.length) return out
  const payload = await getPayloadClient()
  const variants = await payload.find({
    collection: 'product-variants',
    ...PUBLIC,
    where: { and: [{ product: { in: productIds } }, { isDefault: { equals: true } }] },
    pagination: false,
    depth: 0,
    select: { product: true },
  })
  const variantToProduct = new Map(variants.docs.map((v) => [v.id, idOf(v.product)!]))
  if (!variantToProduct.size) return out
  const now = new Date().toISOString()
  const prices = await payload.find({
    collection: 'product-prices',
    ...PUBLIC,
    where: {
      and: [
        { variant: { in: Array.from(variantToProduct.keys()) } },
        { priceType: { equals: 'public' } },
        { amount: { greater_than: 0 } },
        { or: [{ validFrom: { exists: false } }, { validFrom: { less_than_equal: now } }] },
        { or: [{ validTo: { exists: false } }, { validTo: { greater_than: now } }] },
      ],
    },
    sort: '-validFrom',
    pagination: false,
    depth: 0,
  })
  for (const pr of prices.docs) {
    const pid = variantToProduct.get(idOf(pr.variant)!)
    if (pid && !out.has(pid)) out.set(pid, { amount: pr.amount, currency: (pr.currency ?? 'VND') as 'VND' | 'USD', vatIncluded: pr.vatIncluded ?? true })
  }
  return out
}

function toCard(p: Product, prices: Map<string, PriceInfo>): ProductCard {
  const brand = asObj<Brand>(p.brand)
  const cat = asObj<Category>(p.primaryCategory)
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    manufacturerModel: p.manufacturerModel,
    productCode: p.productCode ?? null,
    modelKind: p.modelKind ?? 'model',
    brand: brand ? { name: brand.name, slug: brand.slug } : null,
    category: cat ? { name: cat.name, slug: cat.slug, code: cat.code ?? null } : null,
    image: mainImage(p),
    shortDescription: p.shortDescription ?? null,
    price: priceLabel(p.priceDisplay, prices.get(p.id) ?? null),
    cardSpecs: verifiedSpecs(p)
      .filter((s) => s.def.showInCard)
      .slice(0, 4)
      .map((s) => ({ label: s.def.label, value: s.value })),
    isNew: Boolean(p.isNew),
    isFeatured: Boolean(p.isFeatured),
  }
}

const CARD_SELECT = {
  brand: true,
  manufacturerModel: true,
  name: true,
  slug: true,
  primaryCategory: true,
  categories: true,
  modelKind: true,
  shortDescription: true,
  // Chọn rõ từng trường con: "specifications: true" không nạp valueOptions (hasMany text lưu ở bảng riêng)
  specifications: {
    id: true,
    definition: true,
    variant: true,
    valueText: true,
    valueNumber: true,
    valueNumberMax: true,
    valueBool: true,
    valueOptions: true,
    verified: true,
  },
  gallery: true,
  priceDisplay: true,
  isFeatured: true,
  isNew: true,
  productCode: true,
  updatedAt: true,
} as const

export type ListParams = {
  categoryId?: string
  brandId?: string
  q?: string
  brandSlugs?: string[]
  filters?: Record<string, string[]>
  sort?: SortValue
  page?: number
  pageSize?: number
}

export type ListResult = {
  docs: ProductCard[]
  total: number
  page: number
  totalPages: number
  facets: Facet[]
  brandFacet: { value: string; label: string; count: number }[]
}

/**
 * Danh sách sản phẩm công khai + bộ lọc động theo thông số của danh mục.
 * Với quy mô catalog hiện tại (vài trăm – vài nghìn mã), lọc/đếm facet trong bộ nhớ là đủ nhanh và đơn giản.
 * Xem docs/known-issues.md nếu catalog vượt ~10.000 mã.
 */
export async function listPublicProducts(params: ListParams, filterDefs: SpecDef[] = []): Promise<ListResult> {
  const payload = await getPayloadClient()
  const pageSize = params.pageSize ?? PAGE_SIZE
  const and: Where[] = []
  if (params.categoryId) and.push({ categories: { in: [params.categoryId] } })
  if (params.brandId) and.push({ brand: { equals: params.brandId } })

  let rankedIds: string[] | null = null
  if (params.q && params.q.trim()) {
    const hits = await searchPublicProducts(payload, params.q, { limit: 50 })
    rankedIds = hits.map((h) => h.id)
    if (!rankedIds.length) return { docs: [], total: 0, page: 1, totalPages: 0, facets: [], brandFacet: [] }
    and.push({ id: { in: rankedIds } })
  }

  const res = await payload.find({
    collection: 'products',
    ...PUBLIC,
    where: and.length ? { and } : undefined,
    pagination: false,
    depth: 1,
    select: CARD_SELECT,
    locale: 'vi',
  })
  let all = res.docs as Product[]

  // Facet thương hiệu (đếm trước khi lọc thương hiệu, sau lọc thông số)
  const specFilters = params.filters ?? {}
  const defsByKey = new Map(filterDefs.map((d) => [d.key, d]))
  const matchesSpecs = (p: Product, skipKey?: string) =>
    Object.entries(specFilters).every(([key, wanted]) => {
      if (key === skipKey) return true
      const def = defsByKey.get(key)
      if (!def) return true
      const vals = new Set(
        (p.specifications ?? [])
          .filter((s) => s.verified && idOf(s.definition) === def.id)
          .flatMap((s) => facetValues(def, s)),
      )
      return wanted.some((w) => vals.has(w))
    })
  const brandSlugOf = (p: Product) => asObj<Brand>(p.brand)?.slug ?? ''
  const brandSet = new Set(params.brandSlugs ?? [])
  const matchesBrand = (p: Product) => !brandSet.size || brandSet.has(brandSlugOf(p))

  const brandCounts = new Map<string, { label: string; count: number }>()
  for (const p of all) {
    if (!matchesSpecs(p)) continue
    const b = asObj<Brand>(p.brand)
    if (!b) continue
    const cur = brandCounts.get(b.slug) ?? { label: b.name, count: 0 }
    cur.count++
    brandCounts.set(b.slug, cur)
  }

  // Facet thông số: đếm theo các bộ lọc khác (trừ chính nó) để người dùng chọn thêm giá trị cùng nhóm
  const facets: Facet[] = []
  for (const def of filterDefs) {
    const counts = new Map<string, number>()
    for (const p of all) {
      if (!matchesBrand(p) || !matchesSpecs(p, def.key)) continue
      const vals = new Set(
        (p.specifications ?? []).filter((s) => s.verified && idOf(s.definition) === def.id).flatMap((s) => facetValues(def, s)),
      )
      for (const v of vals) counts.set(v, (counts.get(v) ?? 0) + 1)
    }
    if (!counts.size) continue
    const options = Array.from(counts.entries())
      .map(([value, count]) => ({ value, label: facetLabel(def, value), count }))
      .sort((a, b) =>
        def.dataType === 'number' || def.dataType === 'range' ? Number(a.value) - Number(b.value) : a.label.localeCompare(b.label, 'vi'),
      )
    facets.push({ key: def.key, label: def.label, options })
  }

  all = all.filter((p) => matchesBrand(p) && matchesSpecs(p))

  // Sắp xếp
  const sort = params.sort ?? 'relevance'
  if (sort === 'relevance' && rankedIds) {
    const rank = new Map(rankedIds.map((id, i) => [id, i]))
    all.sort((a, b) => (rank.get(a.id) ?? 999) - (rank.get(b.id) ?? 999))
  } else if (sort === 'newest') {
    all.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  } else {
    const dir = sort === '-name' ? -1 : 1
    all.sort((a, b) => {
      if (sort === 'relevance') {
        const f = Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured))
        if (f) return f
      }
      return dir * a.name.localeCompare(b.name, 'vi')
    })
  }

  const total = all.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const page = Math.min(Math.max(1, params.page ?? 1), totalPages)
  const slice = all.slice((page - 1) * pageSize, page * pageSize)
  const prices = await publicPrices(slice.map((p) => p.id))

  return {
    docs: slice.map((p) => toCard(p, prices)),
    total,
    page,
    totalPages,
    facets,
    brandFacet: Array.from(brandCounts.entries())
      .map(([value, v]) => ({ value, label: v.label, count: v.count }))
      .sort((a, b) => a.label.localeCompare(b.label, 'vi')),
  }
}

export const getCategories = cache(async () => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'categories', ...PUBLIC, pagination: false, depth: 0, sort: 'sortOrder', locale: 'vi' })
  return res.docs
})

/** Số sản phẩm công khai theo danh mục */
export const getCategoryCounts = cache(async () => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'products',
    ...PUBLIC,
    pagination: false,
    depth: 0,
    select: { categories: true, brand: true },
  })
  const byCategory = new Map<string, number>()
  const byBrand = new Map<string, number>()
  for (const p of res.docs) {
    for (const c of p.categories ?? []) {
      const id = idOf(c)!
      byCategory.set(id, (byCategory.get(id) ?? 0) + 1)
    }
    const b = idOf(p.brand)
    if (b) byBrand.set(b, (byBrand.get(b) ?? 0) + 1)
  }
  return { byCategory, byBrand, total: res.docs.length }
})

export const getCategoryBySlug = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'categories',
    ...PUBLIC,
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1,
    locale: 'vi',
  })
  const cat = res.docs[0]
  if (!cat) return null
  const filterDefs = (cat.specDefinitions ?? [])
    .map((r) => asObj<SpecDefinition>(r.definition))
    .filter((d): d is SpecDefinition => Boolean(d?.filterable))
    .map(toSpecDef)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
  return { category: cat, filterDefs }
})

export const getBrands = cache(async () => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'brands', ...PUBLIC, pagination: false, depth: 1, sort: 'name', locale: 'vi' })
  return res.docs
})

export const getBrandBySlug = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'brands', ...PUBLIC, where: { slug: { equals: slug } }, limit: 1, depth: 1, locale: 'vi' })
  return res.docs[0] ?? null
})

export type ProductDetail = {
  product: Product
  card: ProductCard
  specs: ReturnType<typeof verifiedSpecs>
  images: { url: string; alt: string; width?: number | null; height?: number | null }[]
  documents: { id: string; title: string; url: string; docType: string; sourceUrl: string | null; filesize: number | null }[]
  related: ProductCard[]
}

export const getPublicProductBySlug = cache(async (slug: string): Promise<ProductDetail | null> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'products',
    ...PUBLIC,
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
    locale: 'vi',
  })
  const product = res.docs[0]
  if (!product) return null
  const prices = await publicPrices([product.id])

  const images = (product.gallery ?? [])
    .map((g) => asObj<Media>(g.image))
    .filter((m): m is Media => Boolean(m?.url))
    .map((m) => ({ url: m.sizes?.large?.url || m.url!, alt: m.alt, width: m.sizes?.large?.width ?? m.width, height: m.sizes?.large?.height ?? m.height }))

  // Tài liệu: quyền đọc của khách đã lọc chỉ còn tài liệu công khai + đã xác minh; quan hệ không đọc được sẽ chỉ là id
  const documents = (product.documents ?? [])
    .map((d) => asObj<DocumentDoc>(d))
    .filter((d): d is DocumentDoc => Boolean(d?.url && d.isPublic && d.verified))
    .map((d) => ({ id: d.id, title: d.title, url: d.url!, docType: d.docType, sourceUrl: d.sourceUrl ?? null, filesize: d.filesize ?? null }))

  const relatedProducts = (product.related ?? [])
    .map((r) => asObj<Product>(r.product))
    .filter((p): p is Product => Boolean(p && p.publishStatus === 'published' && p.verificationStatus === 'verified'))
  // Bổ sung tự động khi biên tập chưa chọn đủ: cùng danh mục chính, ưu tiên cùng thương hiệu
  const RELATED_MAX = 6
  if (relatedProducts.length < RELATED_MAX) {
    const catId = idOf(product.primaryCategory)
    if (catId) {
      const brandId = idOf(product.brand)
      const exclude = [product.id, ...relatedProducts.map((p) => p.id)]
      const more = await payload.find({
        collection: 'products',
        ...PUBLIC,
        where: { and: [{ primaryCategory: { equals: catId } }, { id: { not_in: exclude } }] },
        limit: 24,
        depth: 1,
        select: CARD_SELECT,
        sort: '-isFeatured',
        locale: 'vi',
      })
      const ranked = [...more.docs].sort((a, b) => Number(idOf(b.brand) === brandId) - Number(idOf(a.brand) === brandId))
      relatedProducts.push(...(ranked.slice(0, RELATED_MAX - relatedProducts.length) as Product[]))
    }
  }
  const relPrices = await publicPrices(relatedProducts.map((p) => p.id))

  return {
    product,
    card: toCard(product, prices),
    specs: verifiedSpecs(product),
    images,
    documents,
    related: relatedProducts.map((p) => toCard(p, relPrices)),
  }
})

/** Thẻ sản phẩm công khai theo danh sách id (giữ thứ tự), dùng cho giải pháp / dự án / tin tức */
export async function getProductCardsByIds(ids: string[]): Promise<ProductCard[]> {
  if (!ids.length) return []
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'products',
    ...PUBLIC,
    where: { id: { in: ids.slice(0, 50) } },
    pagination: false,
    depth: 1,
    select: CARD_SELECT,
    locale: 'vi',
  })
  const prices = await publicPrices(res.docs.map((p) => p.id))
  const order = new Map(ids.map((id, i) => [id, i]))
  return (res.docs as Product[]).sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0)).map((p) => toCard(p, prices))
}

/** Sản phẩm cho trang so sánh (tối đa 4) */
export async function getProductsForCompare(slugs: string[]) {
  const payload = await getPayloadClient()
  const list = slugs.filter((s) => /^[a-z0-9-]{1,140}$/.test(s)).slice(0, 4)
  if (!list.length) return []
  const res = await payload.find({
    collection: 'products',
    ...PUBLIC,
    where: { slug: { in: list } },
    pagination: false,
    depth: 1,
    select: CARD_SELECT,
    locale: 'vi',
  })
  const prices = await publicPrices(res.docs.map((p) => p.id))
  const order = new Map(list.map((s, i) => [s, i]))
  return (res.docs as Product[])
    .sort((a, b) => (order.get(a.slug) ?? 0) - (order.get(b.slug) ?? 0))
    .map((p) => ({ card: toCard(p, prices), specs: verifiedSpecs(p).filter((s) => s.def.comparable !== false) }))
}

/** Danh sách slug công khai cho sitemap (Phase 6) */
export async function getPublicProductSlugs() {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'products', ...PUBLIC, pagination: false, depth: 0, select: { slug: true, updatedAt: true } })
  return res.docs.map((d) => ({ slug: d.slug, updatedAt: d.updatedAt }))
}

/** Sản phẩm công khai theo danh sách slug (điền sẵn form báo giá) – giữ thứ tự slug */
export async function getPublicProductsBySlugs(slugs: string[]) {
  const clean = [...new Set(slugs.map((s) => s.trim()).filter((s) => /^[a-z0-9-]{1,160}$/.test(s)))].slice(0, 20)
  if (!clean.length) return []
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'products',
    ...PUBLIC,
    where: { slug: { in: clean } },
    limit: clean.length,
    depth: 1,
    locale: 'vi',
    select: { slug: true, name: true, manufacturerModel: true, brand: true },
  })
  const bySlug = new Map(res.docs.map((d) => [d.slug, d]))
  return clean
    .map((s) => bySlug.get(s))
    .filter((d): d is NonNullable<typeof d> => Boolean(d))
    .map((d) => ({ id: d.id, slug: d.slug, name: d.name, model: d.manufacturerModel, brand: asObj<Brand>(d.brand)?.name ?? null }))
}
