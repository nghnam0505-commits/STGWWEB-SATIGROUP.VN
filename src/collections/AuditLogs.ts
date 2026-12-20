import type { CollectionConfig } from 'payload'

import { isSuperAdmin, nobody } from '@/access'

/** Nhật ký thao tác quản trị – chỉ được tạo bởi hệ thống, không ai sửa/xóa qua API/UI */
export const AuditLogs: CollectionConfig = {
  slug: 'audit-logs',
  labels: { singular: 'Nhật ký', plural: 'Nhật ký hoạt động' },
  admin: {
    useAsTitle: 'summary',
    defaultColumns: ['createdAt', 'userEmail', 'action', 'targetCollection', 'documentId', 'summary'],
    group: 'Hệ thống',
    disableCopyToLocale: true,
  },
  access: {
    read: isSuperAdmin,
    create: nobody, // chỉ ghi qua hook với overrideAccess
    update: nobody,
    delete: nobody,
  },
  timestamps: true,
  fields: [
    {
      name: 'action',
      label: 'Hành động',
      type: 'select',
      required: true,
      index: true,
      options: [
        { value: 'create', label: 'Tạo' },
        { value: 'update', label: 'Sửa' },
        { value: 'delete', label: 'Xóa' },
        { value: 'login', label: 'Đăng nhập' },
        { value: 'logout', label: 'Đăng xuất' },
      ],
    },
    { name: 'targetCollection', label: 'Collection', type: 'text', required: true, index: true },
    { name: 'documentId', label: 'ID bản ghi', type: 'text', index: true },
    { name: 'summary', label: 'Tóm tắt', type: 'text' },
    { name: 'user', label: 'Người thực hiện', type: 'relationship', relationTo: 'users', index: true },
    { name: 'userEmail', label: 'Email', type: 'text' },
    { name: 'diff', label: 'Thay đổi', type: 'json' },
    { name: 'ip', label: 'IP', type: 'text' },
    { name: 'userAgent', label: 'Trình duyệt', type: 'text' },
  ],
}
