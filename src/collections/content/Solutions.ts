import type { CollectionConfig } from 'payload'

import { setSystemFields, systemFields } from '@/hooks/systemFields'

import { seoGroup } from '../catalog/seoFields'
import { guardPublish, publishableAccess, slugField, statusField } from './shared'

export const Solutions: CollectionConfig = {
  slug: 'solutions',
  labels: { singular: 'Giải pháp', plural: 'Giải pháp' },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'isFeatured', 'sortOrder', 'status'], group: 'Nội dung' },
  access: publishableAccess('solutions'),
  hooks: { beforeChange: [guardPublish('solutions'), setSystemFields] },
  fields: [
    { name: 'title', label: 'Tên giải pháp', type: 'text', required: true, localized: true },
    { name: 'summary', label: 'Mô tả ngắn', type: 'textarea', required: true, localized: true },
    { name: 'image', label: 'Ảnh minh họa', type: 'upload', relationTo: 'media' },
    { name: 'content', label: 'Nội dung chi tiết', type: 'richText', localized: true },
    {
      name: 'benefits',
      label: 'Lợi ích / điểm chính',
      type: 'array',
      fields: [{ name: 'text', label: 'Nội dung', type: 'text', required: true, localized: true }],
    },
    {
      name: 'relatedCategories',
      label: 'Danh mục sản phẩm liên quan',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
    },
    {
      name: 'featuredProducts',
      label: 'Thiết bị đề xuất',
      type: 'relationship',
      relationTo: 'products',
      hasMany: true,
      admin: { description: 'Chỉ sản phẩm đã xác minh + công khai mới hiện trên website.' },
    },
    { name: 'isFeatured', label: 'Hiện trên trang chủ', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    { name: 'sortOrder', label: 'Thứ tự', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
    slugField(),
    statusField,
    seoGroup,
    ...systemFields,
  ],
}
