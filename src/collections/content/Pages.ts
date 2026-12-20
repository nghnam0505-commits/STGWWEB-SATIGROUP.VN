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
    slugField(),
    statusField,
    seoGroup,
    ...systemFields,
  ],
}
