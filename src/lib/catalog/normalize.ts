/** Bỏ dấu tiếng Việt (kể cả đ/Đ) */
export function removeDiacritics(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
}

/**
 * Chuẩn hóa model / P/N để so trùng và tìm kiếm:
 * bỏ dấu, chữ thường, bỏ mọi ký tự không phải chữ/số.
 * "RG-ES226GC-P" → "rges226gcp", "CTRL-1DR-CF/IP(2.0A)-CU" → "ctrl1drcfip20acu"
 */
export function normalizeModel(input: string | null | undefined): string {
  if (!input) return ''
  return removeDiacritics(input).toLowerCase().replace(/[^a-z0-9]/g, '')
}

/** Slug URL: không dấu, chữ thường, nối bằng "-" */
export function slugify(input: string | null | undefined): string {
  if (!input) return ''
  return removeDiacritics(input)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120)
}

/** Chuẩn hóa chuỗi tìm kiếm tự do (không dấu, chữ thường, gọn khoảng trắng) */
export function normalizeQuery(input: string | null | undefined): string {
  if (!input) return ''
  return removeDiacritics(input).toLowerCase().replace(/\s+/g, ' ').trim().slice(0, 100)
}
