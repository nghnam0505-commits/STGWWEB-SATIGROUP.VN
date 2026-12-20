import type { CollectionConfig } from 'payload'

import { allow, anyone } from '@/access'
import { slugify } from '@/lib/catalog/normalize'
import { setSystemFields, systemFields } from '@/hooks/systemFields'

import { seoGroup } from './seoFields'

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Danh mục', plural: 'Danh mục sản phẩm' },
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'code', 'parent', 'sortOrder'], group: 'Catalog' },
  access: {
    read: anyone,
    create: allow('taxonomy', 'create'),
    update: allow('taxonomy', 'update'),
    delete: allow('taxonomy', 'delete'),
  },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (data && !data.slug && data.name) data.slug = slugify(typeof data.name === 'string' ? data.name : '')
        return data
      },
    ],
    beforeChange: [setSystemFields],
  },
  fields: [
    { name: 'name', label: 'Tên danh mục', type: 'text', required: true, localized: true },
    { name: 'slug', label: 'Slug', type: 'text', required: true, unique: true, index: true, admin: { position: 'sidebar' } },
    {
      name: 'code',
      label: 'Mã nhóm (dùng sinh mã SP)',
      type: 'text',
      unique: true,
      admin: { position: 'sidebar', description: 'Ví dụ NET → SATI-NET-0001. Chỉ cần ở danh mục cấp 1.' },
    },
    { name: 'sortOrder', label: 'Thứ tự', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
    { name: 'description', label: 'Mô tả', type: 'textarea', localized: true },
    { name: 'image', label: 'Ảnh đại diện', type: 'upload', relationTo: 'media' },
    {
      name: 'specDefinitions',
      label: 'Bộ thông số kỹ thuật của danh mục',
      type: 'array',
      admin: { description: 'Quyết định ô nhập thông số trong form sản phẩm và bộ lọc trên website.' },
      fields: [
        { name: 'definition', label: 'Thông số', type: 'relationship', relationTo: 'spec-definitions', required: true },
        { name: 'requiredForVerified', label: 'Bắt buộc khi xác minh', type: 'checkbox', defaultValue: false },
      ],
    },
    seoGroup,
    ...systemFields,
  ],
}
