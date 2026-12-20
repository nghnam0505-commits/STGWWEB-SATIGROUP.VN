import type { Access, CollectionConfig } from 'payload'

import { allow, roleOf } from '@/access'
import { can } from '@/access/roles'
import { normalizeRedirectFrom } from '@/lib/seo/redirects'

/** Khách (và proxy) chỉ đọc được redirect đang bật */
const readRedirects: Access = ({ req }) => (can(roleOf(req), 'seo', 'read') ? true : { active: { equals: true } })

export const Redirects: CollectionConfig = {
  slug: 'redirects',
  labels: { singular: 'Chuyển hướng', plural: 'Chuyển hướng (301)' },
  admin: {
    group: 'SEO',
    useAsTitle: 'from',
    defaultColumns: ['from', 'to', 'permanent', 'active', 'updatedAt'],
    description: 'Chuyển URL cũ sang URL mới. Hệ thống áp dụng trong tối đa 1 phút sau khi lưu.',
  },
  access: {
    read: readRedirects,
    create: allow('seo', 'create'),
    update: allow('seo', 'update'),
    delete: allow('seo', 'delete'),
  },
  fields: [
    {
      name: 'from',
      label: 'Từ đường dẫn',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { description: 'Ví dụ: /san-pham-cu hoặc /?lang=en (không gồm tên miền).' },
      hooks: { beforeValidate: [({ value }) => (typeof value === 'string' ? normalizeRedirectFrom(value) : value)] },
      validate: (v: unknown) => (typeof v === 'string' && v.startsWith('/') && !v.startsWith('//') ? true : 'Đường dẫn phải bắt đầu bằng "/".'),
    },
    {
      name: 'to',
      label: 'Đến',
      type: 'text',
      required: true,
      admin: { description: 'Đường dẫn trong website (/san-pham/abc) hoặc URL đầy đủ https://…' },
      validate: (v: unknown) =>
        typeof v === 'string' && ((v.startsWith('/') && !v.startsWith('//')) || /^https:\/\/[^\s]+$/.test(v)) ? true : 'Nhập đường dẫn bắt đầu bằng "/" hoặc URL https://',
    },
    { name: 'permanent', label: 'Vĩnh viễn (301)', type: 'checkbox', defaultValue: true, admin: { description: 'Bỏ chọn để dùng chuyển hướng tạm thời (302).' } },
    { name: 'active', label: 'Đang bật', type: 'checkbox', defaultValue: true, index: true },
    { name: 'note', label: 'Ghi chú', type: 'text' },
  ],
}
