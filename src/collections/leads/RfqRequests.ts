import type { Access, CollectionAfterChangeHook, CollectionBeforeChangeHook, CollectionConfig } from 'payload'

import { allow, isSuperAdmin, nobody, roleOf } from '@/access'
import { can } from '@/access/roles'
import { notifyNewLead } from '@/lib/leads/notify'
import { LEAD_TYPES } from '@/lib/leads/validate'

export const RFQ_STATUSES = [
  { value: 'new', label: 'Mới' },
  { value: 'processing', label: 'Đang xử lý' },
  { value: 'quoted', label: 'Đã báo giá' },
  { value: 'won', label: 'Thành công' },
  { value: 'lost', label: 'Không thành công' },
  { value: 'spam', label: 'Spam' },
] as const

/** Kỹ thuật chỉ thấy yêu cầu được phân công; vai trò khác theo ma trận quyền */
const readRfq: Access = ({ req }) => {
  const role = roleOf(req)
  if (!can(role, 'rfq', 'read')) return false
  if (role === 'technical') return { assignedTo: { equals: req.user?.id } }
  return true
}

/** Mã tra cứu dễ đọc: RFQ-YYMMDD-XXXX */
export function makeRfqCode(now = new Date()): string {
  const d = now.toISOString().slice(2, 10).replace(/-/g, '')
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let s = ''
  for (let i = 0; i < 4; i++) s += alphabet[Math.floor(Math.random() * alphabet.length)]
  return `RFQ-${d}-${s}`
}

const beforeChange: CollectionBeforeChangeHook = ({ data, operation, originalDoc }) => {
  if (operation === 'create' && !data.code) data.code = makeRfqCode()
  if (data.status && data.status !== originalDoc?.status && data.status !== 'new' && !originalDoc?.firstHandledAt && !data.firstHandledAt) {
    data.firstHandledAt = new Date().toISOString()
  }
  return data
}

const afterChange: CollectionAfterChangeHook = async ({ doc, previousDoc, operation, req }) => {
  // Đồng bộ người phụ trách sang file đính kèm để giới hạn quyền tải
  const assigned = typeof doc.assignedTo === 'object' ? doc.assignedTo?.id : doc.assignedTo
  const prevAssigned = typeof previousDoc?.assignedTo === 'object' ? previousDoc?.assignedTo?.id : previousDoc?.assignedTo
  const fileIds = (doc.files ?? []).map((f: string | { id: string }) => (typeof f === 'object' ? f.id : f))
  if (fileIds.length && (operation === 'create' || assigned !== prevAssigned)) {
    await req.payload.update({
      collection: 'rfq-files',
      where: { id: { in: fileIds } },
      data: { assignedTo: assigned ?? null },
      overrideAccess: true,
      req,
    })
  }
  if (operation === 'create' && !req.context?.skipNotify) {
    await notifyNewLead(req, doc).catch((err) => req.payload.logger.error({ err }, 'Gửi email thông báo yêu cầu thất bại'))
  }
  return doc
}

export const RfqRequests: CollectionConfig = {
  slug: 'rfq-requests',
  labels: { singular: 'Yêu cầu báo giá', plural: 'Yêu cầu báo giá & liên hệ' },
  admin: {
    group: 'Khách hàng',
    useAsTitle: 'code',
    defaultColumns: ['code', 'type', 'name', 'company', 'phone', 'status', 'assignedTo', 'createdAt'],
    listSearchableFields: ['code', 'name', 'company', 'phone', 'email'],
  },
  defaultSort: '-createdAt',
  access: {
    read: readRfq,
    create: nobody, // chỉ tạo từ form công khai qua máy chủ (overrideAccess)
    update: allow('rfq', 'update'),
    delete: isSuperAdmin,
  },
  hooks: { beforeChange: [beforeChange], afterChange: [afterChange] },
  timestamps: true,
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'code', label: 'Mã yêu cầu', type: 'text', unique: true, index: true, admin: { readOnly: true } },
        { name: 'type', label: 'Loại', type: 'select', required: true, defaultValue: 'quote', options: [...LEAD_TYPES], admin: { readOnly: true } },
      ],
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Khách hàng',
          fields: [
            { type: 'row', fields: [
              { name: 'name', label: 'Họ tên', type: 'text', required: true },
              { name: 'company', label: 'Công ty', type: 'text' },
            ] },
            { type: 'row', fields: [
              { name: 'phone', label: 'Điện thoại', type: 'text', required: true, index: true },
              { name: 'email', label: 'Email', type: 'email', required: true, index: true },
            ] },
            { type: 'row', fields: [
              { name: 'taxCode', label: 'Mã số thuế', type: 'text' },
              { name: 'province', label: 'Tỉnh/Thành phố', type: 'text' },
            ] },
            { name: 'consentAt', label: 'Đồng ý xử lý dữ liệu lúc', type: 'date', admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } } },
          ],
        },
        {
          label: 'Nội dung yêu cầu',
          fields: [
            { name: 'message', label: 'Nội dung', type: 'textarea' },
            { name: 'solution', label: 'Giải pháp quan tâm', type: 'relationship', relationTo: 'solutions' },
            {
              name: 'items',
              label: 'Danh sách sản phẩm',
              type: 'array',
              labels: { singular: 'Sản phẩm', plural: 'Sản phẩm' },
              fields: [
                { type: 'row', fields: [
                  { name: 'product', label: 'Sản phẩm', type: 'relationship', relationTo: 'products' },
                  { name: 'model', label: 'Model khách nhập', type: 'text', required: true },
                  { name: 'quantity', label: 'Số lượng', type: 'number', min: 1, defaultValue: 1 },
                  { name: 'note', label: 'Ghi chú', type: 'text' },
                ] },
              ],
            },
            { name: 'files', label: 'File đính kèm', type: 'relationship', relationTo: 'rfq-files', hasMany: true, admin: { readOnly: true } },
            { name: 'sourceUrl', label: 'Gửi từ trang', type: 'text', admin: { readOnly: true } },
          ],
        },
        {
          label: 'Xử lý nội bộ',
          fields: [
            { name: 'internalNotes', label: 'Ghi chú nội bộ', type: 'textarea' },
            { name: 'quotedAmount', label: 'Giá trị báo giá (VND)', type: 'number', min: 0, access: { read: ({ req }) => can(roleOf(req), 'rfq', 'update') } },
          ],
        },
      ],
    },
    { name: 'status', label: 'Trạng thái', type: 'select', required: true, defaultValue: 'new', index: true, options: [...RFQ_STATUSES], admin: { position: 'sidebar' } },
    {
      name: 'assignedTo',
      label: 'Người phụ trách',
      type: 'relationship',
      relationTo: 'users',
      index: true,
      admin: { position: 'sidebar' },
    },
    { name: 'firstHandledAt', label: 'Bắt đầu xử lý lúc', type: 'date', admin: { position: 'sidebar', readOnly: true, date: { pickerAppearance: 'dayAndTime' } } },
    { name: 'notifiedAt', label: 'Đã gửi email thông báo lúc', type: 'date', admin: { position: 'sidebar', readOnly: true, date: { pickerAppearance: 'dayAndTime' } } },
    { name: 'ipHash', label: 'IP (đã băm)', type: 'text', index: true, admin: { position: 'sidebar', readOnly: true } },
    { name: 'userAgent', label: 'Trình duyệt', type: 'text', admin: { position: 'sidebar', readOnly: true } },
  ],
}
