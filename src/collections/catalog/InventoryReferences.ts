import type { CollectionConfig } from 'payload'

import { crudAccess } from '@/access'
import { setSystemFields, systemFields } from '@/hooks/systemFields'

/** Liên kết tồn kho với hệ thống kho/bán hàng bên ngoài. Không bao giờ công khai. */
export const InventoryReferences: CollectionConfig = {
  slug: 'inventory-references',
  labels: { singular: 'Tồn kho', plural: 'Tồn kho (nội bộ)' },
  admin: { defaultColumns: ['variant', 'stockStatus', 'quantity', 'externalSystem', 'syncedAt'], group: 'Catalog' },
  access: crudAccess('inventory'),
  hooks: { beforeChange: [setSystemFields] },
  fields: [
    { name: 'variant', label: 'Biến thể', type: 'relationship', relationTo: 'product-variants', required: true, index: true },
    { name: 'externalSystem', label: 'Hệ thống nguồn', type: 'text', defaultValue: 'manual' },
    { name: 'externalId', label: 'Mã bên hệ thống nguồn', type: 'text' },
    {
      name: 'stockStatus',
      label: 'Tình trạng',
      type: 'select',
      defaultValue: 'unknown',
      options: [
        { value: 'in_stock', label: 'Có hàng (đã xác nhận)' },
        { value: 'on_order', label: 'Đặt hàng' },
        { value: 'owner_declared_stock', label: 'Chủ dự án khai báo có hàng (chưa xác nhận)' },
        { value: 'unknown', label: 'Chưa rõ' },
      ],
    },
    { name: 'quantity', label: 'Số lượng', type: 'number' },
    { name: 'syncedAt', label: 'Đồng bộ lúc', type: 'date' },
    ...systemFields,
  ],
}
