import type { Access, CollectionConfig } from 'payload'

import { allow, isSuperAdmin, nobody, roleOf } from '@/access'
import { can } from '@/access/roles'

/** File khách đính kèm (BOQ, bản vẽ). Riêng tư: chỉ người có quyền xem yêu cầu báo giá mới tải được. */
const readFiles: Access = ({ req }) => {
  const role = roleOf(req)
  if (!can(role, 'rfq', 'read')) return false
  if (role === 'technical') return { assignedTo: { equals: req.user?.id } }
  return true
}

export const RfqFiles: CollectionConfig = {
  slug: 'rfq-files',
  labels: { singular: 'File khách gửi', plural: 'File khách gửi' },
  admin: { group: 'Khách hàng', useAsTitle: 'filename', defaultColumns: ['filename', 'filesize', 'createdAt'] },
  access: {
    read: readFiles,
    create: nobody, // chỉ tạo từ form công khai qua máy chủ
    update: allow('rfq', 'update'),
    delete: isSuperAdmin,
  },
  upload: {
    // Kiểm tra định dạng theo nội dung (magic bytes) ở src/lib/leads/validate.ts
    staticDir: 'private-uploads/rfq-files',
    disableLocalStorage: false,
  },
  fields: [
    {
      name: 'assignedTo',
      label: 'Người phụ trách (theo yêu cầu)',
      type: 'relationship',
      relationTo: 'users',
      admin: { readOnly: true, description: 'Đồng bộ từ yêu cầu báo giá để giới hạn quyền tải.' },
    },
  ],
}
