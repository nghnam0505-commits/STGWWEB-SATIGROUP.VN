import { APIError, type Access, type CollectionConfig, type FieldAccess } from 'payload'

import { roleOf } from '@/access'
import { ROLES, ROLE_LABELS } from '@/access/roles'
import { setSystemFields } from '@/hooks/systemFields'

export const MIN_PASSWORD_LENGTH = 12

const superAdminOrSelf: Access = ({ req }) => {
  if (roleOf(req) === 'super_admin') return true
  if (!req.user) return false
  return { id: { equals: req.user.id } }
}

const superAdminField: FieldAccess = ({ req }) => roleOf(req) === 'super_admin'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Người dùng', plural: 'Người dùng' },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'role', 'active', 'updatedAt'],
    group: 'Hệ thống',
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000, // khóa 15 phút sau 5 lần đăng nhập sai
    tokenExpiration: 8 * 60 * 60, // 8 giờ
    cookies: {
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Lax',
    },
  },
  access: {
    // Chỉ tài khoản đang hoạt động, có vai trò hợp lệ mới vào được /admin
    admin: ({ req }) => roleOf(req) !== null,
    create: ({ req }) => roleOf(req) === 'super_admin',
    read: superAdminOrSelf,
    update: superAdminOrSelf,
    delete: ({ req }) => roleOf(req) === 'super_admin',
  },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        const password = (data as { password?: string } | undefined)?.password
        if (typeof password === 'string' && password.length < MIN_PASSWORD_LENGTH) {
          throw new APIError(`Mật khẩu phải có ít nhất ${MIN_PASSWORD_LENGTH} ký tự.`, 400, undefined, true)
        }
        return data
      },
    ],
    beforeChange: [
      async ({ data, operation, req }) => {
        // Tài khoản đầu tiên của hệ thống luôn là Super Admin
        if (operation === 'create') {
          const { totalDocs } = await req.payload.count({ collection: 'users', overrideAccess: true, req })
          if (totalDocs === 0) {
            data.role = 'super_admin'
            data.active = true
          }
        }
        return data
      },
      setSystemFields,
    ],
  },
  fields: [
    { name: 'name', label: 'Họ tên', type: 'text' },
    {
      name: 'role',
      label: 'Vai trò',
      type: 'select',
      required: true,
      defaultValue: 'viewer',
      saveToJWT: true,
      options: ROLES.map((value) => ({ value, label: ROLE_LABELS[value] })),
      access: { create: superAdminField, update: superAdminField },
      admin: { position: 'sidebar' },
    },
    {
      name: 'active',
      label: 'Đang hoạt động',
      type: 'checkbox',
      defaultValue: true,
      saveToJWT: true,
      access: { create: superAdminField, update: superAdminField },
      admin: { position: 'sidebar', description: 'Bỏ chọn để khóa tài khoản mà không xóa.' },
    },
    { name: 'phone', label: 'Điện thoại', type: 'text' },
    {
      name: 'createdBy',
      label: 'Người tạo',
      type: 'relationship',
      relationTo: 'users',
      admin: { position: 'sidebar', readOnly: true },
      access: { update: () => false },
    },
    {
      name: 'updatedBy',
      label: 'Người cập nhật cuối',
      type: 'relationship',
      relationTo: 'users',
      admin: { position: 'sidebar', readOnly: true },
      access: { update: () => false },
    },
  ],
}
