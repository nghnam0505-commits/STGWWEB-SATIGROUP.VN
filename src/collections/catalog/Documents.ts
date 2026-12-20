import type { Access, CollectionConfig, Where } from 'payload'

import { allow, roleOf } from '@/access'
import { can } from '@/access/roles'
import { DOCUMENT_TYPES } from '@/lib/catalog/constants'
import { setSystemFields, systemFields } from '@/hooks/systemFields'

/** Khách chỉ xem/tải tài liệu đã xác minh và cho phép công khai */
const readDocuments: Access = ({ req }) => {
  if (can(roleOf(req), 'documents', 'read')) return true
  const where: Where = { and: [{ isPublic: { equals: true } }, { verified: { equals: true } }] }
  return where
}

export const Documents: CollectionConfig = {
  slug: 'documents',
  labels: { singular: 'Tài liệu', plural: 'Tài liệu kỹ thuật' },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'docType', 'brand', 'verified', 'isPublic'], group: 'Catalog' },
  access: {
    read: readDocuments,
    create: allow('documents', 'create'),
    update: allow('documents', 'update'),
    delete: allow('documents', 'delete'),
  },
  hooks: { beforeChange: [setSystemFields] },
  upload: {
    mimeTypes: ['application/pdf'],
  },
  fields: [
    { name: 'title', label: 'Tên tài liệu', type: 'text', required: true, localized: true },
    { name: 'docType', label: 'Loại', type: 'select', required: true, defaultValue: 'datasheet', options: [...DOCUMENT_TYPES] },
    { name: 'brand', label: 'Thương hiệu', type: 'relationship', relationTo: 'brands' },
    {
      name: 'language',
      label: 'Ngôn ngữ',
      type: 'select',
      defaultValue: 'en',
      options: [
        { value: 'vi', label: 'Tiếng Việt' },
        { value: 'en', label: 'Tiếng Anh' },
        { value: 'other', label: 'Khác' },
      ],
    },
    { name: 'sourceUrl', label: 'Nguồn chính thức (URL hãng)', type: 'text' },
    { name: 'verified', label: 'Đã xác minh là tài liệu chính thức', type: 'checkbox', defaultValue: false },
    { name: 'isPublic', label: 'Cho phép tải công khai', type: 'checkbox', defaultValue: false },
    ...systemFields,
  ],
}
