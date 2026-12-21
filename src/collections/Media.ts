import type { CollectionConfig } from 'payload'

import { allow, anyone } from '@/access'
import { setSystemFields, systemFields } from '@/hooks/systemFields'

/** Ảnh công khai (sản phẩm, dự án, tin tức). Tài liệu PDF sẽ có collection riêng ở Phase 3. */
export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Hình ảnh', plural: 'Thư viện ảnh' },
  admin: { group: 'Nội dung', defaultColumns: ['filename', 'alt', 'updatedAt'] },
  access: {
    read: anyone,
    create: allow('documents', 'create'),
    update: allow('documents', 'update'),
    delete: allow('documents', 'delete'),
  },
  hooks: { beforeChange: [setSystemFields] },
  upload: {
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'], // không nhận SVG để tránh XSS
    imageSizes: [
      // Ảnh thu nhỏ chuyển sang WebP để trang tải nhanh; ảnh gốc giữ nguyên định dạng
      { name: 'thumbnail', width: 320, withoutEnlargement: true, formatOptions: { format: 'webp', options: { quality: 80 } } },
      { name: 'card', width: 640, withoutEnlargement: true, formatOptions: { format: 'webp', options: { quality: 80 } } },
      { name: 'large', width: 1280, withoutEnlargement: true, formatOptions: { format: 'webp', options: { quality: 82 } } },
      { name: 'xlarge', width: 1920, withoutEnlargement: true, formatOptions: { format: 'webp', options: { quality: 82 } } },
      // Ảnh chia sẻ mạng xã hội 1200×630, JPEG để Facebook/Zalo/LinkedIn đều đọc được
      { name: 'og', width: 1200, height: 630, position: 'centre', formatOptions: { format: 'jpeg', options: { quality: 82 } } },
    ],
    adminThumbnail: 'thumbnail',
    focalPoint: true,
  },
  fields: [
    {
      name: 'alt',
      label: 'Mô tả ảnh (alt)',
      type: 'text',
      required: true,
      localized: true,
      admin: { description: 'Bắt buộc cho SEO và khả năng truy cập.' },
    },
    {
      name: 'source',
      label: 'Nguồn ảnh',
      type: 'text',
      admin: { description: 'Ví dụ: ảnh chính thức của hãng, ảnh chụp công trình SatiGroup.' },
    },
    {
      name: 'rightsVerified',
      label: 'Đã xác minh quyền sử dụng',
      type: 'checkbox',
      defaultValue: false,
    },
    ...systemFields,
  ],
}
