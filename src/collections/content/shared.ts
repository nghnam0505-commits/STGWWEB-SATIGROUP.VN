import { APIError, type Access, type CollectionBeforeChangeHook, type Field, type Where } from 'payload'

import { allow, roleOf } from '@/access'
import { can, type Resource } from '@/access/roles'
import { slugify } from '@/lib/catalog/normalize'

export const PUBLISHED: Where = { status: { equals: 'published' } }

/** Nhân viên có quyền đọc thấy tất cả; khách chỉ thấy bản đã xuất bản */
export const publishableAccess = (resource: Resource) => {
  const read: Access = ({ req }) => (can(roleOf(req), resource, 'read') ? true : PUBLISHED)
  return { read, create: allow(resource, 'create'), update: allow(resource, 'update'), delete: allow(resource, 'delete') }
}

export const statusField: Field = {
  name: 'status',
  label: 'Trạng thái',
  type: 'select',
  required: true,
  defaultValue: 'draft',
  index: true,
  options: [
    { value: 'draft', label: 'Nháp' },
    { value: 'published', label: 'Đã xuất bản' },
  ],
  admin: { position: 'sidebar' },
}

export const slugField = (from = 'title'): Field => ({
  name: 'slug',
  label: 'Slug (đường dẫn)',
  type: 'text',
  required: true,
  unique: true,
  index: true,
  admin: { position: 'sidebar', description: `Để trống sẽ tự tạo từ ${from === 'title' ? 'tiêu đề' : from}.` },
  hooks: {
    beforeValidate: [({ value, data }) => (value ? slugify(String(value)) : slugify(String(data?.[from] ?? '')))],
  },
})

/** Chỉ vai trò có quyền "publish" mới chuyển sang Đã xuất bản */
export const guardPublish =
  (resource: Resource): CollectionBeforeChangeHook =>
  ({ data, originalDoc, req }) => {
    if (req.user && data.status === 'published' && originalDoc?.status !== 'published' && !can(roleOf(req), resource, 'publish')) {
      throw new APIError('Bạn không có quyền xuất bản nội dung này.', 403, undefined, true)
    }
    if (data.status === 'published' && !data.publishedAt && !originalDoc?.publishedAt) data.publishedAt = new Date().toISOString()
    return data
  }

export const publishedAtField: Field = {
  name: 'publishedAt',
  label: 'Ngày xuất bản',
  type: 'date',
  index: true,
  admin: { position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } },
}
