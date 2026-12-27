import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

import { parseCsv } from '@/lib/catalog/csv'
import { isProductImageUrl, normalizeSpecValue } from '@/lib/catalog/enrich'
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

describe.each([
  { batch: 'Hội nghị truyền hình, AV', csv: 'catalog-hoi-nghi-av-60.csv', files: ['avc-4-yealink-phong-hop', 'avc-4-yealink-am-thanh-phu-kien', 'avc-4-grandstream'], categoryCode: 'AVC' },
  { batch: 'Thiết bị lưu trữ', csv: 'catalog-luu-tru.csv', files: ['sto-hdd', 'sto-ssd', 'sto-ram'], categoryCode: 'STO' },
  { batch: 'Máy chủ & lưu trữ', csv: 'catalog-may-chu-luu-tru-100.csv', files: ['srv-4-synology', 'srv-4-dell', 'srv-4-hpe', 'srv-4-lenovo-cisco'], categoryCode: 'SRV' },
  { batch: 'Camera giám sát', csv: 'catalog-camera-200.csv', files: ['cam-3-hikvision', 'cam-3-dahua', 'cam-3-hanwha'], categoryCode: 'CAM' },
  { batch: 'Network & Wi-Fi', csv: 'catalog-network-150.csv', files: ['net-4-reyee', 'net-4-ruijie', 'net-4-cisco', 'net-4-aruba'], categoryCode: 'NET' },
  { batch: 'Tủ rack, PDU', csv: 'catalog-rack-pdu-100.csv', files: ['dcr-4-tu-rack', 'dcr-4-pdu-phu-kien'], categoryCode: 'DCR' },
  { batch: 'Máy tính, máy in', csv: 'catalog-may-tinh-may-in-150.csv', files: ['off-4-may-tinh-de-ban', 'off-4-laptop', 'off-4-may-in-thiet-bi'], categoryCode: 'OFF' },
  { batch: 'Nội thất văn phòng', csv: 'catalog-noi-that-60.csv', files: ['int-4-ban-hop', 'int-4-ban-lam-viec', 'int-4-tu-ghe'], categoryCode: 'INT' },
])('Nội dung đợt $batch', ({ csv, files, categoryCode }) => {
  type Item = { code: string; official_url: string; specs: Record<string, string>; images: string[]; short_description: string; full_description: unknown[] }
  const items = files.flatMap(
    (f) => (JSON.parse(fs.readFileSync(path.join(seedDir, 'enrichment', `${f}.json`), 'utf8')) as { products: Item[] }).products,
  )
  const category = CATEGORIES.find((c) => c.code === categoryCode)!
  const defs = new Map(SPEC_DEFINITIONS.map((s) => [s.key, { ...s, options: (s.options ?? []).map((value) => ({ value })) }]))

  it('mỗi mã trong CSV có đúng một bản ghi nội dung', () => {
    const codes = parseCsv(fs.readFileSync(path.join(seedDir, csv), 'utf8')).map((r) => r.product_code)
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
        !it.images.every(isProductImageUrl) ||
        it.short_description.length < 60 ||
        it.short_description.length > 170 ||
        !it.full_description.length,
    )
    expect(bad.map((i) => i.code)).toEqual([])
  })
})
