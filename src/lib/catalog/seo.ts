/** Tạo nội dung SEO mặc định cho sản phẩm khi người quản trị để trống. */

export const SEO_TITLE_MAX = 70
export const SEO_DESCRIPTION_MAX = 170

export function clip(text: string, max: number): string {
  const t = text.replace(/\s+/g, ' ').trim()
  if (t.length <= max) return t
  const cut = t.slice(0, max - 1)
  const at = cut.lastIndexOf(' ')
  return `${(at > max * 0.6 ? cut.slice(0, at) : cut).replace(/[\s,.;:–-]+$/, '')}…`
}

export type ProductSeoInput = {
  name: string
  model?: string | null
  brand?: string | null
  category?: string | null
  shortDescription?: string | null
}

export function buildProductSeoTitle({ name, model, category }: ProductSeoInput): string {
  const base = model && !name.toLowerCase().includes(model.toLowerCase()) ? `${name} ${model}` : name
  const withCat = category ? `${base} – ${category}` : base
  return withCat.length <= SEO_TITLE_MAX ? withCat : clip(base, SEO_TITLE_MAX)
}

export function buildProductSeoDescription({ name, model, brand, category, shortDescription }: ProductSeoInput): string {
  const sd = shortDescription?.trim()
  if (sd && sd.length >= 60) return clip(sd, SEO_DESCRIPTION_MAX)
  const parts = [
    `${name}${model && !name.toLowerCase().includes(model.toLowerCase()) ? ` (model ${model})` : ''}${brand ? ` chính hãng ${brand}` : ''}${category ? `, nhóm ${category}` : ''}.`,
    sd ? sd.replace(/\.?$/, '.') : '',
    'Tư vấn kỹ thuật, báo giá dự án từ SatiGroup.',
  ]
  return clip(parts.filter(Boolean).join(' '), SEO_DESCRIPTION_MAX)
}

/**
 * Mô tả SEO đang lưu là câu tự sinh từ lúc sản phẩm chưa có mô tả ngắn, nay đã có mô tả ngắn tốt hơn.
 * So khớp nguyên văn nên nội dung người quản trị tự nhập không bao giờ bị coi là lỗi thời.
 */
export function isStaleAutoSeoDescription(current: string | null | undefined, input: ProductSeoInput): boolean {
  if (!current) return false
  const fresh = buildProductSeoDescription(input)
  return fresh !== current && current === buildProductSeoDescription({ ...input, shortDescription: null })
}
