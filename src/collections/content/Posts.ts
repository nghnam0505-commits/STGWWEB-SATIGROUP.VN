import type { CollectionConfig } from 'payload'

import { setSystemFields, systemFields } from '@/hooks/systemFields'

import { seoGroup } from '../catalog/seoFields'
import { guardPublish, publishableAccess, publishedAtField, slugField, statusField } from './shared'

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Tin tức', plural: 'Tin tức' },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'category', 'publishedAt', 'status'], group: 'Nội dung' },
  access: publishableAccess('content'),
  hooks: { beforeChange: [guardPublish('content'), setSystemFields] },
  defaultSort: '-publishedAt',
  fields: [
    { name: 'title', label: 'Tiêu đề', type: 'text', required: true, localized: true },
    {
      name: 'category',
      label: 'Chuyên mục',
      type: 'select',
      defaultValue: 'technical',
      options: [
        { value: 'technical', label: 'Kiến thức kỹ thuật' },
        { value: 'company', label: 'Tin công ty' },
        { value: 'product', label: 'Sản phẩm mới' },
        { value: 'project', label: 'Dự án' },
      ],
    },
    { name: 'excerpt', label: 'Mô tả ngắn', type: 'textarea', localized: true },
    { name: 'cover', label: 'Ảnh đại diện', type: 'upload', relationTo: 'media' },
    { name: 'content', label: 'Nội dung', type: 'richText', required: true, localized: true },
    { name: 'relatedProducts', label: 'Sản phẩm liên quan', type: 'relationship', relationTo: 'products', hasMany: true },
    slugField(),
    statusField,
    publishedAtField,
    seoGroup,
    ...systemFields,
  ],
}
