/**
 * Import/Export Excel: xem trước, lỗi từng dòng, trùng, bỏ qua sản phẩm đã xác minh, ghi + rollback.
 */
import ExcelJS from 'exceljs'
import { createLocalReq, getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { buildExport, buildTemplate, commitImport, planImport, readRows, rollbackBatch, summarize } from '@/lib/catalog/excel'
import config from '@/payload.config'

let payload: Payload
const T = `zi${Date.now().toString(36)}`
const ids: Record<string, string> = {}
let pmReq: Awaited<ReturnType<typeof createLocalReq>>

describe('Import / Export Excel', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    const { totalDocs } = await payload.count({ collection: 'users', overrideAccess: true })
    if (totalDocs === 0) {
      await payload.create({ collection: 'users', overrideAccess: true, data: { email: `${T}-boot@example.test`, password: 'Test-password-123', role: 'viewer' } })
    }
    const pm = await payload.create({
      collection: 'users',
      overrideAccess: true,
      data: { email: `${T}-pm@example.test`, password: 'Test-password-123', role: 'product_manager', active: true },
    })
    pmReq = await createLocalReq({ user: { ...pm, collection: 'users' } }, payload)

    const spec = await payload.create({
      collection: 'spec-definitions',
      overrideAccess: true,
      data: { key: `${T}_layer`, label: 'Layer', dataType: 'enum', options: [{ value: 'L2' }, { value: 'L3' }] },
    })
    ids.spec = spec.id
    ids.cat = (await payload.create({ collection: 'categories', overrideAccess: true, data: { name: `Cat ${T}`, slug: `cat-${T}`, code: T.toUpperCase(), specDefinitions: [{ definition: spec.id }] } })).id
    ids.brand = (await payload.create({ collection: 'brands', overrideAccess: true, data: { name: `Brand ${T}`, slug: `brand-${T}` } })).id
    ids.verified = (
      await payload.create({
        collection: 'products',
        overrideAccess: true,
        data: { brand: ids.brand, manufacturerModel: `V-${T}`, primaryCategory: ids.cat, name: `V ${T}`, slug: `v-${T}`, verificationStatus: 'verified', publishStatus: 'published' },
      })
    ).id
  })

  afterAll(async () => {
    await payload.delete({ collection: 'products', where: { brand: { equals: ids.brand } }, overrideAccess: true })
    await payload.delete({ collection: 'import-batches', where: { fileName: { like: T } }, overrideAccess: true })
    await payload.delete({ collection: 'brands', where: { id: { equals: ids.brand } }, overrideAccess: true })
    await payload.delete({ collection: 'categories', where: { id: { equals: ids.cat } }, overrideAccess: true })
    await payload.delete({ collection: 'spec-definitions', where: { id: { equals: ids.spec } }, overrideAccess: true })
    await payload.delete({ collection: 'users', where: { email: { like: T } }, overrideAccess: true })
  })

  const brand = () => `Brand ${T}`
  const cat = () => T.toUpperCase()

  it('file mẫu có sheet SanPham với cột thông số, đọc lại được', async () => {
    const buf = await buildTemplate(payload)
    const wb = new ExcelJS.Workbook()
    await wb.xlsx.load(buf as unknown as ArrayBuffer)
    expect(wb.worksheets.map((w) => w.name)).toEqual(['SanPham', 'HuongDan', 'ThongSo'])
    const headers = (wb.worksheets[0].getRow(1).values as string[]).filter(Boolean)
    expect(headers).toContain('manufacturer_model')
    expect(headers).toContain(`spec.${T}_layer`)
  })

  it('xem trước: báo lỗi từng dòng, trùng trong file, bỏ qua SP đã xác minh', async () => {
    const plan = await planImport(
      payload,
      [
        { brand: brand(), manufacturer_model: `NEW-${T}-1`, category_code: cat(), [`spec.${T}_layer`]: 'L3', public_price_vnd: '1.500.000' },
        { brand: brand(), manufacturer_model: `new ${T} 1`, category_code: cat() }, // trùng dòng 2 sau chuẩn hóa
        { brand: 'Không có hãng này', manufacturer_model: 'X1', category_code: cat() },
        { brand: brand(), manufacturer_model: `NEW-${T}-2`, category_code: cat(), [`spec.${T}_layer`]: 'L7' },
        { brand: brand(), manufacturer_model: `NEW-${T}-3`, category_code: cat(), public_price_vnd: '0' },
        { brand: brand(), manufacturer_model: `V-${T}`, short_description: 'đổi mô tả' },
      ],
      { canPrice: true },
    )
    expect(plan.map((p) => p.action)).toEqual(['create', 'error', 'error', 'error', 'error', 'skip_verified'])
    expect(plan[1].messages.join()).toMatch(/Trùng với dòng 2/)
    expect(plan[3].messages.join()).toMatch(/không nằm trong danh sách/)
    expect(plan[4].messages.join()).toMatch(/> 0/)

    const withOverwrite = await planImport(payload, [{ brand: brand(), manufacturer_model: `V-${T}`, short_description: 'đổi mô tả' }], { overwriteVerified: true })
    expect(withOverwrite[0].action).toBe('update')
  })

  it('ghi + rollback: tạo mới (pending, thông số chưa xác minh, có giá), cập nhật, rồi hoàn tác', async () => {
    const plan = await planImport(
      payload,
      [
        { brand: brand(), manufacturer_model: `NEW-${T}-1`, category_code: cat(), [`spec.${T}_layer`]: 'L3', public_price_vnd: '1500000' },
        { brand: brand(), manufacturer_model: `V-${T}`, short_description: 'mô tả mới' },
      ],
      { canPrice: true, overwriteVerified: true },
    )
    expect(summarize(plan)).toMatchObject({ create: 1, update: 1, error: 0 })
    const batch = await commitImport(pmReq, plan, `${T}.xlsx`)

    const created = (await payload.find({ collection: 'products', where: { manufacturerModel: { equals: `NEW-${T}-1` } }, overrideAccess: true })).docs[0]
    expect(created.verificationStatus).toBe('pending_verification')
    expect(created.publishStatus).toBe('draft')
    expect(created.productCode).toMatch(/^SATI-/)
    expect(created.specifications?.[0]).toMatchObject({ valueOptions: ['L3'], verified: false })
    const v = (await payload.find({ collection: 'product-variants', where: { product: { equals: created.id } }, overrideAccess: true })).docs[0]
    const prices = await payload.find({ collection: 'product-prices', where: { variant: { equals: v.id } }, overrideAccess: true })
    expect(prices.docs.map((p) => p.amount)).toEqual([1500000])

    const updated = await payload.findByID({ collection: 'products', id: ids.verified, overrideAccess: true })
    expect(updated.shortDescription).toBe('mô tả mới')
    expect(updated.verificationStatus).toBe('verified')

    // Xuất Excel chứa sản phẩm vừa tạo
    const exp = await buildExport(payload, pmReq)
    const rows = await readRows(exp, 'x.xlsx')
    expect(rows.find((r) => r.manufacturer_model === `NEW-${T}-1`)).toMatchObject({ [`spec.${T}_layer`]: 'L3', public_price_vnd: '1500000' })

    await rollbackBatch(pmReq, batch.id)
    const after = await payload.find({ collection: 'products', where: { manufacturerModel: { equals: `NEW-${T}-1` } }, overrideAccess: true })
    expect(after.totalDocs).toBe(0)
    const restored = await payload.findByID({ collection: 'products', id: ids.verified, overrideAccess: true })
    expect(restored.shortDescription ?? null).toBeNull()
    const b = await payload.findByID({ collection: 'import-batches', id: batch.id, overrideAccess: true })
    expect(b.status).toBe('rolled_back')
    await expect(rollbackBatch(pmReq, batch.id)).rejects.toThrow(/đã được rollback/)
  })
})
