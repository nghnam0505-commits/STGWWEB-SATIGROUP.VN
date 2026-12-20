/** Xác minh hàng loạt: đúng quyền, đánh dấu thông số, bỏ xác minh gỡ công khai */
import { createLocalReq, getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { bulkSetVerification } from '@/lib/catalog/bulk'
import config from '@/payload.config'

let payload: Payload
const T = `zv${Date.now().toString(36)}`
const ids: Record<string, string> = {}

async function reqAs(role: string) {
  const u = await payload.create({
    collection: 'users',
    overrideAccess: true,
    data: { email: `${T}-${role}-${Math.random().toString(36).slice(2, 6)}@example.test`, password: 'Test-password-123', role: role as never, active: true },
  })
  return createLocalReq({ user: { ...u, collection: 'users' } }, payload)
}

describe('Xác minh hàng loạt', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    const { totalDocs } = await payload.count({ collection: 'users', overrideAccess: true })
    if (totalDocs === 0) await reqAs('viewer')
    ids.cat = (await payload.create({ collection: 'categories', overrideAccess: true, data: { name: `C ${T}`, slug: `c-${T}`, code: T.toUpperCase() } })).id
    ids.brand = (await payload.create({ collection: 'brands', overrideAccess: true, data: { name: `B ${T}`, slug: `b-${T}` } })).id
    ids.spec = (await payload.create({ collection: 'spec-definitions', overrideAccess: true, data: { key: `k_${T}`, label: 'K', dataType: 'text' } })).id
    const mk = async (k: string) =>
      (ids[k] = (
        await payload.create({
          collection: 'products',
          overrideAccess: true,
          data: {
            brand: ids.brand, manufacturerModel: `${k}-${T}`, primaryCategory: ids.cat, name: k, slug: `${k}-${T}`,
            specifications: [{ definition: ids.spec, valueText: '1', verified: false }],
          } as never,
        })
      ).id)
    await mk('a')
    await mk('b')
    await mk('c')
  })

  afterAll(async () => {
    await payload.delete({ collection: 'products', where: { brand: { equals: ids.brand } }, overrideAccess: true })
    await payload.delete({ collection: 'brands', where: { id: { equals: ids.brand } }, overrideAccess: true })
    await payload.delete({ collection: 'categories', where: { id: { equals: ids.cat } }, overrideAccess: true })
    await payload.delete({ collection: 'spec-definitions', where: { id: { equals: ids.spec } }, overrideAccess: true })
    await payload.delete({ collection: 'users', where: { email: { like: T } }, overrideAccess: true })
  })

  const get = (id: string) => payload.findByID({ collection: 'products', id, overrideAccess: true, depth: 0 })

  it('Product Manager và Sales không có quyền xác minh', async () => {
    await expect(bulkSetVerification(await reqAs('product_manager'), { action: 'verify', ids: [ids.a] })).rejects.toThrow(/quyền/)
    await expect(bulkSetVerification(await reqAs('sales'), { action: 'verify', ids: [ids.a] })).rejects.toThrow(/quyền/)
  })

  it('Kỹ thuật xác minh đã chọn: trạng thái + dòng thông số được đánh dấu', async () => {
    const r = await bulkSetVerification(await reqAs('technical'), { action: 'verify', ids: [ids.a, ids.b] })
    expect(r).toMatchObject({ done: 2, unchanged: 0, skipped: [] })
    const a = await get(ids.a)
    expect(a.verificationStatus).toBe('verified')
    expect(a.verifiedAt).toBeTruthy()
    expect(a.specifications?.every((s) => s.verified)).toBe(true)
    expect((await get(ids.c)).verificationStatus).toBe('pending_verification')
  })

  it('xác minh tất cả SP chờ xác minh trong danh mục', async () => {
    const r = await bulkSetVerification(await reqAs('super_admin'), { action: 'verify', allPending: true, categoryId: ids.cat })
    expect(r.done).toBe(1)
    expect((await get(ids.c)).verificationStatus).toBe('verified')
  })

  it('bỏ xác minh: SP đang công khai bị gỡ về Nháp', async () => {
    await payload.update({ collection: 'products', id: ids.a, overrideAccess: true, data: { publishStatus: 'published' } })
    const r = await bulkSetVerification(await reqAs('super_admin'), { action: 'unverify', ids: [ids.a] })
    expect(r.done).toBe(1)
    const a = await get(ids.a)
    expect(a.verificationStatus).toBe('pending_verification')
    expect(a.publishStatus).toBe('draft')
  })
})
