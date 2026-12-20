import { NextResponse, type NextRequest } from 'next/server'

import { matchRedirect, normalizeRedirectFrom, type RedirectRule } from '@/lib/seo/redirects'

/**
 * Áp dụng chuyển hướng quản lý trong CMS (collection `redirects`).
 * Danh sách được lấy qua API nội bộ và lưu đệm 60 giây; lỗi khi tải thì giữ danh sách cũ.
 */
const TTL_MS = 60_000
let cache: { at: number; map: Map<string, RedirectRule> } = { at: 0, map: new Map() }
let loading: Promise<void> | null = null

async function load() {
  const origin = process.env.INTERNAL_URL || `http://127.0.0.1:${process.env.PORT || 3000}`
  try {
    const res = await fetch(`${origin}/api/redirects?limit=2000&depth=0&where[active][equals]=true`, {
      headers: { accept: 'application/json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(3000),
    })
    if (!res.ok) throw new Error(String(res.status))
    const json = (await res.json()) as { docs: { from: string; to: string; permanent?: boolean }[] }
    const map = new Map<string, RedirectRule>()
    for (const d of json.docs) map.set(normalizeRedirectFrom(d.from), { to: d.to, permanent: d.permanent !== false })
    cache = { at: Date.now(), map }
  } catch {
    cache = { ...cache, at: Date.now() - TTL_MS + 10_000 } // thử lại sau 10 giây
  }
}

export async function proxy(req: NextRequest) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return NextResponse.next()
  if (Date.now() - cache.at > TTL_MS) {
    loading ??= load().finally(() => (loading = null))
    await loading
  }
  const rule = matchRedirect(cache.map, req.nextUrl.pathname, req.nextUrl.search)
  if (!rule) return NextResponse.next()
  const target = rule.to.startsWith('/') ? new URL(rule.to, req.nextUrl.origin) : new URL(rule.to)
  if (target.href === req.nextUrl.href) return NextResponse.next()
  return NextResponse.redirect(target, rule.permanent ? 301 : 302)
}

export const config = {
  // Bỏ qua API, trang quản trị, tài nguyên tĩnh và file có phần mở rộng (trừ .html của site cũ)
  matcher: ['/((?!api|admin|_next|favicon.ico|robots.txt|sitemap.xml|.*\\.(?!html?$)[a-zA-Z0-9]+$).*)'],
}
