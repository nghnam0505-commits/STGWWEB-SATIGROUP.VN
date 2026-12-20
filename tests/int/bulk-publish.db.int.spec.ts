/** Công khai hàng loạt: chỉ SP đã xác minh, đúng quyền */
import { createLocalReq, getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { bulkSetPublish } from '@/lib/catalog/bulk'
import config from '@/payload.config'

let payload: Payload
const T = `zb${Date.now().toString(36)}`
const ids: Record<string, string> = {}

async function reqAs(role: string) {
  const u = await payload.create({
    collection: 'users',
    overrideAccess: true,
    data: { email: `${T}-${role}@example.test`, password: 'Test-password-123', role: role as never, active: true },
  })
  return createLocalReq({ user: { ...u, collection: 'users' } }, payload)
}

describe('Công khai hàng loạt', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    const { totalDocs } = await payload.count({ collection: 'users', overrideAccess: true })
    if (totalDocs === 0) await reqAs('viewer')
    ids.cat = (await payload.create({ collection: 'categories', overrideAccess: true, data: { name: `C ${T}`, slug: `c-${T}`, code: T.toUpperCase() } })).id
    ids.brand = (await payload.create({ collection: 'brands', overrideAccess: true, data: { name: `B ${T}`, slug: `b-${T}` } })).id
    const mk = async (k: string, verified: boolean) =>
      (ids[k] = (
        await payload.create({
          collection: 'products',
          overrideAccess: true,
          data: { brand: ids.brand, manufacturerModel: `${k}-${T}`, primaryCategory: ids.cat, name: k, slug: `${k}-${T}`, verificationStatus: verified ? 'verified' : 'pending_verification', publishStatus: 'draft' },
        })
      ).id)
    await mk('v1', true)
    await mk('v2', true)
    await mk('p1', false)
  })

  afterAll(async () => {
    await payload.delete({ collection: 'products', where: { brand: { equals: ids.brand } }, overrideAccess: true })
    await payload.delete({ collection: 'brands', where: { id: { equals: ids.brand } }, overrideAccess: true })
    await payload.delete({ collection: 'categories', where: { id: { equals: ids.cat } }, overrideAccess: true })
    await payload.delete({ collection: 'users', where: { email: { like: T } }, overrideAccess: true })
  })

  const status = async (id: string) => (await payload.findByID({ collection: 'products', id, overrideAccess: true })).publishStatus

  it('Marketing không có quyền công khai hàng loạt', async () => {
    const req = await reqAs('marketing')
    await expect(bulkSetPublish(req, { action: 'publish', ids: [ids.v1] })).rejects.toThrow(/quyền/)
  })

  it('công khai đã chọn: SP chưa xác minh bị bỏ qua kèm lý do', async () => {
    const req = await reqAs('product_manager')
    const r = await bulkSetPublish(req, { action: 'publish', ids: [ids.v1, ids.p1] })
    expect(r.done).toBe(1)
    expect(r.skipped).toEqual([expect.objectContaining({ id: ids.p1, reason: 'Chưa xác minh' })])
    expect(await status(ids.v1)).toBe('published')
    expect(await status(ids.p1)).toBe('draft')
  })

  it('công khai tất cả SP đã xác minh trong danh mục, rồi gỡ công khai', async () => {
    const req = await reqAs('super_admin')
    const r = await bulkSetPublish(req, { action: 'publish', allVerifiedDrafts: true, categoryId: ids.cat })
    expect(r).toMatchObject({ done: 1, skipped: [] })
    expect(await status(ids.v2)).toBe('published')

    const u = await bulkSetPublish(req, { action: 'unpublish', ids: [ids.v1, ids.v2, ids.p1] })
    expect(u).toMatchObject({ done: 2, unchanged: 1 })
    expect(await status(ids.v1)).toBe('draft')
  })
})
