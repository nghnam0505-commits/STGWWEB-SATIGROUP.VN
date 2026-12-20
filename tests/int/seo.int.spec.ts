/** SEO & bảo mật: redirect, robots, quét virus (không cần DB) */
import net from 'net'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { scanBuffer } from '@/lib/leads/virusScan'
import { matchRedirect, normalizeRedirectFrom } from '@/lib/seo/redirects'
import { buildRobots } from '@/lib/seo/sitemap'

describe('Chuyển hướng', () => {
  it('chuẩn hóa đường dẫn nguồn', () => {
    expect(normalizeRedirectFrom('https://satigroup.vn/san-pham-cu/')).toBe('/san-pham-cu')
    expect(normalizeRedirectFrom('san-pham')).toBe('/san-pham')
    expect(normalizeRedirectFrom('/?lang=en&b=1')).toBe('/?b=1&lang=en')
    expect(normalizeRedirectFrom('/')).toBe('/')
  })

  it('khớp theo query trước, sau đó theo đường dẫn', () => {
    const map = new Map([
      ['/?lang=en', { to: '/', permanent: true }],
      ['/cu', { to: '/moi', permanent: false }],
    ])
    expect(matchRedirect(map, '/', '?lang=en')?.to).toBe('/')
    expect(matchRedirect(map, '/', '')).toBeNull()
    expect(matchRedirect(map, '/cu/', '?utm_source=x')?.to).toBe('/moi')
  })
})

describe('robots.txt', () => {
  it('chặn toàn bộ khi chưa cho phép index (staging)', () => {
    expect(buildRobots('https://staging.satigroup.vn', false)).toEqual({ rules: [{ userAgent: '*', disallow: '/' }] })
  })
  it('production: chặn admin/api, khai báo sitemap', () => {
    const r = buildRobots('https://satigroup.vn/', true)
    expect(r.sitemap).toBe('https://satigroup.vn/sitemap.xml')
    expect(JSON.stringify(r.rules)).toContain('/admin')
  })
})

describe('Quét virus qua clamd', () => {
  let server: net.Server
  let port = 0
  beforeAll(async () => {
    // clamd giả: báo nhiễm nếu nội dung có chuỗi EICAR
    server = net.createServer((sock) => {
      let buf = Buffer.alloc(0)
      sock.on('data', (c) => {
        buf = Buffer.concat([buf, c])
        if (buf.subarray(-4).equals(Buffer.alloc(4))) {
          sock.end(buf.includes('EICAR') ? 'stream: Eicar-Test-Signature FOUND\0' : 'stream: OK\0')
        }
      })
    })
    await new Promise<void>((r) => server.listen(0, '127.0.0.1', () => r()))
    port = (server.address() as net.AddressInfo).port
  })
  afterAll(() => server.close())

  it('bỏ qua khi chưa cấu hình', async () => {
    expect(await scanBuffer(Buffer.from('x'), { host: '' })).toEqual({ status: 'skipped' })
  })
  it('file sạch / file nhiễm', async () => {
    expect(await scanBuffer(Buffer.from('%PDF-1.4 sạch'), { host: '127.0.0.1', port })).toEqual({ status: 'clean' })
    expect(await scanBuffer(Buffer.from('X5O EICAR test'), { host: '127.0.0.1', port })).toEqual({ status: 'infected', signature: 'Eicar-Test-Signature' })
  })
  it('lỗi kết nối trả về error', async () => {
    const r = await scanBuffer(Buffer.from('x'), { host: '127.0.0.1', port: 1, timeoutMs: 2000 })
    expect(r.status).toBe('error')
  })
})
