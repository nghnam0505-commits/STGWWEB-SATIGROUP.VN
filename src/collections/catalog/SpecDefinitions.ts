import type { CollectionConfig } from 'payload'

import { allow, anyone } from '@/access'
import { SPEC_DATA_TYPES } from '@/lib/catalog/constants'
import { setSystemFields, systemFields } from '@/hooks/systemFields'

export const SpecDefinitions: CollectionConfig = {
  slug: 'spec-definitions',
  labels: { singular: 'Định nghĩa thông số', plural: 'Định nghĩa thông số' },
  admin: { useAsTitle: 'label', defaultColumns: ['key', 'label', 'dataType', 'unit', 'filterable'], group: 'Catalog' },
  access: {
    read: anyone,
    create: allow('spec-definitions', 'create'),
    update: allow('spec-definitions', 'update'),
    delete: allow('spec-definitions', 'delete'),
  },
  hooks: { beforeChange: [setSystemFields] },
  fields: [
    {
      name: 'key',
      label: 'Mã thông số',
      type: 'text',
      required: true,
      unique: true,
      validate: (v: unknown) => (typeof v === 'string' && /^[a-z0-9_]+$/.test(v)) || 'Chỉ dùng a-z, 0-9 và _',
    },
    { name: 'label', label: 'Tên hiển thị', type: 'text', required: true, localized: true },
    { name: 'dataType', label: 'Kiểu dữ liệu', type: 'select', required: true, defaultValue: 'text', options: [...SPEC_DATA_TYPES] },
    { name: 'unit', label: 'Đơn vị', type: 'text' },
    {
      name: 'options',
      label: 'Giá trị cho phép (kiểu Chọn 1 / Chọn nhiều)',
      type: 'array',
      fields: [{ name: 'value', label: 'Giá trị', type: 'text', required: true }],
    },
    { name: 'groupLabel', label: 'Nhóm hiển thị', type: 'text', localized: true },
    { name: 'filterable', label: 'Dùng làm bộ lọc', type: 'checkbox', defaultValue: false },
    { name: 'comparable', label: 'Hiển thị khi so sánh', type: 'checkbox', defaultValue: true },
    { name: 'showInCard', label: 'Hiện trên thẻ sản phẩm', type: 'checkbox', defaultValue: false },
    { name: 'sortOrder', label: 'Thứ tự', type: 'number', defaultValue: 0 },
    ...systemFields,
  ],
}
