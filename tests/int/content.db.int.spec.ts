/** Nội dung doanh nghiệp: khách chỉ thấy bản đã xuất bản, chỉ vai trò có quyền mới xuất bản */
import { createLocalReq, getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { lexical, lexicalToText } from '@/lib/lexical'
import config from '@/payload.config'
import type { User } from '@/payload-types'

let payload: Payload
const T = `zc${Date.now().toString(36)}`

const users = new Map<string, User>()
async function reqAs(role: string) {
  const u =
    users.get(role) ??
    (await payload.create({
      collection: 'users',
      overrideAccess: true,
      data: {
        email: `${T}-${role}@example.test`,
        password: 'Test-password-123',
        role: role as never,
        active: true,
      },
    }))
  users.set(role, u)
  return createLocalReq({ user: { ...u, collection: 'users' } }, payload)
}

describe('Nội dung doanh nghiệp', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    const { totalDocs } = await payload.count({ collection: 'users', overrideAccess: true })
    if (totalDocs === 0) await reqAs('viewer')
    await payload.create({
      collection: 'posts',
      overrideAccess: true,
      data: {
        title: `Nháp ${T}`,
        slug: `draft-${T}`,
        category: 'company',
        content: lexical(['a']),
        status: 'draft',
      },
    })
    await payload.create({
      collection: 'posts',
      overrideAccess: true,
      data: {
        title: `Xuất bản ${T}`,
        slug: `pub-${T}`,
        category: 'company',
        content: lexical(['b']),
        status: 'published',
      },
    })
  })

  afterAll(async () => {
    await payload.delete({
      collection: 'posts',
      where: { slug: { like: T } },
      overrideAccess: true,
    })
    await payload.delete({
      collection: 'projects',
      where: { slug: { like: T } },
      overrideAccess: true,
    })
    await payload.delete({
      collection: 'users',
      where: { email: { like: T } },
      overrideAccess: true,
    })
  })

  it('Khách không thấy bài nháp', async () => {
    const res = await payload.find({
      collection: 'posts',
      where: { slug: { like: T } },
      overrideAccess: false,
    })
    expect(res.docs.map((d) => d.slug)).toEqual([`pub-${T}`])
  })

  it('Nhân viên có quyền đọc thấy cả bản nháp', async () => {
    const req = await reqAs('viewer')
    const res = await payload.find({
      collection: 'posts',
      where: { slug: { like: T } },
      overrideAccess: false,
      req,
    })
    expect(res.docs).toHaveLength(2)
  })

  it('Xuất bản tự gán ngày xuất bản', async () => {
    const doc = await payload.find({
      collection: 'posts',
      where: { slug: { equals: `pub-${T}` } },
      overrideAccess: true,
    })
    expect(doc.docs[0].publishedAt).toBeTruthy()
  })

  it('Kỹ thuật tạo được bài nhưng không được xuất bản', async () => {
    const req = await reqAs('technical')
    const draft = await payload.create({
      collection: 'posts',
      overrideAccess: false,
      req,
      data: {
        title: `KT ${T}`,
        slug: `kt-${T}`,
        category: 'technical',
        content: lexical(['x']),
        status: 'draft',
      },
    })
    await expect(
      payload.update({
        collection: 'posts',
        id: draft.id,
        overrideAccess: false,
        req,
        data: { status: 'published' },
      }),
    ).rejects.toThrow(/không có quyền xuất bản/)
  })

  it('Marketing được xuất bản bài viết', async () => {
    const req = await reqAs('marketing')
    const doc = await payload.create({
      collection: 'posts',
      overrideAccess: false,
      req,
      data: {
        title: `MK ${T}`,
        slug: `mk-${T}`,
        category: 'company',
        content: lexical(['y']),
        status: 'published',
      },
    })
    expect(doc.status).toBe('published')
  })

  it('Kinh doanh không được tạo dự án', async () => {
    const req = await reqAs('sales')
    await expect(
      payload.create({
        collection: 'projects',
        overrideAccess: false,
        req,
        data: { title: `DA ${T}`, slug: `da-${T}`, status: 'draft' } as never,
      }),
    ).rejects.toThrow()
  })

  it('Slug tự tạo từ tiêu đề có dấu', async () => {
    const doc = await payload.create({
      collection: 'projects',
      overrideAccess: true,
      data: { title: `Dự án Đà Nẵng ${T}`, status: 'draft' } as never,
    })
    expect(doc.slug).toBe(`du-an-da-nang-${T}`)
  })
})

describe('Trình dựng Lexical', () => {
  it('tạo đoạn, tiêu đề và danh sách rồi đọc lại thành văn bản', () => {
    const data = lexical([{ h2: 'Tiêu đề' }, 'Đoạn văn', { ul: ['Một', 'Hai'] }])
    expect(data.root.children).toHaveLength(3)
    const text = lexicalToText(data, 200)
    expect(text).toContain('Tiêu đề')
    expect(text).toContain('Đoạn văn')
    expect(text).toContain('Hai')
  })
})
