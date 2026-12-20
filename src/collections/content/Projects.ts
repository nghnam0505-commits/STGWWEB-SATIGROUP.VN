import type { CollectionConfig } from 'payload'

import { setSystemFields, systemFields } from '@/hooks/systemFields'

import { seoGroup } from '../catalog/seoFields'
import { guardPublish, publishableAccess, slugField, statusField } from './shared'

export const Projects: CollectionConfig = {
  slug: 'projects',
  labels: { singular: 'Dự án', plural: 'Dự án' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'location', 'year', 'dataSource', 'status'],
    group: 'Nội dung',
    description: 'Tên khách hàng chỉ hiện khi tick "Được phép nêu tên khách hàng". Chỉ dùng ảnh công trình của SatiGroup.',
  },
  access: publishableAccess('projects'),
  hooks: { beforeChange: [guardPublish('projects'), setSystemFields] },
  fields: [
    { name: 'title', label: 'Tên dự án', type: 'text', required: true, localized: true },
    {
      type: 'row',
      fields: [
        { name: 'location', label: 'Địa điểm', type: 'text', localized: true },
        { name: 'year', label: 'Năm', type: 'number', min: 2000, max: 2100 },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'clientName', label: 'Khách hàng', type: 'text' },
        { name: 'clientPublic', label: 'Được phép nêu tên khách hàng', type: 'checkbox', defaultValue: false },
      ],
    },
    { name: 'summary', label: 'Tóm tắt', type: 'textarea', localized: true },
    { name: 'scope', label: 'Phạm vi công việc', type: 'array', fields: [{ name: 'text', label: 'Hạng mục', type: 'text', required: true, localized: true }] },
    { name: 'content', label: 'Nội dung chi tiết', type: 'richText', localized: true },
    {
      name: 'gallery',
      label: 'Ảnh công trình',
      type: 'array',
      admin: { description: 'Chỉ ảnh do SatiGroup chụp / sở hữu. Không dùng ảnh stock.' },
      fields: [
        { name: 'image', label: 'Ảnh', type: 'upload', relationTo: 'media', required: true },
        { name: 'ownedBySatigroup', label: 'Ảnh của SatiGroup', type: 'checkbox', defaultValue: false },
      ],
    },
    { name: 'solutions', label: 'Giải pháp áp dụng', type: 'relationship', relationTo: 'solutions', hasMany: true },
    { name: 'products', label: 'Thiết bị sử dụng', type: 'relationship', relationTo: 'products', hasMany: true },
    {
      name: 'dataSource',
      label: 'Nguồn thông tin',
      type: 'select',
      defaultValue: 'confirmed',
      options: [
        { value: 'confirmed', label: 'Đã xác nhận (có hồ sơ)' },
        { value: 'legacy_site', label: 'Kế thừa từ website cũ – cần bổ sung hồ sơ' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'isFeatured', label: 'Hiện trên trang chủ', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    { name: 'sortOrder', label: 'Thứ tự', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
    slugField(),
    statusField,
    seoGroup,
    ...systemFields,
  ],
}
