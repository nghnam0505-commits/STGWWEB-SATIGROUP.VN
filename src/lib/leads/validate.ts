/** Kiểm tra dữ liệu form khách gửi (hàm thuần, dùng được trong test) */

export const LEAD_TYPES = [
  { value: 'quote', label: 'Yêu cầu báo giá' },
  { value: 'boq', label: 'Gửi BOQ dự án' },
  { value: 'contact', label: 'Liên hệ tư vấn' },
] as const
export type LeadType = (typeof LEAD_TYPES)[number]['value']

export const MAX_ITEMS = 50
export const MAX_FILES = 5
export const MAX_FILE_BYTES = 20 * 1024 * 1024
export const MAX_TOTAL_BYTES = 50 * 1024 * 1024
/** Thời gian tối thiểu (ms) từ khi mở form đến khi gửi – chặn bot gửi tức thì */
export const MIN_FILL_MS = 2500

export const FILE_ACCEPT = '.pdf,.xlsx,.xls,.csv,.docx,.doc,.png,.jpg,.jpeg,.dwg'

export type LeadItem = { product?: string; model: string; quantity: number; note?: string }

export type LeadInput = {
  type: LeadType
  name: string
  phone: string
  email: string
  company?: string
  taxCode?: string
  province?: string
  message?: string
  solution?: string
  items: LeadItem[]
  consent: boolean
  sourceUrl?: string
}

export type LeadErrors = Partial<Record<keyof LeadInput | 'files' | 'form', string>>

const str = (v: FormDataEntryValue | null | undefined, max: number) =>
  typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : ''
const text = (v: FormDataEntryValue | null | undefined, max: number) =>
  typeof v === 'string' ? v.replace(/\r\n/g, '\n').trim().slice(0, max) : ''

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Số điện thoại Việt Nam: 0xxxxxxxxx (10 số) hoặc +84xxxxxxxxx; cho phép dấu chấm, cách, gạch */
export function normalizePhone(raw: string): string | null {
  const digits = raw.replace(/[\s.\-()]/g, '')
  const m = /^(?:\+?84|0)(\d{9})$/.exec(digits)
  return m ? `0${m[1]}` : null
}

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) && v.length <= 254

/** Đọc FormData thành dữ liệu sạch + lỗi theo từng trường */
export function parseLeadForm(fd: FormData): { data: LeadInput; errors: LeadErrors } {
  const rawType = str(fd.get('type'), 20)
  const type: LeadType = (LEAD_TYPES.map((t) => t.value) as string[]).includes(rawType) ? (rawType as LeadType) : 'contact'

  const items: LeadItem[] = []
  for (let i = 0; i < MAX_ITEMS; i++) {
    const model = str(fd.get(`items.${i}.model`), 120)
    if (!model) continue
    const qty = Math.round(Number(str(fd.get(`items.${i}.quantity`), 10) || 1))
    const product = str(fd.get(`items.${i}.product`), 40)
    items.push({
      model,
      quantity: Number.isFinite(qty) && qty > 0 ? Math.min(qty, 1_000_000) : 1,
      product: UUID.test(product) ? product : undefined,
      note: str(fd.get(`items.${i}.note`), 200) || undefined,
    })
  }

  const solution = str(fd.get('solution'), 40)
  const data: LeadInput = {
    type,
    name: str(fd.get('name'), 120),
    phone: str(fd.get('phone'), 30),
    email: str(fd.get('email'), 254).toLowerCase(),
    company: str(fd.get('company'), 200) || undefined,
    taxCode: str(fd.get('taxCode'), 20) || undefined,
    province: str(fd.get('province'), 100) || undefined,
    message: text(fd.get('message'), 5000) || undefined,
    solution: UUID.test(solution) ? solution : undefined,
    items,
    consent: fd.get('consent') === 'on' || fd.get('consent') === 'true',
    sourceUrl: str(fd.get('sourceUrl'), 300) || undefined,
  }

  const errors: LeadErrors = {}
  if (data.name.length < 2) errors.name = 'Vui lòng nhập họ tên.'
  const phone = normalizePhone(data.phone)
  if (!phone) errors.phone = 'Số điện thoại chưa đúng (ví dụ 0901 800 118).'
  else data.phone = phone
  if (!isEmail(data.email)) errors.email = 'Email chưa đúng định dạng.'
  if (data.taxCode && !/^\d{10}(-\d{3})?$/.test(data.taxCode)) errors.taxCode = 'Mã số thuế gồm 10 số (hoặc 10 số-3 số).'
  if (type === 'contact' && !data.message) errors.message = 'Vui lòng cho biết nội dung cần tư vấn.'
  if (type === 'quote' && items.length === 0 && !data.message) errors.items = 'Thêm ít nhất một sản phẩm hoặc mô tả nhu cầu.'
  if (!data.consent) errors.consent = 'Vui lòng đồng ý để SatiGroup xử lý thông tin liên hệ của bạn.'
  return { data, errors }
}

/* ---------- Kiểm tra file đính kèm theo nội dung thật (magic bytes), không tin phần mở rộng ---------- */

type Kind = 'pdf' | 'zip-office' | 'ole-office' | 'png' | 'jpg' | 'csv' | 'dwg'

const EXT_KIND: Record<string, Kind> = {
  pdf: 'pdf',
  xlsx: 'zip-office',
  docx: 'zip-office',
  xls: 'ole-office',
  doc: 'ole-office',
  png: 'png',
  jpg: 'jpg',
  jpeg: 'jpg',
  csv: 'csv',
  dwg: 'dwg',
}

export const MIME_BY_EXT: Record<string, string> = {
  pdf: 'application/pdf',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  doc: 'application/msword',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  csv: 'text/csv',
  dwg: 'image/vnd.dwg',
}

const startsWith = (buf: Uint8Array, sig: number[]) => sig.every((b, i) => buf[i] === b)

export function sniff(buf: Uint8Array): Kind | null {
  if (startsWith(buf, [0x25, 0x50, 0x44, 0x46, 0x2d])) return 'pdf' // %PDF-
  if (startsWith(buf, [0x50, 0x4b, 0x03, 0x04])) return 'zip-office'
  if (startsWith(buf, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])) return 'ole-office'
  if (startsWith(buf, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'png'
  if (startsWith(buf, [0xff, 0xd8, 0xff])) return 'jpg'
  if (startsWith(buf, [0x41, 0x43, 0x31, 0x30])) return 'dwg' // AC10xx
  // CSV: văn bản, không có byte 0 trong 4 KB đầu
  const head = buf.subarray(0, 4096)
  if (head.length > 0 && !head.includes(0)) return 'csv'
  return null
}

export const extOf = (name: string) => (/\.([a-z0-9]+)$/i.exec(name)?.[1] ?? '').toLowerCase()

/** Tên file an toàn để lưu: bỏ đường dẫn, ký tự lạ */
export function safeFileName(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? 'file'
  const ext = extOf(base)
  const stem = base
    .slice(0, ext ? -(ext.length + 1) : undefined)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
  return `${stem || 'file'}.${ext}`
}

export type CheckedFile = { name: string; mimetype: string; data: Buffer; size: number }

export function checkFiles(files: { name: string; size: number; bytes: Uint8Array }[]): { files: CheckedFile[]; error?: string } {
  const real = files.filter((f) => f.size > 0 && f.name)
  if (real.length > MAX_FILES) return { files: [], error: `Tối đa ${MAX_FILES} file.` }
  let total = 0
  const out: CheckedFile[] = []
  for (const f of real) {
    const ext = extOf(f.name)
    const expected = EXT_KIND[ext]
    if (!expected) return { files: [], error: `File "${f.name}" không đúng định dạng cho phép (${FILE_ACCEPT}).` }
    if (f.size > MAX_FILE_BYTES) return { files: [], error: `File "${f.name}" vượt quá 20 MB.` }
    total += f.size
    if (total > MAX_TOTAL_BYTES) return { files: [], error: 'Tổng dung lượng file vượt quá 50 MB.' }
    if (sniff(f.bytes) !== expected) return { files: [], error: `Nội dung file "${f.name}" không khớp định dạng .${ext}.` }
    out.push({ name: safeFileName(f.name), mimetype: MIME_BY_EXT[ext], data: Buffer.from(f.bytes), size: f.size })
  }
  return { files: out }
}
