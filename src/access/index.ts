import type { Access, FieldAccess, PayloadRequest } from 'payload'

import { type Action, type Resource, type Role, can, isRole } from './roles'

export type AdminUser = { id: string | number; role?: string | null; active?: boolean | null }

/** Lấy vai trò hợp lệ của người dùng đang đăng nhập (chỉ tài khoản quản trị đang hoạt động) */
export function roleOf(req: Pick<PayloadRequest, 'user'>): Role | null {
  const user = req.user as AdminUser | null | undefined
  if (!user || user.active === false) return null
  return isRole(user.role) ? user.role : null
}

/** Tạo hàm access của Payload từ ma trận quyền */
export const allow =
  (resource: Resource, action: Action): Access =>
  ({ req }) =>
    can(roleOf(req), resource, action)

/** Access theo cấp trường */
export const allowField =
  (resource: Resource, action: Action): FieldAccess =>
  ({ req }) =>
    can(roleOf(req), resource, action)

export const isSuperAdmin: Access = ({ req }) => roleOf(req) === 'super_admin'

/** Ai cũng đọc được (dùng cho nội dung public) */
export const anyone: Access = () => true

/** Không ai được phép (dùng cho collection append-only) */
export const nobody: Access = () => false

/** Bộ access CRUD chuẩn cho một tài nguyên */
export const crudAccess = (resource: Resource) => ({
  create: allow(resource, 'create'),
  read: allow(resource, 'read'),
  update: allow(resource, 'update'),
  delete: allow(resource, 'delete'),
})
