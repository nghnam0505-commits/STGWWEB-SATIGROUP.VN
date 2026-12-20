import type { CollectionConfig } from 'payload'

import { allow, anyone } from '@/access'
import { slugify } from '@/lib/catalog/normalize'
import { setSystemFields, systemFields } from '@/hooks/systemFields'

import { seoGroup } from './seoFields'

export const Brands: CollectionConfig = {
  slug: 'brands',
  labels: { singular: 'Thương hiệu', plural: 'Thương hiệu' },
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'partnerStatus', 'website', 'updatedAt'], group: 'Catalog' },
  access: {
    read: anyone,
    create: allow('taxonomy', 'create'),
    update: allow('taxonomy', 'update'),
    delete: allow('taxonomy', 'delete'),
  },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (data && !data.slug && data.name) data.slug = slugify(data.name)
        return data
      },
    ],
    beforeChange: [setSystemFields],
  },
  fields: [
    { name: 'name', label: 'Tên thương hiệu', type: 'text', required: true, unique: true },
    { name: 'slug', label: 'Slug', type: 'text', required: true, unique: true, index: true, admin: { position: 'sidebar' } },
    { name: 'logo', label: 'Logo', type: 'upload', relationTo: 'media' },
    { name: 'description', label: 'Mô tả', type: 'textarea', localized: true },
    { name: 'website', label: 'Website chính thức', type: 'text' },
    {
      name: 'partnerStatus',
      label: 'Quan hệ với hãng',
      type: 'select',
      defaultValue: 'none',
      options: [
        { value: 'none', label: 'Không hiển thị' },
        { value: 'reseller', label: 'Nhà cung cấp / phân phối lại' },
        { value: 'authorized', label: 'Đối tác ủy quyền' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'partnerCertificate',
      label: 'Giấy chứng nhận đối tác',
      type: 'upload',
      relationTo: 'documents',
      admin: { position: 'sidebar', description: 'Bắt buộc khi chọn "Đối tác ủy quyền".' },
      validate: (value: unknown, { siblingData }: { siblingData: Record<string, unknown> }) =>
        siblingData?.partnerStatus === 'authorized' && !value
          ? 'Cần tải giấy chứng nhận trước khi ghi "Đối tác ủy quyền".'
          : true,
    },
    { name: 'showOnHome', label: 'Hiện ở "Thương hiệu chúng tôi cung cấp" (trang chủ)', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    { name: 'sortOrder', label: 'Thứ tự', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
    seoGroup,
    ...systemFields,
  ],
}
