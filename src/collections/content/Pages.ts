import type { CollectionConfig } from 'payload'

import { setSystemFields, systemFields } from '@/hooks/systemFields'

import { seoGroup } from '../catalog/seoFields'
import { guardPublish, publishableAccess, slugField, statusField } from './shared'

/**
 * Trang nội dung tự do. Đường dẫn = /{slug}.
 * Các trang hệ thống dùng slug cố định: gioi-thieu, nang-luc, chinh-sach-bao-mat, dieu-khoan-su-dung.
 */
export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Trang', plural: 'Trang nội dung' },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'slug', 'status', 'updatedAt'], group: 'Nội dung' },
  access: publishableAccess('content'),
  hooks: { beforeChange: [guardPublish('content'), setSystemFields] },
  fields: [
    { name: 'title', label: 'Tiêu đề', type: 'text', required: true, localized: true },
    { name: 'intro', label: 'Đoạn mở đầu', type: 'textarea', localized: true },
    { name: 'content', label: 'Nội dung', type: 'richText', required: true, localized: true },
    { name: 'cover', label: 'Ảnh đại diện (tùy chọn)', type: 'upload', relationTo: 'media', admin: { description: 'Hiện cạnh nội dung và làm ảnh chia sẻ mạng xã hội.' } },
    {
      name: 'gallery',
      label: 'Bộ ảnh minh họa (tùy chọn)',
      type: 'array',
      admin: { description: 'Hiện dạng lưới ảnh bên dưới nội dung, ví dụ các lĩnh vực hoạt động.' },
      fields: [
        { name: 'image', label: 'Ảnh', type: 'upload', relationTo: 'media', required: true },
        { name: 'caption', label: 'Chú thích', type: 'text', localized: true },
      ],
    },
    slugField(),
    statusField,
    seoGroup,
    ...systemFields,
  ],
}
