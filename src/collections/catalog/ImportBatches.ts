import type { CollectionConfig } from 'payload'

import { allow, nobody } from '@/access'

import { importBatchEndpoints } from './importEndpoints'

/** Lịch sử import Excel: kết quả từng dòng + ảnh chụp dữ liệu trước khi ghi để rollback */
export const ImportBatches: CollectionConfig = {
  slug: 'import-batches',
  labels: { singular: 'Lô import', plural: 'Lịch sử import' },
  admin: { useAsTitle: 'fileName', defaultColumns: ['createdAt', 'fileName', 'status', 'summary', 'createdBy'], group: 'Hệ thống' },
  access: {
    read: allow('products', 'create'),
    create: nobody, // chỉ tạo qua API import
    update: nobody,
    delete: nobody,
  },
  endpoints: importBatchEndpoints,
  fields: [
    { name: 'fileName', label: 'Tên file', type: 'text' },
    {
      name: 'status',
      label: 'Trạng thái',
      type: 'select',
      defaultValue: 'committed',
      options: [
        { value: 'committed', label: 'Đã ghi' },
        { value: 'rolled_back', label: 'Đã rollback' },
      ],
    },
    { name: 'summary', label: 'Tóm tắt', type: 'text' },
    { name: 'rows', label: 'Kết quả từng dòng', type: 'json' },
    { name: 'snapshot', label: 'Dữ liệu trước khi ghi', type: 'json', admin: { hidden: true } },
    { name: 'createdBy', label: 'Người import', type: 'relationship', relationTo: 'users' },
    { name: 'rolledBackAt', label: 'Rollback lúc', type: 'date' },
  ],
}
