/**
 * Seed catalog: định nghĩa thông số, danh mục, thương hiệu và sản phẩm từ mọi file seed/catalog-*.csv
 * (300 mã khởi tạo + mỗi đợt mở rộng một file). Cột product_name (không bắt buộc) là tên hiển thị; bỏ trống thì dùng "hãng + model".
 * Tất cả sản phẩm ở trạng thái pending_verification / draft / liên hệ báo giá. Không tạo giá, P/N, thông số.
 * Chạy: pnpm seed:catalog  (idempotent)
 */
import config from '@payload-config'
import fs from 'fs'
import path from 'path'
import { getPayload } from 'payload'

import { parseCsv } from '@/lib/catalog/csv'
import { normalizeModel, slugify } from '@/lib/catalog/normalize'

import { CATEGORIES, SPEC_DEFINITIONS } from './catalog-data'

const payload = await getPayload({ config })
const ctx = { skipAudit: true }

const specIds = new Map<string, string>()
for (const [i, spec] of SPEC_DEFINITIONS.entries()) {
  const found = await payload.find({ collection: 'spec-definitions', where: { key: { equals: spec.key } }, limit: 1, overrideAccess: true })
  const data = {
    key: spec.key,
    label: spec.label,
    dataType: spec.dataType,
    unit: spec.unit,
    options: (spec.options ?? []).map((value) => ({ value })),
    groupLabel: spec.group,
    filterable: spec.filterable ?? false,
    showInCard: spec.showInCard ?? false,
    comparable: true,
    sortOrder: i,
  }
  const doc = found.docs[0] ?? (await payload.create({ collection: 'spec-definitions', data, overrideAccess: true, context: ctx }))
  specIds.set(spec.key, String(doc.id))
}
payload.logger.info(`Định nghĩa thông số: ${specIds.size}`)

const categoryIds = new Map<string, string>()
for (const [i, cat] of CATEGORIES.entries()) {
  const found = await payload.find({ collection: 'categories', where: { slug: { equals: cat.slug } }, limit: 1, overrideAccess: true })
  const data = {
    name: cat.name,
    slug: cat.slug,
    code: cat.code,
    description: cat.description,
    sortOrder: i,
    specDefinitions: cat.specs.map((key) => ({ definition: specIds.get(key)!, requiredForVerified: false })),
  }
  const doc = found.docs[0] ?? (await payload.create({ collection: 'categories', data, overrideAccess: true, context: ctx }))
  // Danh mục đã có: chỉ gắn thêm thông số mới, giữ nguyên thứ tự và thiết lập người quản trị đã chỉnh
  if (found.docs[0]) {
    const current = (doc.specDefinitions ?? []).map((s) => ({ ...s, definition: String(typeof s.definition === 'object' ? s.definition.id : s.definition) }))
    const have = new Set(current.map((s) => s.definition))
    const missing = data.specDefinitions.filter((s) => !have.has(s.definition))
    if (missing.length) {
      await payload.update({ collection: 'categories', id: doc.id, data: { specDefinitions: [...current, ...missing] }, overrideAccess: true, context: { skipAudit: true } })
      payload.logger.info(`Danh mục ${cat.slug}: gắn thêm ${missing.length} thông số`)
    }
  }
  categoryIds.set(cat.slug, String(doc.id))
}
payload.logger.info(`Danh mục: ${categoryIds.size}`)

const seedDir = path.resolve(process.cwd(), 'seed')
const rows = fs.readdirSync(seedDir).filter((f) => /^catalog-.*\.csv$/.test(f)).sort().flatMap((f) => parseCsv(fs.readFileSync(path.join(seedDir, f), 'utf8')))

const brandIds = new Map<string, string>()
for (const name of [...new Set(rows.map((r) => r.brand))].sort()) {
  const found = await payload.find({ collection: 'brands', where: { name: { equals: name } }, limit: 1, overrideAccess: true })
  const doc =
    found.docs[0] ??
    (await payload.create({ collection: 'brands', data: { name, slug: slugify(name), partnerStatus: 'none' }, overrideAccess: true, context: ctx }))
  brandIds.set(name, String(doc.id))
}
payload.logger.info(`Thương hiệu: ${brandIds.size}`)

let created = 0
let skipped = 0
for (const r of rows) {
  const brand = brandIds.get(r.brand)!
  const exists = await payload.find({
    collection: 'products',
    where: { and: [{ brand: { equals: brand } }, { modelNormalized: { equals: normalizeModel(r.manufacturer_model) } }] },
    limit: 1,
    overrideAccess: true,
  })
  if (exists.totalDocs) {
    skipped++
    continue
  }
  const product = await payload.create({
    collection: 'products',
    overrideAccess: true,
    context: ctx,
    data: {
      productCode: r.product_code,
      brand,
      manufacturerModel: r.manufacturer_model,
      name: r.product_name || `${r.brand} ${r.manufacturer_model}`,
      slug: slugify(`${r.brand} ${r.manufacturer_model}`),
      primaryCategory: categoryIds.get(r.category_slug)!,
      modelKind: r.model_kind_goi_y === 'family_or_series' ? 'family_or_series' : 'model',
      verificationStatus: 'pending_verification',
      publishStatus: 'draft',
      priceDisplay: 'request_quote',
      verificationNote: [r.priority === 'high' ? 'Ưu tiên xác minh.' : '', r.note].filter(Boolean).join(' ') || undefined,
    },
  })
  if (r.stock_status === 'owner_declared_stock') {
    const variant = await payload.find({ collection: 'product-variants', where: { product: { equals: product.id } }, limit: 1, overrideAccess: true })
    if (variant.docs[0]) {
      await payload.create({
        collection: 'inventory-references',
        overrideAccess: true,
        context: ctx,
        data: { variant: variant.docs[0].id, externalSystem: 'manual', stockStatus: 'owner_declared_stock' },
      })
    }
  }
  created++
}
payload.logger.info(`Sản phẩm: tạo mới ${created}, đã có ${skipped}, tổng file ${rows.length}`)
process.exit(0)
