import { APIError, type Access, type CollectionConfig, type Where } from 'payload'

import { roleOf } from '@/access'
import { can } from '@/access/roles'
import { PRICE_TYPES } from '@/lib/catalog/constants'
import { setSystemFields, systemFields } from '@/hooks/systemFields'

/**
 * Giá theo biến thể. Quy tắc:
 * - Khách chỉ đọc được giá "public" của sản phẩm đang công khai.
 * - Giá vốn chỉ Super Admin.
 * - Không có giá ≤ 0 (không bao giờ hiển thị 0 đ).
 */
const readPrices: Access = ({ req }) => {
  const role = roleOf(req)
  if (can(role, 'cost-prices', 'read')) return true
  if (can(role, 'prices', 'read')) return { priceType: { not_equals: 'cost' } }
  const where: Where = {
    and: [
      { priceType: { equals: 'public' } },
      { 'variant.product.publishStatus': { equals: 'published' } },
      { 'variant.product.verificationStatus': { equals: 'verified' } },
    ],
  }
  return where
}

const canWrite =
  (action: 'create' | 'update' | 'delete'): Access =>
  ({ req }) =>
    can(roleOf(req), 'prices', action) || can(roleOf(req), 'cost-prices', action)

export const ProductPrices: CollectionConfig = {
  slug: 'product-prices',
  labels: { singular: 'Giá', plural: 'Bảng giá' },
  admin: { useAsTitle: 'priceType', defaultColumns: ['variant', 'priceType', 'amount', 'vatIncluded', 'validFrom', 'validTo'], group: 'Catalog' },
  access: { read: readPrices, create: canWrite('create'), update: canWrite('update'), delete: canWrite('delete') },
  hooks: {
    beforeChange: [
      ({ data, req, originalDoc }) => {
        const type = data.priceType ?? originalDoc?.priceType
        const role = roleOf(req)
        if (req.user && type === 'cost' && !can(role, 'cost-prices', 'update')) {
          throw new APIError('Chỉ Super Admin được nhập giá vốn.', 403, undefined, true)
        }
        if (req.user && type === 'public' && !can(role, 'prices', 'update')) {
          throw new APIError('Bạn không có quyền nhập giá.', 403, undefined, true)
        }
        return data
      },
      setSystemFields,
    ],
  },
  fields: [
    { name: 'variant', label: 'Biến thể', type: 'relationship', relationTo: 'product-variants', required: true, index: true },
    { name: 'priceType', label: 'Loại giá', type: 'select', required: true, defaultValue: 'public', options: [...PRICE_TYPES], index: true },
    {
      name: 'amount',
      label: 'Giá (VND)',
      type: 'number',
      required: true,
      min: 1,
      validate: (v: unknown) => (typeof v === 'number' && v > 0) || 'Giá phải lớn hơn 0. Không nhập 0 đ.',
    },
    { name: 'currency', label: 'Tiền tệ', type: 'select', defaultValue: 'VND', options: ['VND', 'USD'] },
    { name: 'vatIncluded', label: 'Đã gồm VAT', type: 'checkbox', defaultValue: true },
    { name: 'validFrom', label: 'Hiệu lực từ', type: 'date' },
    { name: 'validTo', label: 'Hiệu lực đến', type: 'date' },
    { name: 'note', label: 'Ghi chú', type: 'text' },
    ...systemFields,
  ],
}
