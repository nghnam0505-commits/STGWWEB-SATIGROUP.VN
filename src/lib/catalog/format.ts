/**
 * Hàm thuần (không truy cập DB) cho hiển thị catalog: giá, giá trị thông số, bộ lọc.
 * Tách riêng để kiểm thử đơn vị.
 */

export type SpecDef = {
  id: string
  key: string
  label: string
  dataType: 'text' | 'number' | 'boolean' | 'enum' | 'multi_enum' | 'range'
  unit?: string | null
  groupLabel?: string | null
  filterable?: boolean | null
  comparable?: boolean | null
  showInCard?: boolean | null
  sortOrder?: number | null
}

export type SpecValue = {
  valueText?: string | null
  valueNumber?: number | null
  valueNumberMax?: number | null
  valueBool?: boolean | null
  valueOptions?: string[] | null
  verified?: boolean | null
}

const numberFmt = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 3 })

/** Giá trị thông số dạng chữ để hiển thị. Trả về null nếu rỗng. */
export function formatSpecValue(def: Pick<SpecDef, 'dataType' | 'unit'>, v: SpecValue): string | null {
  const unit = def.unit ? ` ${def.unit}` : ''
  switch (def.dataType) {
    case 'number':
      if (v.valueNumber == null) return v.valueText?.trim() || null
      return `${numberFmt.format(v.valueNumber)}${unit}`
    case 'range':
      if (v.valueNumber == null) return v.valueText?.trim() || null
      if (v.valueNumberMax == null || v.valueNumberMax === v.valueNumber) return `${numberFmt.format(v.valueNumber)}${unit}`
      return `${numberFmt.format(v.valueNumber)} – ${numberFmt.format(v.valueNumberMax)}${unit}`
    case 'boolean':
      if (v.valueBool == null) return null
      return v.valueBool ? 'Có' : 'Không'
    case 'enum':
    case 'multi_enum':
      if (v.valueOptions?.length) return v.valueOptions.join(', ')
      return v.valueText?.trim() || null
    default:
      return v.valueText?.trim() || null
  }
}

/** Các giá trị dùng để lọc (chuỗi) của một dòng thông số */
export function facetValues(def: Pick<SpecDef, 'dataType'>, v: SpecValue): string[] {
  switch (def.dataType) {
    case 'number':
    case 'range':
      return v.valueNumber == null ? [] : [String(v.valueNumber)]
    case 'boolean':
      return v.valueBool == null ? [] : [v.valueBool ? 'true' : 'false']
    case 'enum':
    case 'multi_enum':
      if (v.valueOptions?.length) return v.valueOptions
      return v.valueText?.trim() ? [v.valueText.trim()] : []
    default:
      return v.valueText?.trim() ? [v.valueText.trim()] : []
  }
}

export function facetLabel(def: Pick<SpecDef, 'dataType' | 'unit'>, value: string): string {
  if (def.dataType === 'boolean') return value === 'true' ? 'Có' : 'Không'
  if (def.dataType === 'number' || def.dataType === 'range') {
    const n = Number(value)
    return Number.isFinite(n) ? `${numberFmt.format(n)}${def.unit ? ` ${def.unit}` : ''}` : value
  }
  return value
}

export type PriceInfo = { amount: number; currency: 'VND' | 'USD'; vatIncluded: boolean } | null

const vnd = new Intl.NumberFormat('vi-VN')
const usd = new Intl.NumberFormat('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })

/**
 * Nhãn giá công khai. Không bao giờ trả về "0 đ":
 * chỉ hiển thị số khi sản phẩm chọn "Giá công khai" VÀ có giá hợp lệ > 0; còn lại là "Liên hệ báo giá".
 */
export function priceLabel(priceDisplay: string | null | undefined, price: PriceInfo): { text: string; isQuote: boolean; note?: string } {
  if (priceDisplay !== 'public' || !price || !(price.amount > 0)) {
    return { text: priceDisplay === 'project' ? 'Giá theo dự án – liên hệ' : 'Liên hệ báo giá', isQuote: true }
  }
  const text = price.currency === 'USD' ? `${usd.format(price.amount)} USD` : `${vnd.format(price.amount)} đ`
  return { text, isQuote: false, note: price.vatIncluded ? 'Đã gồm VAT' : 'Chưa gồm VAT' }
}

/** Đọc bộ lọc thông số từ query string: ?f.port_count=24&f.port_count=48&f.poe=true */
export function parseSpecFilters(searchParams: Record<string, string | string[] | undefined>): Record<string, string[]> {
  const out: Record<string, string[]> = {}
  for (const [k, raw] of Object.entries(searchParams)) {
    if (!k.startsWith('f.')) continue
    const key = k.slice(2)
    if (!/^[a-z0-9_]{1,64}$/.test(key)) continue
    const vals = (Array.isArray(raw) ? raw : [raw]).filter((x): x is string => typeof x === 'string' && x.length > 0 && x.length <= 120)
    if (vals.length) out[key] = Array.from(new Set(vals)).slice(0, 20)
  }
  return out
}

export const SORTS = [
  { value: 'relevance', label: 'Phù hợp nhất' },
  { value: 'name', label: 'Tên A → Z' },
  { value: '-name', label: 'Tên Z → A' },
  { value: 'newest', label: 'Mới cập nhật' },
] as const
export type SortValue = (typeof SORTS)[number]['value']

export function parseSort(v: unknown): SortValue {
  return SORTS.some((s) => s.value === v) ? (v as SortValue) : 'relevance'
}

export function parsePage(v: unknown): number {
  const n = Number(Array.isArray(v) ? v[0] : v)
  return Number.isInteger(n) && n >= 1 && n <= 10000 ? n : 1
}
