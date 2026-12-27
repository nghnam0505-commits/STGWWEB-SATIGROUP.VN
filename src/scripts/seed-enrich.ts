/**
 * Bổ sung thông số, ảnh, mô tả ngắn và mô tả chi tiết đã tra cứu, kèm link nguồn (seed/enrichment/*.json).
 * - Chỉ THÊM vào chỗ trống: không ghi đè thông số/ảnh/mô tả đã có (kể cả do người dùng nhập)
 * - Thông số thêm vào luôn "chưa xác minh", kèm link nguồn; ảnh ghi nguồn, chưa xác minh quyền
 * - KHÔNG đổi trạng thái xác minh / công khai của sản phẩm
 * - Ảnh được tải trực tiếp từ website nguồn lúc chạy (cần Internet); lỗi tải thì bỏ qua ảnh đó
 * - Tải logo cho hãng chưa có logo từ seed/assets/brand-logos.json
 * - Cuối cùng điền SEO mặc định (meta title/description/ảnh OG) cho sản phẩm còn trống,
 *   và thay mô tả SEO tự sinh kiểu chung chung bằng mô tả ngắn khi đã có (không đụng nội dung tự nhập)
 * Chạy: pnpm seed:enrich   (chạy lại an toàn)
 */
import config from '@payload-config'
import fs from 'node:fs'
import path from 'node:path'
import { getPayload } from 'payload'

import { IMAGE_TYPES, isProductImageUrl, isSafeImageUrl, MAX_IMAGE_BYTES, normalizeSpecValue } from '@/lib/catalog/enrich'
import { isStaleAutoSeoDescription } from '@/lib/catalog/seo'
import { lexical, type SimpleBlock } from '@/lib/lexical'
import type { SpecDefinition } from '@/payload-types'

type Item = { code: string; model?: string; official_url?: string; specs?: Record<string, string>; images?: string[]; short_description?: string; full_description?: SimpleBlock[] }

const payload = await getPayload({ config })
const sys = () => ({ overrideAccess: true, context: { skipAudit: true } }) as const
const DIR = path.resolve(process.cwd(), 'seed/enrichment')
const noImages = process.argv.includes('--no-images')

const items = new Map<string, Item>()
for (const f of fs.readdirSync(DIR).filter((x) => x.endsWith('.json')).sort()) {
  const data = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')) as { products?: Item[] }
  for (const it of data.products ?? []) if (it.code) items.set(it.code.trim().toUpperCase(), it)
}
payload.logger.info(`Dữ liệu tra cứu: ${items.size} sản phẩm`)

const defs = await payload.find({ collection: 'spec-definitions', pagination: false, depth: 0, overrideAccess: true })
const defByKey = new Map(defs.docs.map((d) => [d.key, d as SpecDefinition]))

async function download(url: string, allowLogo = false): Promise<{ data: Buffer; mimetype: string; ext: string } | null> {
  if (!(allowLogo ? isSafeImageUrl(url) : isProductImageUrl(url))) return null
  try {
    const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'User-Agent': 'Mozilla/5.0 (compatible; SatiGroupCatalog/1.0)' } })
    if (!res.ok) return null
    const mimetype = (res.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase()
    const ext = IMAGE_TYPES[mimetype]
    if (!ext) return null
    const buf = Buffer.from(await res.arrayBuffer())
    if (buf.length < 2000 || buf.length > MAX_IMAGE_BYTES) return null
    return { data: buf, mimetype, ext }
  } catch {
    return null
  }
}

let nSpecs = 0
let nImgs = 0
let nImgFail = 0
let nDesc = 0
let nFull = 0
let nProducts = 0
for (const [code, it] of items) {
  const found = await payload.find({ collection: 'products', where: { productCode: { equals: code } }, limit: 1, depth: 0, overrideAccess: true, locale: 'vi' })
  const p = found.docs[0]
  if (!p) continue
  const data: Record<string, unknown> = {}
  const source = it.official_url && /^https?:\/\//.test(it.official_url) ? it.official_url : null

  // Thông số: chỉ thêm định nghĩa chưa có dòng nào
  const specs = [...(p.specifications ?? [])]
  const have = new Set(specs.map((s) => String(typeof s.definition === 'object' ? s.definition?.id : s.definition)))
  let added = 0
  for (const [key, raw] of Object.entries(it.specs ?? {})) {
    const def = defByKey.get(key)
    if (!def || have.has(def.id)) continue
    const v = normalizeSpecValue(def, raw)
    if (!v) continue
    specs.push({ definition: def.id, ...v, sourceUrl: source, verified: false } as never)
    have.add(def.id)
    added++
  }
  if (added) {
    data.specifications = specs.map((s) => ({ ...s, definition: typeof s.definition === 'object' ? s.definition?.id : s.definition }))
    nSpecs += added
  }

  if (!p.shortDescription && it.short_description) {
    data.shortDescription = it.short_description.slice(0, 500)
    nDesc++
  }

  if (!p.fullDescription && it.full_description?.length) {
    data.fullDescription = lexical(it.full_description)
    nFull++
  }

  // Ảnh: chỉ khi sản phẩm chưa có ảnh nào
  if (!noImages && !(p.gallery ?? []).length && it.images?.length) {
    const gallery: { image: string; isMain: boolean }[] = []
    for (const [i, url] of it.images.slice(0, 3).entries()) {
      const file = await download(url)
      if (!file) {
        nImgFail++
        continue
      }
      const host = new URL(url).hostname
      const media = await payload.create({
        collection: 'media',
        ...sys(),
        data: {
          alt: `${p.name} – ảnh ${gallery.length + 1}`,
          source: `Ảnh từ ${host}${source ? ` (trang sản phẩm: ${source})` : ''} – ${url}`.slice(0, 1000),
          rightsVerified: false,
        },
        file: { data: file.data, mimetype: file.mimetype, name: `sp-${code.toLowerCase()}-${i + 1}.${file.ext}`, size: file.data.length },
      })
      gallery.push({ image: media.id, isMain: gallery.length === 0 })
    }
    if (gallery.length) {
      data.gallery = gallery
      nImgs += gallery.length
    }
  }

  if (Object.keys(data).length) {
    await payload.update({ collection: 'products', id: p.id, ...sys(), data, locale: 'vi' })
    nProducts++
  }
}
// Logo hãng còn thiếu
const LOGOS = path.resolve(process.cwd(), 'seed/assets/brand-logos.json')
if (!noImages && fs.existsSync(LOGOS)) {
  // Mỗi hãng có thể có nhiều link dự phòng; dùng link đầu tiên tải được
  const logos = JSON.parse(fs.readFileSync(LOGOS, 'utf8')) as Record<string, { url: string; source: string }[]>
  let nLogo = 0
  for (const [slug, list] of Object.entries(logos)) {
    const b = (await payload.find({ collection: 'brands', where: { slug: { equals: slug } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
    if (!b || b.logo) continue
    let file: Awaited<ReturnType<typeof download>> = null
    let l = list[0]
    for (const cand of list) {
      file = await download(cand.url, true)
      if (file) {
        l = cand
        break
      }
    }
    if (!file || !l) {
      payload.logger.warn(`Không tải được logo ${slug}`)
      continue
    }
    const media = await payload.create({
      collection: 'media',
      ...sys(),
      data: { alt: `Logo ${b.name}`, source: l.source, rightsVerified: false },
      file: { data: file.data, mimetype: file.mimetype, name: `logo-${slug}.${file.ext}`, size: file.data.length },
    })
    await payload.update({ collection: 'brands', id: b.id, ...sys(), data: { logo: media.id } })
    nLogo++
  }
  payload.logger.info(`Logo hãng: thêm ${nLogo}`)
}

// SEO mặc định cho mọi sản phẩm còn trống (hook của Products tự điền khi lưu)
let nSeo = 0
let nSeoFresh = 0
const relId = (v: unknown) => String(v && typeof v === 'object' ? (v as { id?: unknown }).id : v)
const names = async (collection: 'brands' | 'categories') => {
  const r = await payload.find({ collection, pagination: false, depth: 0, overrideAccess: true })
  return new Map(r.docs.map((d) => [String(d.id), d.name]))
}
const [brandNames, categoryNames] = await Promise.all([names('brands'), names('categories')])
const all = await payload.find({ collection: 'products', pagination: false, depth: 0, overrideAccess: true, locale: 'vi' })
for (const p of all.docs) {
  const seo = (p.seo ?? {}) as { title?: string | null; description?: string | null; ogImage?: unknown }
  const hasImage = (p.gallery ?? []).length > 0
  const stale = isStaleAutoSeoDescription(seo.description, {
    name: p.name,
    model: p.manufacturerModel,
    brand: brandNames.get(relId(p.brand)),
    category: categoryNames.get(relId(p.primaryCategory)),
    shortDescription: p.shortDescription,
  })
  if (!stale && seo.title && seo.description && (seo.ogImage || !hasImage)) continue
  // Xóa mô tả cũ để hook sinh lại từ mô tả ngắn
  await payload.update({ collection: 'products', id: p.id, ...sys(), data: stale ? { seo: { ...p.seo, description: null } } : {}, locale: 'vi' })
  if (stale) nSeoFresh++
  else nSeo++
}
payload.logger.info(`SEO: điền mặc định cho ${nSeo} sản phẩm, làm mới mô tả cho ${nSeoFresh} sản phẩm`)

payload.logger.info(`Cập nhật ${nProducts} sản phẩm: +${nSpecs} thông số (chưa xác minh), +${nImgs} ảnh, +${nDesc} mô tả ngắn, +${nFull} mô tả chi tiết; ${nImgFail} ảnh không tải được (bỏ qua)`)
payload.logger.info('Xong.')
process.exit(0)
