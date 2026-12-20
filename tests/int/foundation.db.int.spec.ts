/**
 * Kiểm thử tích hợp với PostgreSQL thật (cần DATABASE_URL).
 * Chạy local: docker compose up -d && pnpm test:int
 */
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'

let payload: Payload
const PREFIX = `test-${Date.now()}`
const email = (name: string) => `${PREFIX}-${name}@example.test`
const PASSWORD = 'Test-password-123'

async function userAs(role: string) {
  return payload.create({
    collection: 'users',
    overrideAccess: true,
    data: {
      email: email(role),
      password: PASSWORD,
      role: (role === 'bootstrap' ? 'viewer' : role) as never,
      active: true,
    },
  })
}

describe('Nền tảng: người dùng, phân quyền, nhật ký', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    // Tài khoản đầu tiên của hệ thống luôn được nâng lên Super Admin: tạo trước để các test sau không bị ảnh hưởng
    await userAs('bootstrap')
  })

  it('tài khoản đầu tiên của hệ thống luôn là Super Admin', async () => {
    const { totalDocs } = await payload.count({ collection: 'users', overrideAccess: true })
    const first = await payload.find({ collection: 'users', sort: 'createdAt', limit: 1, overrideAccess: true })
    expect(totalDocs).toBeGreaterThan(0)
    expect(first.docs[0].role).toBe('super_admin')
  })

  afterAll(async () => {
    await payload.delete({ collection: 'users', where: { email: { like: PREFIX } }, overrideAccess: true })
  })

  it('từ chối mật khẩu ngắn hơn 12 ký tự', async () => {
    await expect(
      payload.create({ collection: 'users', overrideAccess: true, data: { email: email('short'), password: 'short', role: 'viewer' } }),
    ).rejects.toThrow(/12 ký tự/)
  })

  it('Viewer không tạo được người dùng', async () => {
    const viewer = await userAs('viewer')
    await expect(
      payload.create({
        collection: 'users',
        overrideAccess: false,
        user: { ...viewer, collection: 'users' },
        data: { email: email('x'), password: PASSWORD, role: 'viewer' },
      }),
    ).rejects.toThrow()
  })

  it('người dùng không tự nâng vai trò của mình', async () => {
    const sales = await userAs('sales')
    const updated = await payload.update({
      collection: 'users',
      id: sales.id,
      overrideAccess: false,
      user: { ...sales, collection: 'users' },
      data: { role: 'super_admin', name: 'Sales A' },
    })
    expect(updated.role).toBe('sales')
    expect(updated.name).toBe('Sales A')
  })

  it('mọi thay đổi sinh nhật ký; không ai xóa/sửa được nhật ký', async () => {
    const admin = await userAs('super_admin')
    const target = await userAs('marketing')
    await payload.update({
      collection: 'users',
      id: target.id,
      overrideAccess: false,
      user: { ...admin, collection: 'users' },
      data: { name: 'Đã đổi tên' },
    })
    const logs = await payload.find({
      collection: 'audit-logs',
      where: { documentId: { equals: String(target.id) }, action: { equals: 'update' } },
      overrideAccess: true,
    })
    expect(logs.totalDocs).toBeGreaterThan(0)
    const log = logs.docs[0]
    expect((log.diff as Record<string, unknown>).name).toBeDefined()
    expect(JSON.stringify(log.diff)).not.toContain('hash')

    await expect(
      payload.delete({ collection: 'audit-logs', id: log.id, overrideAccess: false, user: { ...admin, collection: 'users' } }),
    ).rejects.toThrow()
    await expect(
      payload.update({
        collection: 'audit-logs',
        id: log.id,
        overrideAccess: false,
        user: { ...admin, collection: 'users' },
        data: { summary: 'sửa' },
      }),
    ).rejects.toThrow()
  })

  it('khóa tài khoản sau 5 lần đăng nhập sai', async () => {
    await userAs('technical')
    for (let i = 0; i < 5; i++) {
      await payload
        .login({ collection: 'users', data: { email: email('technical'), password: 'wrong-password-xx' } })
        .catch(() => undefined)
    }
    await expect(
      payload.login({ collection: 'users', data: { email: email('technical'), password: PASSWORD } }),
    ).rejects.toThrow()
  })
})
