import { describe, expect, it } from 'vitest'

import { buildProductSeoDescription, buildProductSeoTitle, clip, isStaleAutoSeoDescription, SEO_DESCRIPTION_MAX, SEO_TITLE_MAX } from '@/lib/catalog/seo'

describe('SEO mặc định sản phẩm', () => {
  it('title gồm tên và danh mục, không lặp model', () => {
    expect(buildProductSeoTitle({ name: 'APC SRV2KI', model: 'SRV2KI', category: 'UPS' })).toBe('APC SRV2KI – UPS')
  })
  it('title quá dài thì bỏ danh mục và cắt ≤ 70', () => {
    const t = buildProductSeoTitle({ name: 'Schneider Electric Easy Rack ER6202 tủ rack 42U rộng 600mm sâu 1000mm', category: 'Tủ rack & PDU trung tâm dữ liệu' })
    expect(t.length).toBeLessThanOrEqual(SEO_TITLE_MAX)
    expect(t).not.toContain('Tủ rack & PDU')
  })
  it('description dùng mô tả ngắn nếu đủ dài, giới hạn 170', () => {
    const sd = 'Eaton 9E2000I là UPS online chuyển đổi kép dạng tower với công suất 2000 VA/1600 W. '.repeat(3)
    const d = buildProductSeoDescription({ name: 'Eaton 9E2000I', shortDescription: sd })
    expect(d.length).toBeLessThanOrEqual(SEO_DESCRIPTION_MAX)
    expect(d.startsWith('Eaton 9E2000I là UPS')).toBe(true)
  })
  it('description mặc định khi chưa có mô tả', () => {
    const d = buildProductSeoDescription({ name: 'Ruijie RG-S2910', brand: 'Ruijie', category: 'Thiết bị mạng' })
    expect(d).toContain('chính hãng Ruijie')
    expect(d).toContain('SatiGroup')
  })
  it('chỉ làm mới mô tả tự sinh khi đã có mô tả ngắn, giữ nội dung tự nhập', () => {
    const base = { name: 'Bàn họp YCHIMT041', model: 'YCHIMT041', brand: 'YCHI', category: 'Nội thất' }
    const shortDescription = 'Bàn họp YCHIMT041 3600 × 1200 × 750 mm, mặt nâu, chân vòm, MDF phủ melamine, bảo hành 12 tháng.'
    const auto = buildProductSeoDescription(base)
    expect(isStaleAutoSeoDescription(auto, { ...base, shortDescription })).toBe(true)
    expect(isStaleAutoSeoDescription(auto, base)).toBe(false)
    expect(isStaleAutoSeoDescription('Mô tả do quản trị nhập', { ...base, shortDescription })).toBe(false)
    expect(isStaleAutoSeoDescription(shortDescription, { ...base, shortDescription })).toBe(false)
    expect(isStaleAutoSeoDescription(null, { ...base, shortDescription })).toBe(false)
  })
  it('clip cắt theo từ', () => {
    expect(clip('một hai ba bốn năm sáu', 12)).toBe('một hai ba…')
  })
})
