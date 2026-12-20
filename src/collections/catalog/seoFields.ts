import type { Field } from 'payload'

/** Nhóm trường SEO dùng chung */
export const seoGroup: Field = {
  name: 'seo',
  label: 'SEO',
  type: 'group',
  fields: [
    { name: 'title', label: 'Meta title', type: 'text', localized: true, maxLength: 70 },
    { name: 'description', label: 'Meta description', type: 'textarea', localized: true, maxLength: 170 },
    { name: 'canonical', label: 'Canonical URL (để trống = tự động)', type: 'text' },
    { name: 'ogImage', label: 'Ảnh chia sẻ (OG)', type: 'upload', relationTo: 'media' },
  ],
}
