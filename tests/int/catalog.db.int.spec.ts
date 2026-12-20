/**
 * Kiểm thử tích hợp catalog với PostgreSQL thật: quy tắc công khai, giá, tìm kiếm, bộ lọc.
 */
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { listPublicProducts } from '@/lib/catalog/queries'
import { searchPublicProducts } from '@/lib/catalog/search'
import config from '@/payload.config'

let payload: Payload
const T = `zt${Date.now().toString(36)}`
const ids: Record<string, string> = {}
const PASSWORD = 'Test-password-123'

async function userAs(role: string) {
  const u = await payload.create({
    collection: 'users',
    overrideAccess: true,
    data: { email: `${T}-${role}@example.test`, password: PASSWORD, role: role as never, active: true },
  })
  return { ...u, collection: 'users' as const }
}

describe('Catalog: công khai, giá, tìm kiếm, bộ lọc', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    const { totalDocs } = await payload.count({ collection: 'users', overrideAccess: true })
    if (totalDocs === 0) await userAs('viewer') // tài khoản đầu tiên luôn thành Super Admin

    const ports = await payload.create({
      collection: 'spec-definitions',
      overrideAccess: true,
      data: { key: `${T}_ports`, label: 'Số cổng', dataType: 'number', filterable: true, showInCard: true },
    })
    ids.ports = ports.id
    const cat = await payload.create({
      collection: 'categories',
      overrideAccess: true,
      data: { name: `Danh mục ${T}`, slug: `cat-${T}`, code: T.toUpperCase(), specDefinitions: [{ definition: ports.id }] },
    })
    ids.cat = cat.id
    const brand = await payload.create({ collection: 'brands', overrideAccess: true, data: { name: `Hãng Thử ${T}`, slug: `brand-${T}` } })
    ids.brand = brand.id

    const mk = async (key: string, model: string, verified: boolean, portCount: number, specVerified = true) => {
      const p = await payload.create({
        collection: 'products',
        overrideAccess: true,
        data: {
          brand: brand.id,
          manufacturerModel: model,
          primaryCategory: cat.id,
          name: `Bộ chuyển mạch ${model}`,
          slug: `p-${T}-${key}`,
          verificationStatus: verified ? 'verified' : 'pending_verification',
          publishStatus: verified ? 'published' : 'draft',
          specifications: [{ definition: ports.id, valueNumber: portCount, verified: specVerified }],
        },
      })
      ids[key] = p.id
      return p
    }
    await mk('pub24', `RG-${T}-ES226GC-P`, true, 24)
    await mk('pub48', `RG-${T}-ES252GC`, true, 48)
    await mk('pending', `RG-${T}-HIDDEN9`, false, 24)
    await mk('unverSpec', `RG-${T}-NOSPEC`, true, 8, false)
  })

  afterAll(async () => {
    await payload.delete({ collection: 'product-prices', where: { note: { equals: T } }, overrideAccess: true })
    await payload.delete({ collection: 'products', where: { brand: { equals: ids.brand } }, overrideAccess: true })
    await payload.delete({ collection: 'brands', where: { id: { equals: ids.brand } }, overrideAccess: true })
    await payload.delete({ collection: 'categories', where: { id: { equals: ids.cat } }, overrideAccess: true })
    await payload.delete({ collection: 'spec-definitions', where: { id: { equals: ids.ports } }, overrideAccess: true })
    await payload.delete({ collection: 'users', where: { email: { like: T } }, overrideAccess: true })
  })

  it('sinh mã sản phẩm SATI-{nhóm}-0001 và biến thể mặc định', async () => {
    const p = await payload.findByID({ collection: 'products', id: ids.pub24, overrideAccess: true })
    expect(p.productCode).toMatch(new RegExp(`^SATI-${T.toUpperCase()}-\\d{4}$`))
    const v = await payload.find({ collection: 'product-variants', where: { product: { equals: p.id } }, overrideAccess: true })
    expect(v.docs).toHaveLength(1)
    expect(v.docs[0].isDefault).toBe(true)
  })

  it('chặn trùng model cùng hãng (sau chuẩn hóa)', async () => {
    await expect(
      payload.create({
        collection: 'products',
        overrideAccess: true,
        data: { brand: ids.brand, manufacturerModel: `rg ${T} es226gc p`, primaryCategory: ids.cat, name: 'dup', slug: `dup-${T}`, verificationStatus: 'pending_verification', publishStatus: 'draft' },
      }),
    ).rejects.toThrow()
  })

  it('không công khai được sản phẩm chưa xác minh', async () => {
    await expect(
      payload.update({ collection: 'products', id: ids.pending, overrideAccess: true, data: { publishStatus: 'published' } }),
    ).rejects.toThrow(/chưa được xác minh/)
  })

  it('Marketing không đổi được trạng thái xác minh', async () => {
    const mkt = await userAs('marketing')
    await expect(
      payload.update({ collection: 'products', id: ids.pending, overrideAccess: false, user: mkt, data: { verificationStatus: 'verified' } }),
    ).rejects.toThrow()
  })

  it('khách không thấy sản phẩm pending (kể cả truy cập trực tiếp)', async () => {
    const list = await payload.find({ collection: 'products', overrideAccess: false, where: { brand: { equals: ids.brand } } })
    const got = list.docs.map((d) => d.id)
    expect(got).toContain(ids.pub24)
    expect(got).not.toContain(ids.pending)
    await expect(payload.findByID({ collection: 'products', id: ids.pending, overrideAccess: false })).rejects.toThrow()
  })

  it('giá phải > 0; giá vốn chỉ Super Admin tạo/xem', async () => {
    const [variant] = (await payload.find({ collection: 'product-variants', where: { product: { equals: ids.pub24 } }, overrideAccess: true })).docs
    await expect(
      payload.create({ collection: 'product-prices', overrideAccess: true, data: { variant: variant.id, priceType: 'public', amount: 0, note: T } }),
    ).rejects.toThrow()

    const sales = await userAs('sales')
    await expect(
      payload.create({ collection: 'product-prices', overrideAccess: false, user: sales, data: { variant: variant.id, priceType: 'cost', amount: 100, note: T } }),
    ).rejects.toThrow()

    await payload.create({ collection: 'product-prices', overrideAccess: true, data: { variant: variant.id, priceType: 'cost', amount: 900000, note: T } })
    await payload.create({ collection: 'product-prices', overrideAccess: true, data: { variant: variant.id, priceType: 'public', amount: 1250000, note: T } })

    const asGuest = await payload.find({ collection: 'product-prices', overrideAccess: false, where: { note: { equals: T } } })
    expect(asGuest.docs.map((d) => d.priceType)).toEqual(['public'])
    const asSales = await payload.find({ collection: 'product-prices', overrideAccess: false, user: sales, where: { note: { equals: T } } })
    expect(asSales.docs.map((d) => d.priceType)).not.toContain('cost')
  })

  it('tìm kiếm: một phần model, không phân biệt ký tự đặc biệt, khớp đúng xếp đầu, ẩn pending', async () => {
    const partial = await searchPublicProducts(payload, `${T} es226`)
    expect(partial[0]?.id).toBe(ids.pub24)

    const exact = await searchPublicProducts(payload, `rg${T}es252gc`)
    expect(exact[0]?.id).toBe(ids.pub48)

    const hidden = await searchPublicProducts(payload, `${T}-HIDDEN9`)
    expect(hidden.map((h) => h.id)).not.toContain(ids.pending)
  })

  it('tìm kiếm tiếng Việt không dấu', async () => {
    const hits = await searchPublicProducts(payload, `bo chuyen mach rg-${T}`)
    expect(hits.map((h) => h.id)).toEqual(expect.arrayContaining([ids.pub24, ids.pub48]))
  })

  it('danh sách + bộ lọc: chỉ thông số đã xác minh được tính, giá hiển thị đúng, không có 0 đ', async () => {
    const defs = [{ id: ids.ports, key: `${T}_ports`, label: 'Số cổng', dataType: 'number' as const, filterable: true, showInCard: true }]
    const all = await listPublicProducts({ categoryId: ids.cat }, defs)
    expect(all.total).toBe(3)
    const facet = all.facets.find((f) => f.key === `${T}_ports`)!
    // Sản phẩm có thông số chưa xác minh (8 cổng) không tạo giá trị lọc
    expect(facet.options.map((o) => o.value)).toEqual(['24', '48'])

    const only24 = await listPublicProducts({ categoryId: ids.cat, filters: { [`${T}_ports`]: ['24'] } }, defs)
    expect(only24.docs.map((d) => d.id)).toEqual([ids.pub24])
    // priceDisplay mặc định là "Liên hệ báo giá" dù đã có giá công khai
    expect(only24.docs[0].price.text).toBe('Liên hệ báo giá')
    expect(only24.docs[0].cardSpecs[0]).toEqual({ label: 'Số cổng', value: '24' })

    await payload.update({ collection: 'products', id: ids.pub24, overrideAccess: true, data: { priceDisplay: 'public' } })
    const withPrice = await listPublicProducts({ categoryId: ids.cat, filters: { [`${T}_ports`]: ['24'] } }, defs)
    expect(withPrice.docs[0].price.text).toBe('1.250.000 đ')

    for (const d of all.docs) expect(d.price.text).not.toMatch(/^0\s/)
  })

  it('bộ lọc kiểu chọn nhiều (valueOptions) được nạp trong danh sách', async () => {
    const def = await payload.create({
      collection: 'spec-definitions',
      overrideAccess: true,
      data: { key: `${T}_speed`, label: 'Tốc độ', dataType: 'multi_enum', filterable: true, options: [{ value: '1G' }, { value: '10G' }] },
    })
    try {
      const p = await payload.findByID({ collection: 'products', id: ids.pub48, overrideAccess: true, depth: 0 })
      await payload.update({
        collection: 'products',
        id: ids.pub48,
        overrideAccess: true,
        data: { specifications: [...(p.specifications ?? []).map(({ id: _i, ...r }) => r), { definition: def.id, valueOptions: ['1G', '10G'], verified: true }] },
      })
      const defs = [{ id: def.id, key: def.key, label: 'Tốc độ', dataType: 'multi_enum' as const, filterable: true }]
      const res = await listPublicProducts({ categoryId: ids.cat, filters: { [def.key]: ['10G'] } }, defs)
      expect(res.docs.map((d) => d.id)).toEqual([ids.pub48])
      expect(res.facets[0].options.map((o) => o.value).sort()).toEqual(['10G', '1G'])
    } finally {
      const p = await payload.findByID({ collection: 'products', id: ids.pub48, overrideAccess: true, depth: 0 })
      await payload.update({ collection: 'products', id: ids.pub48, overrideAccess: true, data: { specifications: (p.specifications ?? []).filter((s) => s.definition !== def.id).map(({ id: _i, ...r }) => r) } })
      await payload.delete({ collection: 'spec-definitions', id: def.id, overrideAccess: true })
    }
  })
})
