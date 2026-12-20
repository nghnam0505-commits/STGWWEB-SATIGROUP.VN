import { describe, expect, it } from 'vitest'

import { roleOf } from '@/access'
import { PERMISSIONS, ROLES, can, isRole } from '@/access/roles'

describe('Ma trận phân quyền (RBAC)', () => {
  it('có đúng 6 vai trò theo Master Prompt', () => {
    expect(ROLES).toEqual(['super_admin', 'product_manager', 'technical', 'sales', 'marketing', 'viewer'])
  })

  it('Super Admin quản lý người dùng, các vai trò khác thì không', () => {
    for (const role of ROLES) {
      expect(can(role, 'users', 'create')).toBe(role === 'super_admin')
      expect(can(role, 'users', 'delete')).toBe(role === 'super_admin')
    }
  })

  it('chỉ Super Admin xem được nhật ký, không ai sửa/xóa nhật ký', () => {
    for (const role of ROLES) {
      expect(can(role, 'audit-logs', 'read')).toBe(role === 'super_admin')
      expect(can(role, 'audit-logs', 'update')).toBe(false)
      expect(can(role, 'audit-logs', 'delete')).toBe(false)
    }
  })

  it('giá vốn chỉ Super Admin truy cập', () => {
    for (const role of ROLES) {
      expect(can(role, 'cost-prices', 'read')).toBe(role === 'super_admin')
    }
  })

  it('Viewer chỉ đọc, không thấy giá, tồn kho, RFQ', () => {
    for (const resource of Object.keys(PERMISSIONS) as Array<keyof typeof PERMISSIONS>) {
      for (const action of ['create', 'update', 'delete', 'publish', 'verify'] as const) {
        expect(can('viewer', resource, action)).toBe(false)
      }
    }
    expect(can('viewer', 'prices', 'read')).toBe(false)
    expect(can('viewer', 'inventory', 'read')).toBe(false)
    expect(can('viewer', 'rfq', 'read')).toBe(false)
  })

  it('chỉ Super Admin và Technical được xác minh sản phẩm', () => {
    for (const role of ROLES) {
      expect(can(role, 'products', 'verify')).toBe(role === 'super_admin' || role === 'technical')
    }
  })

  it('Product Manager quản lý sản phẩm, thương hiệu, danh mục', () => {
    expect(can('product_manager', 'products', 'create')).toBe(true)
    expect(can('product_manager', 'products', 'publish')).toBe(true)
    expect(can('product_manager', 'taxonomy', 'delete')).toBe(true)
    expect(can('product_manager', 'rfq', 'update')).toBe(false)
  })

  it('Sales xử lý báo giá, Marketing không', () => {
    expect(can('sales', 'rfq', 'update')).toBe(true)
    expect(can('marketing', 'rfq', 'read')).toBe(false)
  })

  it('Marketing quản lý nội dung và SEO', () => {
    expect(can('marketing', 'content', 'publish')).toBe(true)
    expect(can('marketing', 'seo', 'update')).toBe(true)
    expect(can('marketing', 'products', 'delete')).toBe(false)
  })

  it('vai trò không hợp lệ hoặc thiếu không có quyền gì', () => {
    expect(can(null, 'products', 'read')).toBe(false)
    expect(isRole('hacker')).toBe(false)
    expect(roleOf({ user: { id: 1, role: 'hacker' } } as never)).toBeNull()
  })

  it('tài khoản bị khóa (active = false) mất toàn bộ quyền', () => {
    expect(roleOf({ user: { id: 1, role: 'super_admin', active: false } } as never)).toBeNull()
    expect(roleOf({ user: { id: 1, role: 'super_admin', active: true } } as never)).toBe('super_admin')
  })
})
