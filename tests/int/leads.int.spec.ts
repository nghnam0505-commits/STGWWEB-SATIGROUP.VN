/** Kiểm tra dữ liệu form khách gửi (không cần DB) */
import { describe, expect, it } from 'vitest'

import { buildStaffEmail, esc } from '@/lib/leads/notify'
import { hit } from '@/lib/leads/rateLimit'
import { checkFiles, normalizePhone, parseLeadForm, safeFileName, sniff } from '@/lib/leads/validate'

const fd = (o: Record<string, string>) => {
  const f = new FormData()
  for (const [k, v] of Object.entries(o)) f.append(k, v)
  return f
}
const base = { name: 'Nguyễn Văn A', phone: '0901 800 118', email: 'A@Example.com', consent: 'on' }

describe('Form khách gửi', () => {
  it('chuẩn hóa số điện thoại Việt Nam', () => {
    expect(normalizePhone('0901.800.118')).toBe('0901800118')
    expect(normalizePhone('+84 901 800 118')).toBe('0901800118')
    expect(normalizePhone('12345')).toBeNull()
  })

  it('báo lỗi khi thiếu thông tin bắt buộc và đồng ý xử lý dữ liệu', () => {
    const { errors } = parseLeadForm(fd({ type: 'contact', name: '', phone: 'abc', email: 'x' }))
    expect(Object.keys(errors).sort()).toEqual(['consent', 'email', 'message', 'name', 'phone'])
  })

  it('đọc danh sách sản phẩm, bỏ dòng trống, giới hạn số lượng hợp lệ', () => {
    const { data, errors } = parseLeadForm(
      fd({ ...base, type: 'quote', 'items.0.model': 'C9300-24P-E', 'items.0.quantity': '3', 'items.0.product': 'not-a-uuid', 'items.1.model': '', 'items.2.model': 'APC SRT3KXLI', 'items.2.quantity': '-5' }),
    )
    expect(errors).toEqual({})
    expect(data.email).toBe('a@example.com')
    expect(data.phone).toBe('0901800118')
    expect(data.items).toEqual([
      { model: 'C9300-24P-E', quantity: 3, product: undefined, note: undefined },
      { model: 'APC SRT3KXLI', quantity: 1, product: undefined, note: undefined },
    ])
  })

  it('báo giá cần ít nhất 1 sản phẩm hoặc nội dung', () => {
    expect(parseLeadForm(fd({ ...base, type: 'quote' })).errors.items).toBeTruthy()
    expect(parseLeadForm(fd({ ...base, type: 'quote', message: 'Cần 10 switch' })).errors.items).toBeUndefined()
  })

  it('nhận diện file theo nội dung thật', () => {
    expect(sniff(new TextEncoder().encode('%PDF-1.7 ...'))).toBe('pdf')
    expect(sniff(new Uint8Array([0x50, 0x4b, 0x03, 0x04, 1]))).toBe('zip-office')
    expect(sniff(new Uint8Array([0x4d, 0x5a, 0x90, 0x00]))).toBeNull() // file .exe
  })

  it('từ chối file đổi đuôi, sai định dạng hoặc quá nhiều', () => {
    const exe = { name: 'boq.pdf', size: 4, bytes: new Uint8Array([0x4d, 0x5a, 0x90, 0x00]) }
    expect(checkFiles([exe]).error).toMatch(/không khớp/)
    expect(checkFiles([{ name: 'virus.exe', size: 4, bytes: new Uint8Array([1]) }]).error).toMatch(/không đúng định dạng/)
    const pdf = { name: 'a.pdf', size: 8, bytes: new TextEncoder().encode('%PDF-1.4') }
    expect(checkFiles(Array(6).fill(pdf)).error).toMatch(/Tối đa 5/)
    const ok = checkFiles([{ ...pdf, name: '../../Bảng BOQ đợt 1.PDF' }])
    expect(ok.error).toBeUndefined()
    expect(ok.files[0]).toMatchObject({ name: 'Bang-BOQ-dot-1.pdf', mimetype: 'application/pdf' })
  })

  it('tên file an toàn', () => {
    expect(safeFileName('C:\\fakepath\\<script>.xlsx')).toBe('script.xlsx')
  })

  it('giới hạn tần suất theo khóa', () => {
    const key = `rl-${Date.now()}`
    const opts = { max: 2, windowMs: 1000 }
    expect(hit(key, 0, opts)).toBe(true)
    expect(hit(key, 10, opts)).toBe(true)
    expect(hit(key, 20, opts)).toBe(false)
    expect(hit(key, 1500, opts)).toBe(true)
  })

  it('email nội bộ không chèn HTML từ khách', () => {
    expect(esc('<b>"x"</b>')).toBe('&lt;b&gt;&quot;x&quot;&lt;/b&gt;')
    const { html } = buildStaffEmail({ id: '1', code: 'RFQ-1', type: 'quote', name: '<script>alert(1)</script>', phone: '1', email: 'a@b.c' }, 'http://x')
    expect(html).not.toContain('<script>')
  })
})
