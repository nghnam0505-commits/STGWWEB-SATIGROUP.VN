/** Sitemap chỉ chứa nội dung khách xem được */
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { buildSitemap } from '@/lib/seo/sitemap'
import config from '@/payload.config'

let payload: Payload
const T = `zs${Date.now().toString(36)}`
const ids: Record<string, string> = {}

describe('Sitemap', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    ids.cat = (await payload.create({ collection: 'categories', overrideAccess: true, data: { name: `C ${T}`, slug: `c-${T}`, code: T.toUpperCase() } })).id
    ids.brand = (await payload.create({ collection: 'brands', overrideAccess: true, data: { name: `B ${T}`, slug: `b-${T}` } })).id
    const mk = (k: string, verified: boolean, published: boolean) =>
      payload.create({
        collection: 'products',
        overrideAccess: true,
        data: { brand: ids.brand, manufacturerModel: `${k}-${T}`, primaryCategory: ids.cat, name: k, slug: `${k}-${T}`, verificationStatus: verified ? 'verified' : 'pending_verification', publishStatus: published ? 'published' : 'draft' },
      })
    await mk('pub', true, true)
    await mk('pending', false, false)
    await mk('draft', true, false)
    await payload.create({ collection: 'solutions', overrideAccess: true, data: { title: `GP ${T}`, slug: `gp-draft-${T}`, summary: 'Nháp', status: 'draft' } as never })
  })

  afterAll(async () => {
    await payload.delete({ collection: 'products', where: { brand: { equals: ids.brand } }, overrideAccess: true })
    await payload.delete({ collection: 'brands', where: { id: { equals: ids.brand } }, overrideAccess: true })
    await payload.delete({ collection: 'categories', where: { id: { equals: ids.cat } }, overrideAccess: true })
    await payload.delete({ collection: 'solutions', where: { slug: { like: T } }, overrideAccess: true })
  })

  it('có sản phẩm công khai, không có sản phẩm chờ xác minh/nháp và giải pháp nháp', async () => {
    const urls = (await buildSitemap(payload, 'https://satigroup.vn/')).map((u) => u.url)
    expect(urls).toContain('https://satigroup.vn/')
    expect(urls).toContain(`https://satigroup.vn/san-pham/pub-${T}`)
    expect(urls).toContain(`https://satigroup.vn/danh-muc/c-${T}`)
    expect(urls).not.toContain(`https://satigroup.vn/san-pham/pending-${T}`)
    expect(urls).not.toContain(`https://satigroup.vn/san-pham/draft-${T}`)
    expect(urls.some((u) => u.includes(`gp-draft-${T}`))).toBe(false)
    expect(new Set(urls).size).toBe(urls.length)
  })
})
