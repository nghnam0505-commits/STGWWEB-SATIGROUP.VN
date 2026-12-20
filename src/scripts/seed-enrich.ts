/**
 * Bổ sung thông số + ảnh sản phẩm tra cứu từ trang chính thức của hãng (seed/enrichment/*.json).
 * - Chỉ THÊM vào chỗ trống: không ghi đè thông số/ảnh/mô tả đã có (kể cả do người dùng nhập)
 * - Thông số thêm vào luôn "chưa xác minh", kèm link nguồn; ảnh ghi nguồn, chưa xác minh quyền
 * - KHÔNG đổi trạng thái xác minh / công khai của sản phẩm
 * - Ảnh được tải trực tiếp từ website hãng lúc chạy (cần Internet); lỗi tải thì bỏ qua ảnh đó
 * Chạy: pnpm seed:enrich   (chạy lại an toàn)
 */
import config from '@payload-config'
import fs from 'node:fs'
import path from 'node:path'
import { getPayload } from 'payload'

import { IMAGE_TYPES, isSafeImageUrl, MAX_IMAGE_BYTES, normalizeSpecValue } from '@/lib/catalog/enrich'
import type { SpecDefinition } from '@/payload-types'

type Item = { code: string; model?: string; official_url?: string; specs?: Record<string, string>; images?: string[]; short_description?: string }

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

// Bỏ ảnh không phải ảnh sản phẩm (bìa datasheet, logo, banner)
const NOT_PRODUCT = /cover-datasheet|logo|banner|icon|sprite|placeholder/i

async function download(url: string): Promise<{ data: Buffer; mimetype: string; ext: string } | null> {
  if (!isSafeImageUrl(url) || NOT_PRODUCT.test(url)) return null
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
          source: `Ảnh chính thức từ ${host}${source ? ` (trang sản phẩm: ${source})` : ''} – ${url}`.slice(0, 1000),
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
payload.logger.info(`Cập nhật ${nProducts} sản phẩm: +${nSpecs} thông số (chưa xác minh), +${nImgs} ảnh, +${nDesc} mô tả ngắn; ${nImgFail} ảnh không tải được (bỏ qua)`)
payload.logger.info('Xong.')
process.exit(0)
