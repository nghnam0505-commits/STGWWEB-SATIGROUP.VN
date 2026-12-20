/** Lưu yêu cầu khách gửi, chống spam, phân quyền xem */
import { createLocalReq, getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { resetRateLimit } from '@/lib/leads/rateLimit'
import { submitLead } from '@/lib/leads/submit'
import config from '@/payload.config'

let payload: Payload
const T = `zl${Date.now().toString(36)}`
const ids: Record<string, string> = {}

const form = (o: Record<string, string>, files: File[] = []) => {
  const f = new FormData()
  for (const [k, v] of Object.entries({ name: 'Khách Test', phone: '0901800118', email: `${T}@example.test`, consent: 'on', company: T, ...o })) f.append(k, v)
  for (const file of files) f.append('files', file)
  return f
}
let ipN = 0
const meta = () => ({ ip: `${T}-${ipN++}` })

async function reqAs(role: string) {
  const u = await payload.create({
    collection: 'users',
    overrideAccess: true,
    data: { email: `${T}-${role}@example.test`, password: 'Test-password-123', role: role as never, active: true },
  })
  ids[role] = u.id
  return createLocalReq({ user: { ...u, collection: 'users' } }, payload)
}

describe('Yêu cầu báo giá', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    resetRateLimit()
    // Tài khoản đầu tiên của hệ thống luôn là Super Admin – tạo trước để các vai trò test đúng quyền
    const { totalDocs } = await payload.count({ collection: 'users', overrideAccess: true })
    if (totalDocs === 0) await reqAs('viewer')
    ids.cat = (await payload.create({ collection: 'categories', overrideAccess: true, data: { name: `C ${T}`, slug: `c-${T}`, code: T.toUpperCase() } })).id
    ids.brand = (await payload.create({ collection: 'brands', overrideAccess: true, data: { name: `B ${T}`, slug: `b-${T}` } })).id
    const mk = async (k: string, pub: boolean) =>
      (ids[k] = (
        await payload.create({
          collection: 'products',
          overrideAccess: true,
          data: { brand: ids.brand, manufacturerModel: `${k}-${T}`, primaryCategory: ids.cat, name: k, slug: `${k}-${T}`, verificationStatus: pub ? 'verified' : 'pending_verification', publishStatus: pub ? 'published' : 'draft' },
        })
      ).id)
    await mk('pub', true)
    await mk('pending', false)
  })

  afterAll(async () => {
    await payload.delete({ collection: 'rfq-requests', where: { company: { equals: T } }, overrideAccess: true })
    await payload.delete({ collection: 'rfq-files', where: { filename: { like: T } }, overrideAccess: true })
    await payload.delete({ collection: 'products', where: { brand: { equals: ids.brand } }, overrideAccess: true })
    await payload.delete({ collection: 'brands', where: { id: { equals: ids.brand } }, overrideAccess: true })
    await payload.delete({ collection: 'categories', where: { id: { equals: ids.cat } }, overrideAccess: true })
    await payload.delete({ collection: 'users', where: { email: { like: T } }, overrideAccess: true })
  })

  const find = async () => (await payload.find({ collection: 'rfq-requests', where: { company: { equals: T } }, overrideAccess: true, sort: 'createdAt', depth: 0 })).docs

  it('lưu yêu cầu báo giá, chỉ liên kết sản phẩm đang công khai, gửi thông báo', async () => {
    const res = await submitLead(
      payload,
      form({ type: 'quote', 'items.0.model': 'pub', 'items.0.product': ids.pub, 'items.0.quantity': '2', 'items.1.model': 'pending', 'items.1.product': ids.pending }),
      meta(),
    )
    expect(res.ok).toBe(true)
    const [doc] = await find()
    expect(res.ok && res.code).toBe(doc.code)
    expect(doc.code).toMatch(/^RFQ-\d{6}-[A-Z0-9]{4}$/)
    expect(doc.status).toBe('new')
    expect(doc.items?.map((i) => i.product ?? null)).toEqual([ids.pub, null])
    expect(doc.consentAt).toBeTruthy()
    expect(doc.ipHash).toHaveLength(32)
    expect(doc.notifiedAt).toBeTruthy()
  })

  it('gửi BOQ kèm file, file riêng tư', async () => {
    const pdf = new File([new TextEncoder().encode('%PDF-1.4 test')], `boq-${T}.pdf`, { type: 'application/pdf' })
    const res = await submitLead(payload, form({ type: 'boq', message: 'Dự án' }, [pdf]), meta())
    expect(res.ok).toBe(true)
    const docs = await find()
    const boq = docs.find((d) => d.type === 'boq')!
    expect(boq.files).toHaveLength(1)
    await expect(payload.find({ collection: 'rfq-files', where: { filename: { like: T } }, overrideAccess: false })).rejects.toThrow()
  })

  it('BOQ không có file bị từ chối; file giả mạo bị từ chối', async () => {
    const r1 = await submitLead(payload, form({ type: 'boq' }), meta())
    expect(r1.ok).toBe(false)
    const fake = new File([new Uint8Array([0x4d, 0x5a, 0x90, 0x00])], 'boq.xlsx')
    const r2 = await submitLead(payload, form({ type: 'boq' }, [fake]), meta())
    expect(!r2.ok && r2.errors.files).toMatch(/không khớp/)
  })

  it('bẫy bot: giả vờ thành công nhưng không lưu', async () => {
    const before = (await find()).length
    const r = await submitLead(payload, form({ type: 'contact', message: 'spam', website: 'http://spam' }), meta())
    expect(r.ok).toBe(true)
    const r2 = await submitLead(payload, form({ type: 'contact', message: 'spam', startedAt: String(Date.now()) }), meta())
    expect(r2.ok).toBe(true)
    expect((await find()).length).toBe(before)
  })

  it('giới hạn 5 lần gửi / 10 phút mỗi IP', async () => {
    const m = { ip: `${T}-flood` }
    const results = []
    for (let i = 0; i < 6; i++) results.push(await submitLead(payload, form({ type: 'contact', message: `Lần ${i}` }), m))
    expect(results.slice(0, 5).every((r) => r.ok)).toBe(true)
    expect(results[5].ok).toBe(false)
  })

  it('khách không đọc/tạo được yêu cầu qua API; kỹ thuật chỉ thấy yêu cầu được giao', async () => {
    await expect(payload.find({ collection: 'rfq-requests', where: { company: { equals: T } }, overrideAccess: false })).rejects.toThrow()
    await expect(payload.create({ collection: 'rfq-requests', overrideAccess: false, data: { type: 'contact', name: 'x', phone: '0901800118', email: 'x@x.vn' } as never })).rejects.toThrow()

    const tech = await reqAs('technical')
    const sales = await reqAs('sales')
    const all = await find()
    expect((await payload.find({ collection: 'rfq-requests', where: { company: { equals: T } }, overrideAccess: false, req: tech })).docs).toHaveLength(0)
    const boq = all.find((d) => d.type === 'boq')!
    await payload.update({ collection: 'rfq-requests', id: boq.id, data: { assignedTo: ids.technical, status: 'processing' }, overrideAccess: false, req: sales })
    const seen = await payload.find({ collection: 'rfq-requests', where: { company: { equals: T } }, overrideAccess: false, req: tech })
    expect(seen.docs.map((d) => d.id)).toEqual([boq.id])
    expect(seen.docs[0].firstHandledAt).toBeTruthy()
    // File của yêu cầu được giao cũng tải được
    const files = await payload.find({ collection: 'rfq-files', where: { filename: { like: T } }, overrideAccess: false, req: tech })
    expect(files.docs).toHaveLength(1)
  })
})
