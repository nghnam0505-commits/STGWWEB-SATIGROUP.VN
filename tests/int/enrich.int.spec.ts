import { describe, expect, it } from 'vitest'

import { isProductImageUrl, isSafeImageUrl, normalizeSpecValue } from '@/lib/catalog/enrich'

const def = (key: string, dataType: string, options: string[] = []) => ({ key, dataType, options: options.map((value) => ({ value })) }) as never

describe('normalizeSpecValue', () => {
  it('lấy số đầu tiên cho thông số kiểu số', () => {
    expect(normalizeSpecValue(def('poe_budget_w', 'number'), '370 W')).toEqual({ valueNumber: 370 })
    expect(normalizeSpecValue(def('user_capacity', 'number'), '10,000 users')).toEqual({ valueNumber: 10000 })
    expect(normalizeSpecValue(def('x', 'number'), 'không rõ')).toBeNull()
  })
  it('ánh xạ giá trị chọn 1 về danh sách cho phép', () => {
    expect(normalizeSpecValue(def('layer', 'enum', ['L2', 'L2+', 'L3']), 'Layer 2+')).toEqual({ valueOptions: ['L2+'] })
    expect(normalizeSpecValue(def('management', 'enum', ['Unmanaged', 'Smart', 'Managed', 'Cloud']), 'Full managed')).toEqual({ valueOptions: ['Managed'] })
    expect(normalizeSpecValue(def('wifi_standard', 'enum', ['Wi-Fi 5', 'Wi-Fi 6']), '802.11ac Wave2')).toEqual({ valueOptions: ['Wi-Fi 5'] })
    expect(normalizeSpecValue(def('layer', 'enum', ['L2', 'L2+', 'L3']), 'NGFW')).toBeNull()
  })
  it('gom nhiều lựa chọn', () => {
    const d = def('port_speed', 'multi_enum', ['100M', '1G', '2.5G', '10G', '25G', '40G', '100G'])
    expect(normalizeSpecValue(d, '7 x 1GbE, 1 x 2.5GbE, 1 x 10G SFP+')).toEqual({ valueOptions: ['1G', '2.5G', '10G'] })
    expect(normalizeSpecValue(def('poe_standard', 'multi_enum', ['802.3af', '802.3at', '802.3bt']), 'Class 4 PoE')).toEqual({ valueOptions: ['802.3at'] })
  })
  it('giữ nguyên chữ cho thông số kiểu chữ, bỏ khoảng số', () => {
    expect(normalizeSpecValue(def('uplink', 'text'), '4 x SFP/SFP+')).toEqual({ valueText: '4 x SFP/SFP+' })
    expect(normalizeSpecValue(def('r', 'range'), '100-240')).toBeNull()
  })
})

describe('isSafeImageUrl', () => {
  it('chỉ cho phép http(s) công khai', () => {
    expect(isSafeImageUrl('https://cdn.mikrotik.com/a.webp')).toBe(true)
    expect(isSafeImageUrl('file:///etc/passwd')).toBe(false)
    expect(isSafeImageUrl('http://127.0.0.1/x.png')).toBe(false)
    expect(isSafeImageUrl('http://192.168.1.2/x.png')).toBe(false)
  })
})

describe('isProductImageUrl', () => {
  it('bỏ logo, banner, icon nhưng giữ ảnh có chữ "silicon", "semiconductor"', () => {
    expect(isProductImageUrl('https://a.vn/media/may_huy_tai_lieu_silicon_ps_2800c_1.png')).toBe(true)
    expect(isProductImageUrl('https://toshiba.semicon-storage.com/product/mg09aca.jpg')).toBe(true)
    expect(isProductImageUrl('https://a.vn/semiconductor/ddr4.png')).toBe(true)
    expect(isProductImageUrl('https://a.vn/img/icon-cart.png')).toBe(false)
    expect(isProductImageUrl('https://a.vn/favicon.png')).toBe(false)
    expect(isProductImageUrl('https://a.vn/logo.png')).toBe(false)
  })
})
