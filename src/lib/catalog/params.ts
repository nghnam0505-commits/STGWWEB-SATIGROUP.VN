import { parsePage, parseSort, parseSpecFilters } from './format'

export type SP = Record<string, string | string[] | undefined>

/** Đọc tham số danh sách từ URL (đã kiểm tra hợp lệ) */
export function readListParams(sp: SP) {
  const qRaw = Array.isArray(sp.q) ? sp.q[0] : sp.q
  const q = (qRaw ?? '').trim().slice(0, 100)
  const brandsRaw = sp.hang
  const brands = (Array.isArray(brandsRaw) ? brandsRaw : brandsRaw ? [brandsRaw] : []).filter((b) => /^[a-z0-9-]{1,80}$/.test(b)).slice(0, 20)
  return {
    q,
    sort: parseSort(Array.isArray(sp.sort) ? sp.sort[0] : sp.sort),
    page: parsePage(sp.page),
    filters: parseSpecFilters(sp),
    brands,
  }
}

/** Trang có lọc/tìm kiếm/sắp xếp → noindex để tránh trùng lặp nội dung */
export function isFilteredView(p: ReturnType<typeof readListParams>) {
  return Boolean(p.q || p.brands.length || Object.keys(p.filters).length || p.sort !== 'relevance')
}
