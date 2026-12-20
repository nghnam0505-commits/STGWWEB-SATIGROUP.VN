import type { CollectionConfig } from 'payload'

import { roleOf } from '@/access'
import { ROLES, ROLE_LABELS } from '@/access/roles'
import { setSystemFields, systemFields } from '@/hooks/systemFields'

/**
 * Danh mục vai trò (nhãn, mô tả). Quyền thực tế được định nghĩa trong
 * src/access/roles.ts để review và kiểm thử được; người dùng tham chiếu vai trò qua mã.
 */
export const Roles: CollectionConfig = {
  slug: 'roles',
  labels: { singular: 'Vai trò', plural: 'Vai trò' },
  admin: { useAsTitle: 'label', defaultColumns: ['code', 'label', 'description'], group: 'Hệ thống' },
  access: {
    read: ({ req }) => roleOf(req) !== null,
    create: ({ req }) => roleOf(req) === 'super_admin',
    update: ({ req }) => roleOf(req) === 'super_admin',
    delete: () => false, // vai trò hệ thống không được xóa
  },
  hooks: { beforeChange: [setSystemFields] },
  fields: [
    {
      name: 'code',
      label: 'Mã vai trò',
      type: 'select',
      required: true,
      unique: true,
      options: ROLES.map((value) => ({ value, label: value })),
    },
    { name: 'label', label: 'Tên hiển thị', type: 'text', required: true },
    { name: 'description', label: 'Mô tả', type: 'textarea' },
    ...systemFields,
  ],
}

export const DEFAULT_ROLE_DOCS = ROLES.map((code) => ({ code, label: ROLE_LABELS[code] }))
