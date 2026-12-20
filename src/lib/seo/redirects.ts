/** Chuẩn hóa đường dẫn nguồn: bỏ tên miền, bỏ "/" cuối, sắp xếp tham số query */
export function normalizeRedirectFrom(raw: string): string {
  let v = raw.trim()
  try {
    if (/^https?:\/\//i.test(v)) {
      const u = new URL(v)
      v = u.pathname + u.search
    }
  } catch {
    /* giữ nguyên */
  }
  if (!v.startsWith('/')) v = `/${v}`
  const [path, query = ''] = v.split('?')
  const cleanPath = path.length > 1 ? path.replace(/\/+$/, '') : path
  const params = new URLSearchParams(query)
  params.sort()
  const q = params.toString()
  return q ? `${cleanPath}?${q}` : cleanPath
}

export type RedirectRule = { to: string; permanent: boolean }

/** Tìm redirect: ưu tiên khớp cả query, sau đó chỉ đường dẫn */
export function matchRedirect(map: Map<string, RedirectRule>, pathname: string, search: string): RedirectRule | null {
  const withQuery = normalizeRedirectFrom(pathname + search)
  const pathOnly = normalizeRedirectFrom(pathname)
  return map.get(withQuery) ?? map.get(pathOnly) ?? null
}
