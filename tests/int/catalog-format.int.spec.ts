import { describe, expect, it } from 'vitest'

import { parseSpecCell } from '@/lib/catalog/excel'
import { facetValues, formatSpecValue, parsePage, parseSort, parseSpecFilters, priceLabel } from '@/lib/catalog/format'
import { normalizeModel, normalizeQuery, slugify } from '@/lib/catalog/normalize'

describe('chuẩn hóa model / slug / truy vấn', () => {
  it('normalizeModel bỏ ký tự đặc biệt, không dấu, chữ thường', () => {
    expect(normalizeModel('RG-ES226GC-P')).toBe('rges226gcp')
    expect(normalizeModel('CTRL-1DR-CF/IP(2.0A)-CU')).toBe('ctrl1drcfip20acu')
    expect(normalizeModel(null)).toBe('')
  })
  it('slugify và normalizeQuery xử lý tiếng Việt', () => {
    expect(slugify('Bộ lưu điện Đa năng 3kVA')).toBe('bo-luu-dien-da-nang-3kva')
    expect(normalizeQuery('  Bộ   CHUYỂN mạch ')).toBe('bo chuyen mach')
  })
})

describe('giá: không bao giờ hiển thị 0 đ', () => {
  it('mặc định là Liên hệ báo giá', () => {
    expect(priceLabel('request_quote', { amount: 100, currency: 'VND', vatIncluded: true }).text).toBe('Liên hệ báo giá')
    expect(priceLabel('public', null).text).toBe('Liên hệ báo giá')
    expect(priceLabel('public', { amount: 0, currency: 'VND', vatIncluded: true }).text).toBe('Liên hệ báo giá')
    expect(priceLabel('project', null).isQuote).toBe(true)
  })
  it('hiển thị giá công khai hợp lệ', () => {
    expect(priceLabel('public', { amount: 12345000, currency: 'VND', vatIncluded: false })).toEqual({ text: '12.345.000 đ', isQuote: false, note: 'Chưa gồm VAT' })
    expect(priceLabel('public', { amount: 1999.5, currency: 'USD', vatIncluded: true }).text).toBe('1,999.5 USD')
  })
})

describe('thông số', () => {
  it('định dạng theo kiểu dữ liệu', () => {
    expect(formatSpecValue({ dataType: 'number', unit: 'W' }, { valueNumber: 370 })).toBe('370 W')
    expect(formatSpecValue({ dataType: 'range', unit: 'V' }, { valueNumber: 100, valueNumberMax: 240 })).toBe('100 – 240 V')
    expect(formatSpecValue({ dataType: 'boolean' }, { valueBool: false })).toBe('Không')
    expect(formatSpecValue({ dataType: 'multi_enum' }, { valueOptions: ['1G', '10G'] })).toBe('1G, 10G')
    expect(formatSpecValue({ dataType: 'text' }, { valueText: '  ' })).toBeNull()
    expect(facetValues({ dataType: 'boolean' }, { valueBool: true })).toEqual(['true'])
  })
  it('đọc ô Excel theo kiểu dữ liệu', () => {
    expect(parseSpecCell({ dataType: 'number' }, '1,5').value).toEqual({ valueNumber: 1.5 })
    expect(parseSpecCell({ dataType: 'range' }, '100 - 240').value).toEqual({ valueNumber: 100, valueNumberMax: 240 })
    expect(parseSpecCell({ dataType: 'boolean' }, 'Có').value).toEqual({ valueBool: true })
    expect(parseSpecCell({ dataType: 'multi_enum', options: [{ value: 'a' }, { value: 'b' }] }, 'a; b').value).toEqual({ valueOptions: ['a', 'b'] })
    expect(parseSpecCell({ dataType: 'enum', options: [{ value: 'a' }] }, 'z').error).toMatch(/không nằm trong/)
    expect(parseSpecCell({ dataType: 'number' }, 'abc').error).toBeTruthy()
  })
})

describe('tham số URL', () => {
  it('chỉ nhận khóa bộ lọc hợp lệ', () => {
    expect(parseSpecFilters({ 'f.number_of_ports': ['24', '24', '48'], 'f.BAD-KEY': 'x', q: 'abc' })).toEqual({ number_of_ports: ['24', '48'] })
    expect(parseSort('name')).toBe('name')
    expect(parseSort('drop table')).toBe('relevance')
    expect(parsePage('3')).toBe(3)
    expect(parsePage('-1')).toBe(1)
  })
})
