import type { Access, CollectionConfig, Where } from 'payload'

import { allow, roleOf } from '@/access'
import { can } from '@/access/roles'
import { VERIFICATION_STATUSES } from '@/lib/catalog/constants'
import { normalizeModel } from '@/lib/catalog/normalize'
import { setSystemFields, systemFields } from '@/hooks/systemFields'

const readVariants: Access = ({ req }) => {
  if (can(roleOf(req), 'products', 'read')) return true
  const where: Where = {
    and: [
      { 'product.publishStatus': { equals: 'published' } },
      { 'product.verificationStatus': { equals: 'verified' } },
    ],
  }
  return where
}

export const ProductVariants: CollectionConfig = {
  slug: 'product-variants',
  labels: { singular: 'Biến thể', plural: 'Biến thể sản phẩm' },
  admin: {
    useAsTitle: 'internalSku',
    defaultColumns: ['internalSku', 'product', 'variantName', 'manufacturerPartNumber', 'verificationStatus'],
    group: 'Catalog',
  },
  access: {
    read: readVariants,
    create: allow('products', 'create'),
    update: allow('products', 'update'),
    delete: allow('products', 'delete'),
  },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (data && 'manufacturerPartNumber' in data) {
          data.mpnNormalized = data.manufacturerPartNumber ? normalizeModel(data.manufacturerPartNumber) : null
        }
        return data
      },
    ],
    beforeChange: [setSystemFields],
    // Xóa biến thể → xóa luôn giá và tham chiếu tồn kho của nó (tránh lỗi khóa ngoại)
    beforeDelete: [
      async ({ id, req }) => {
        for (const collection of ['product-prices', 'inventory-references'] as const) {
          await req.payload.delete({ collection, where: { variant: { equals: id } }, overrideAccess: true, req })
        }
      },
    ],
  },
  fields: [
    { name: 'product', label: 'Sản phẩm', type: 'relationship', relationTo: 'products', required: true, index: true },
    { name: 'variantName', label: 'Tên biến thể / cấu hình', type: 'text', localized: true },
    {
      name: 'manufacturerPartNumber',
      label: 'Mã đặt hàng của hãng (P/N)',
      type: 'text',
      admin: { description: 'Để trống cho đến khi xác minh. Không tự tạo P/N.' },
    },
    { name: 'mpnNormalized', type: 'text', unique: true, index: true, admin: { hidden: true } },
    { name: 'internalSku', label: 'SKU nội bộ', type: 'text', required: true, unique: true },
    { name: 'isDefault', label: 'Biến thể mặc định', type: 'checkbox', defaultValue: false },
    {
      name: 'verificationStatus',
      label: 'Trạng thái xác minh',
      type: 'select',
      defaultValue: 'pending_verification',
      options: [...VERIFICATION_STATUSES],
    },
    {
      name: 'lifecycle',
      label: 'Vòng đời',
      type: 'select',
      defaultValue: 'active',
      options: [
        { value: 'active', label: 'Đang bán' },
        { value: 'eol', label: 'Sắp ngừng (EOL)' },
        { value: 'discontinued', label: 'Ngừng sản xuất' },
      ],
    },
    { name: 'sortOrder', label: 'Thứ tự', type: 'number', defaultValue: 0 },
    ...systemFields,
  ],
}
