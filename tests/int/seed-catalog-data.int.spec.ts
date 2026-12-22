import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

import { parseCsv } from '@/lib/catalog/csv'
import { isSafeImageUrl, normalizeSpecValue } from '@/lib/catalog/enrich'
import { normalizeModel, slugify } from '@/lib/catalog/normalize'
import { CATEGORIES, SPEC_DEFINITIONS } from '@/scripts/catalog-data'

const seedDir = path.resolve(process.cwd(), 'seed')
const rows = fs
  .readdirSync(seedDir)
  .filter((f) => /^catalog-.*\.csv$/.test(f))
  .flatMap((f) => parseCsv(fs.readFileSync(path.join(seedDir, f), 'utf8')))

const duplicates = (list: string[]) => list.filter((v, i) => list.indexOf(v) !== i)

describe('Dữ liệu seed/catalog-*.csv', () => {
  it('không trùng mã sản phẩm, model và slug giữa các đợt', () => {
    expect(duplicates(rows.map((r) => r.product_code))).toEqual([])
    expect(duplicates(rows.map((r) => `${r.brand}|${normalizeModel(r.manufacturer_model)}`))).toEqual([])
    expect(duplicates(rows.map((r) => slugify(`${r.brand} ${r.manufacturer_model}`)))).toEqual([])
  })

  it('mọi sản phẩm thuộc danh mục có thật và chưa công khai', () => {
    const slugs = new Set(CATEGORIES.map((c) => c.slug))
    expect(rows.filter((r) => !slugs.has(r.category_slug))).toEqual([])
    expect(rows.filter((r) => r.verification_status !== 'pending_verification' || r.publish_status !== 'draft')).toEqual([])
  })

  it('danh mục chỉ dùng thông số đã định nghĩa', () => {
    const keys = SPEC_DEFINITIONS.map((s) => s.key)
    expect(duplicates(keys)).toEqual([])
    expect(CATEGORIES.flatMap((c) => c.specs).filter((k) => !keys.includes(k))).toEqual([])
  })
})

describe('Thiết bị lưu trữ (sto-*.json)', () => {
  type Item = { code: string; official_url: string; specs: Record<string, string>; images: string[]; short_description: string; full_description: unknown[] }
  const items = ['sto-hdd', 'sto-ssd', 'sto-ram'].flatMap(
    (f) => (JSON.parse(fs.readFileSync(path.join(seedDir, 'enrichment', `${f}.json`), 'utf8')) as { products: Item[] }).products,
  )
  const category = CATEGORIES.find((c) => c.code === 'STO')!
  const defs = new Map(SPEC_DEFINITIONS.map((s) => [s.key, { ...s, options: (s.options ?? []).map((value) => ({ value })) }]))

  it('mỗi mã trong CSV có đúng một bản ghi nội dung', () => {
    const codes = rows.filter((r) => r.category_slug === category.slug).map((r) => r.product_code)
    expect(items.map((i) => i.code).sort()).toEqual(codes.sort())
  })

  it('mọi thông số thuộc danh mục và chuẩn hoá được', () => {
    const bad = items.flatMap((it) =>
      Object.entries(it.specs)
        .filter(([key, raw]) => !category.specs.includes(key) || !normalizeSpecValue(defs.get(key) as never, raw))
        .map(([key, raw]) => `${it.code} ${key}=${raw}`),
    )
    expect(bad).toEqual([])
  })

  it('đủ nguồn, ảnh, mô tả ngắn vừa cho SEO và mô tả chi tiết', () => {
    const bad = items.filter(
      (it) =>
        !/^https:\/\//.test(it.official_url) ||
        !it.images.length ||
        !it.images.every(isSafeImageUrl) ||
        it.short_description.length < 60 ||
        it.short_description.length > 170 ||
        !it.full_description.length,
    )
    expect(bad.map((i) => i.code)).toEqual([])
  })
})
